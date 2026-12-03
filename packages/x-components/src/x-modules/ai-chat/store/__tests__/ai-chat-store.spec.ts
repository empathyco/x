import type { XComponentsAdapter } from '@empathyco/x-types'
import type { XPluginOptions } from '../../../../plugins'
import type { AiChatState } from '../types'
import { endpointAdapterFactory, fetchRawHttpClient } from '@empathyco/x-adapter'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { getMockedAdapter, installNewXPlugin } from '../../../../__tests__/utils'
import { XPlugin } from '../../../../plugins'
import { createSseResponse, getAgentStream, toSse } from '../../agui/__tests__/fixtures'
import { aiChatXModule } from '../../x-module'

function installAiChat(adapter?: { aiChat: ReturnType<typeof vi.fn> }) {
  const aiChat = adapter?.aiChat ?? defaultAiChat()
  const options: Partial<XPluginOptions> = {
    adapter: { ...getMockedAdapter(), aiChat: aiChat as XComponentsAdapter['aiChat'] },
    initialXModules: [aiChatXModule],
  }
  mount({ template: '<div/>' }, { global: { plugins: [installNewXPlugin(options)] } })
  return { aiChat }
}

function defaultAiChat() {
  return vi.fn(async (_request: unknown, options: { properties?: { signal?: AbortSignal } }) =>
    createSseResponse(toSse(getAgentStream('run-1')), { signal: options?.properties?.signal }),
  )
}

function getModuleState() {
  return XPlugin.store.state.x.aiChat as unknown as AiChatState
}

/** Waits until the condition is met, flushing microtasks, or fails after a timeout. */
async function waitFor(condition: () => boolean, what: string): Promise<void> {
  const start = Date.now()
  while (!condition()) {
    if (Date.now() - start > 3000) {
      throw new Error(`Timed out waiting for ${what}`)
    }
    await nextTick()
    await new Promise(resolve => setTimeout(resolve, 1))
  }
}

describe('aiChat store', () => {
  afterEach(() => {
    XPlugin.resetInstance()
    vi.unstubAllGlobals()
  })

  it('exposes the initial state', () => {
    installAiChat()
    const state = getModuleState()
    expect(state.status).toBe('idle')
    expect(state.messages).toStrictEqual([])
    expect(state.interrupts).toStrictEqual([])
    expect(state.searchTotalResults).toBe(0)
    expect(state.origin).toBeNull()
    expect(state.params).toStrictEqual({})
    expect(state.threadId).toBeTypeOf('string')
    expect(state.threadId.length).toBeGreaterThan(0)
    expect(state.footprints).toStrictEqual({})
    expect(state.runStartedAt).toBeUndefined()
  })

  it('sends a message through the aiChat adapter and updates the state', async () => {
    const adapter = installAiChat()
    const aiChat = adapter.aiChat

    void XPlugin.store.dispatch('x/aiChat/sendChatMessage', 'running shoes')
    await waitFor(() => getModuleState().status === 'finished', 'the run to finish')

    expect(aiChat).toHaveBeenCalledTimes(1)
    const request = aiChat.mock.calls[0][0] as {
      threadId: string
      messages: Array<{ role: string; content?: string }>
      extraParams: unknown
    }
    expect(request.threadId).toBe(getModuleState().threadId)
    expect(request.extraParams).toStrictEqual({})
    expect(request.messages.at(-1)).toMatchObject({ role: 'user', content: 'running shoes' })

    const state = getModuleState()
    expect(state.messages.length).toBeGreaterThan(1)
    expect(
      state.messages.some(
        m => m.role === 'assistant' && m.content === 'These are the best running shoes.',
      ),
    ).toBe(true)
  })

  it('applies the extra params to the request', async () => {
    const adapter = installAiChat()
    XPlugin.store.commit('x/aiChat/setParams', { instance: 'instance-1' })

    void XPlugin.store.dispatch('x/aiChat/sendChatMessage', 'query')
    await waitFor(() => getModuleState().status === 'finished', 'the run to finish')

    expect((adapter.aiChat.mock.calls[0][0] as { extraParams: unknown }).extraParams).toStrictEqual(
      { instance: 'instance-1' },
    )
  })

  it('sets the params, total results and origin', () => {
    installAiChat()
    XPlugin.store.commit('x/aiChat/setParams', { env: 'staging' })
    XPlugin.store.commit('x/aiChat/setSearchTotalResults', 42)
    XPlugin.store.commit('x/aiChat/setOrigin', 'search-box:none')

    const state = getModuleState()
    expect(state.params).toStrictEqual({ env: 'staging' })
    expect(state.searchTotalResults).toBe(42)
    expect(state.origin).toBe('search-box:none')
  })

  it('stops the run in progress', async () => {
    installAiChat({
      aiChat: vi.fn(async (_request: unknown, options: { properties?: { signal?: AbortSignal } }) =>
        createSseResponse(toSse([{ type: 'RUN_STARTED', threadId: 't', runId: 'run-1' }]), {
          hang: true,
          signal: options?.properties?.signal,
        }),
      ),
    })

    void XPlugin.store.dispatch('x/aiChat/sendChatMessage', 'query')
    await waitFor(() => getModuleState().status === 'running', 'the run to start')

    void XPlugin.store.dispatch('x/aiChat/stopChat')
    await waitFor(() => getModuleState().status === 'stopped', 'the run to stop')
  })

  it('aborts the request of an adapter created with the endpoint adapter factory', async () => {
    const signals: AbortSignal[] = []
    const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
      signals.push(init.signal!)
      return createSseResponse(toSse([{ type: 'RUN_STARTED', threadId: 't', runId: 'run-1' }]), {
        hang: true,
        signal: init.signal!,
      })
    })
    vi.stubGlobal('fetch', fetchMock)
    installAiChat({
      aiChat: vi.fn(
        endpointAdapterFactory({
          endpoint: 'https://agent.empathy.co/agui',
          httpClient: fetchRawHttpClient,
          defaultRequestOptions: { id: 'ai-chat', properties: { method: 'POST' } },
        }),
      ),
    })

    void XPlugin.store.dispatch('x/aiChat/sendChatMessage', 'query')
    await waitFor(() => signals.length > 0, 'the request to be sent')
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(signals[0]).toBeInstanceOf(AbortSignal)
    expect(signals[0].aborted).toBe(false)

    void XPlugin.store.dispatch('x/aiChat/stopChat')
    await waitFor(() => getModuleState().status === 'stopped', 'the run to stop')
    expect(signals[0].aborted).toBe(true)
  })

  it('aborts the run in progress when the plugin is reset', async () => {
    let signal: AbortSignal | undefined
    installAiChat({
      aiChat: vi.fn(
        async (_request: unknown, options: { properties?: { signal?: AbortSignal } }) => {
          signal = options?.properties?.signal
          return createSseResponse(
            toSse([{ type: 'RUN_STARTED', threadId: 't', runId: 'run-1' }]),
            {
              hang: true,
              signal,
            },
          )
        },
      ),
    })

    void XPlugin.store.dispatch('x/aiChat/sendChatMessage', 'query')
    await waitFor(() => signal !== undefined, 'the request to be sent')

    XPlugin.resetInstance()
    expect(signal?.aborted).toBe(true)
  })

  it('uses the custom event handlers that are set after the first message', async () => {
    installAiChat()
    void XPlugin.store.dispatch('x/aiChat/sendChatMessage', 'first')
    await waitFor(() => getModuleState().status === 'finished', 'the first run to finish')

    const route = vi.fn()
    XPlugin.store.commit('x/aiChat/mergeConfig', { customEventHandlers: { route } })
    void XPlugin.store.dispatch('x/aiChat/sendChatMessage', 'second')
    await waitFor(() => route.mock.calls.length > 0, 'the handler to be called')

    expect(route).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'route' }),
      expect.anything(),
    )
  })

  it('measures the duration of a finished run, keyed by its user message', async () => {
    installAiChat()
    void XPlugin.store.dispatch('x/aiChat/sendChatMessage', 'running shoes')
    await waitFor(() => getModuleState().status === 'running', 'the run to start')
    expect(getModuleState().runStartedAt).toBeTypeOf('number')

    await waitFor(() => getModuleState().status === 'finished', 'the run to finish')

    const state = getModuleState()
    const userMessage = state.messages.find(message => message.role === 'user')!
    expect(state.runStartedAt).toBeUndefined()
    expect(Object.keys(state.footprints)).toStrictEqual([userMessage.id])
    expect(state.footprints[userMessage.id].durationMs).toBeGreaterThanOrEqual(0)
  })

  it('merges the footprint set by a custom event handler, keeping the duration of the agent', async () => {
    installAiChat()
    XPlugin.store.commit('x/aiChat/mergeConfig', {
      customEventHandlers: {
        metadata: () => {
          XPlugin.store.commit('x/aiChat/setRunFootprint', { route: 'agent', tokens: 1200 })
          XPlugin.store.commit('x/aiChat/setRunFootprint', { durationMs: 3400 })
        },
      },
    })

    void XPlugin.store.dispatch('x/aiChat/sendChatMessage', 'running shoes')
    await waitFor(() => getModuleState().status === 'finished', 'the run to finish')

    const state = getModuleState()
    const userMessage = state.messages.find(message => message.role === 'user')!
    expect(state.footprints[userMessage.id]).toStrictEqual({
      route: 'agent',
      tokens: 1200,
      durationMs: 3400,
    })
  })

  it('does not set a footprint for a stopped run', async () => {
    installAiChat({
      aiChat: vi.fn(async (_request: unknown, options: { properties?: { signal?: AbortSignal } }) =>
        createSseResponse(toSse(getAgentStream('run-1').slice(0, 3)), {
          hang: true,
          signal: options?.properties?.signal,
        }),
      ),
    })
    void XPlugin.store.dispatch('x/aiChat/sendChatMessage', 'running shoes')
    await waitFor(() => getModuleState().status === 'running', 'the run to start')

    void XPlugin.store.dispatch('x/aiChat/stopChat')
    await waitFor(() => getModuleState().status === 'stopped', 'the run to stop')

    expect(getModuleState().footprints).toStrictEqual({})
    expect(getModuleState().runStartedAt).toBeUndefined()
  })

  it('does nothing when a footprint is set before the first user message', () => {
    installAiChat()

    XPlugin.store.commit('x/aiChat/setRunFootprint', { route: 'agent' })

    expect(getModuleState().footprints).toStrictEqual({})
  })

  it('applies a snapshot of the chat committed through the bridge', () => {
    installAiChat()

    XPlugin.store.commit('x/aiChat/applyChatState', {
      threadId: 'thread-bridge',
      status: 'running',
      messages: [],
      interrupts: [],
    })

    expect(getModuleState().threadId).toBe('thread-bridge')
    expect(getModuleState().status).toBe('running')
  })

  it('resets the conversation', async () => {
    installAiChat()
    void XPlugin.store.dispatch('x/aiChat/sendChatMessage', 'query')
    await waitFor(() => getModuleState().status === 'finished', 'the run to finish')
    const threadId = getModuleState().threadId
    expect(getModuleState().messages.length).toBeGreaterThan(0)

    void XPlugin.store.dispatch('x/aiChat/resetChat')
    await waitFor(() => getModuleState().messages.length === 0, 'the conversation to reset')

    const state = getModuleState()
    expect(state.status).toBe('idle')
    expect(state.threadId).not.toBe(threadId)
    expect(state.footprints).toStrictEqual({})
  })
})

describe('aiChat store (Vuex fallback backend)', () => {
  afterEach(() => {
    XPlugin.resetInstance()
  })

  it('sends a message and updates the state when the module is forced to Vuex', async () => {
    const aiChat = defaultAiChat()
    const options: Partial<XPluginOptions> = {
      adapter: { ...getMockedAdapter(), aiChat: aiChat as XComponentsAdapter['aiChat'] },
      initialXModules: [aiChatXModule],
      __PRIVATE__xModules: {
        aiChat: { storeModule: { getters: { __forceVuex: () => 1 } } } as never,
      },
    }
    mount({ template: '<div/>' }, { global: { plugins: [installNewXPlugin(options)] } })

    void XPlugin.store.dispatch('x/aiChat/sendChatMessage', 'running shoes')
    await waitFor(() => getModuleState().status === 'finished', 'the run to finish')

    expect(aiChat).toHaveBeenCalledTimes(1)
    expect(getModuleState().messages.some(m => m.role === 'assistant')).toBe(true)
    expect(Object.values(getModuleState().footprints)).toStrictEqual([
      { durationMs: expect.any(Number) },
    ])
  })

  it('merges the footprint of the last run when the module is forced to Vuex', async () => {
    const options: Partial<XPluginOptions> = {
      adapter: { ...getMockedAdapter(), aiChat: defaultAiChat() as XComponentsAdapter['aiChat'] },
      initialXModules: [aiChatXModule],
      __PRIVATE__xModules: {
        aiChat: { storeModule: { getters: { __forceVuex: () => 1 } } } as never,
      },
    }
    mount({ template: '<div/>' }, { global: { plugins: [installNewXPlugin(options)] } })
    void XPlugin.store.dispatch('x/aiChat/sendChatMessage', 'running shoes')
    await waitFor(() => getModuleState().status === 'finished', 'the run to finish')

    XPlugin.store.commit('x/aiChat/setRunFootprint', { route: 'fast' })

    expect(Object.values(getModuleState().footprints)).toStrictEqual([
      { durationMs: expect.any(Number), route: 'fast' },
    ])
  })
})

describe('aiChat wiring', () => {
  afterEach(() => {
    XPlugin.resetInstance()
  })

  it('sets the params when the extra params change', async () => {
    installAiChat()
    void XPlugin.bus.emit('ExtraParamsChanged', { instance: 'instance-2' })
    await waitFor(() => getModuleState().params.instance === 'instance-2', 'the params to be set')
  })

  it('sets the total results and the origin when the search response changes', async () => {
    installAiChat()
    void XPlugin.bus.emit(
      'SearchResponseChanged',
      { totalResults: 7, request: {}, status: 'success' } as never,
      { feature: 'search_box', moduleName: 'search' },
    )
    await waitFor(() => getModuleState().searchTotalResults === 7, 'the total results to be set')
    expect(getModuleState().origin).toBe('search_box:none')
  })
})
