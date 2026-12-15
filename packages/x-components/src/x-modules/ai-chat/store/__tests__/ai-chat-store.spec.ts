import type { AiChatFollowup, XComponentsAdapter } from '@empathyco/x-types'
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

const sixFollowups: AiChatFollowup[] = Array.from({ length: 6 }, (_, index) => ({
  label: `label-${index + 1}`,
  prompt: `prompt-${index + 1}`,
}))

type FollowupsAdapter = ReturnType<typeof vi.fn>

/** A mocked `aiChatFollowups` adapter that answers with the six follow-ups. */
function defaultAiChatFollowups(): FollowupsAdapter {
  return vi.fn(async () => ({ followups: sixFollowups }))
}

/**
 * Installs the plugin with the module. `aiChatFollowups` is the mocked follow-ups adapter, or
 * `null` to have an adapter without that endpoint.
 */
function installAiChat(adapter?: {
  aiChat?: ReturnType<typeof vi.fn>
  aiChatFollowups?: FollowupsAdapter | null
}) {
  const aiChat = adapter?.aiChat ?? defaultAiChat()
  const aiChatFollowups =
    adapter?.aiChatFollowups === undefined ? defaultAiChatFollowups() : adapter.aiChatFollowups
  const options: Partial<XPluginOptions> = {
    adapter: {
      ...getMockedAdapter(),
      aiChat: aiChat as XComponentsAdapter['aiChat'],
      aiChatFollowups: (aiChatFollowups ?? undefined) as XComponentsAdapter['aiChatFollowups'],
    },
    initialXModules: [aiChatXModule],
  }
  mount({ template: '<div/>' }, { global: { plugins: [installNewXPlugin(options)] } })
  return { aiChat, aiChatFollowups }
}

/** Sends a message and waits for the run to finish. */
async function runToFinish(message: string, runs = 1) {
  void XPlugin.store.dispatch('x/aiChat/sendChatMessage', message)
  await waitFor(() => getModuleState().status === 'finished', `run ${runs} to finish`)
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
    expect(state.query).toBe('')
    expect(state.isDockOpen).toBe(false)
    expect(state.isChatOpen).toBe(false)
    expect(state.origin).toBeNull()
    expect(state.params).toStrictEqual({})
    expect(state.threadId).toBeTypeOf('string')
    expect(state.threadId.length).toBeGreaterThan(0)
    expect(state.followups).toStrictEqual([])
    expect(state.config.maxFollowups).toBe(4)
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

  it('requests and saves the follow-ups when the run finishes, when the module is forced to Vuex', async () => {
    const aiChatFollowups = defaultAiChatFollowups()
    const options: Partial<XPluginOptions> = {
      adapter: {
        ...getMockedAdapter(),
        aiChat: defaultAiChat() as XComponentsAdapter['aiChat'],
        aiChatFollowups: aiChatFollowups as XComponentsAdapter['aiChatFollowups'],
      },
      initialXModules: [aiChatXModule],
      __PRIVATE__xModules: {
        aiChat: { storeModule: { getters: { __forceVuex: () => 1 } } } as never,
      },
    }
    mount({ template: '<div/>' }, { global: { plugins: [installNewXPlugin(options)] } })

    await runToFinish('query-1')
    await waitFor(() => getModuleState().followups.length > 0, 'the follow-ups to be saved')

    expect(aiChatFollowups).toHaveBeenCalledTimes(1)
    expect(getModuleState().followups).toStrictEqual(sixFollowups.slice(0, 4))
  })

  it('aborts the follow-ups request and discards its answer when a new run starts', async () => {
    const signals: AbortSignal[] = []
    const pending: Array<(value: { followups: AiChatFollowup[] }) => void> = []
    const aiChatFollowups = vi.fn(
      async (_request: unknown, options: { properties?: { signal?: AbortSignal } }) => {
        signals.push(options.properties!.signal!)
        return new Promise<{ followups: AiChatFollowup[] }>(resolve => pending.push(resolve))
      },
    )
    const options: Partial<XPluginOptions> = {
      adapter: {
        ...getMockedAdapter(),
        aiChat: defaultAiChat() as XComponentsAdapter['aiChat'],
        aiChatFollowups: aiChatFollowups as XComponentsAdapter['aiChatFollowups'],
      },
      initialXModules: [aiChatXModule],
      __PRIVATE__xModules: {
        aiChat: { storeModule: { getters: { __forceVuex: () => 1 } } } as never,
      },
    }
    mount({ template: '<div/>' }, { global: { plugins: [installNewXPlugin(options)] } })
    await runToFinish('query-1')
    await waitFor(() => aiChatFollowups.mock.calls.length === 1, 'the first follow-ups request')

    void XPlugin.store.dispatch('x/aiChat/sendChatMessage', 'query-2')
    expect(getModuleState().followups).toStrictEqual([])
    await waitFor(() => signals[0].aborted, 'the first request to be aborted')
    pending[0]({ followups: [{ label: 'label-1', prompt: 'prompt-1' }] })
    await waitFor(() => aiChatFollowups.mock.calls.length === 2, 'the second follow-ups request')

    expect(getModuleState().followups).toStrictEqual([])
  })

  it('empties the follow-ups and aborts the request in flight when the chat is reset', async () => {
    let signal: AbortSignal | undefined
    const aiChatFollowups = vi.fn(
      async (_request: unknown, options: { properties?: { signal?: AbortSignal } }) => {
        signal = options.properties?.signal
        return new Promise<{ followups: AiChatFollowup[] }>(() => undefined)
      },
    )
    const options: Partial<XPluginOptions> = {
      adapter: {
        ...getMockedAdapter(),
        aiChat: defaultAiChat() as XComponentsAdapter['aiChat'],
        aiChatFollowups: aiChatFollowups as XComponentsAdapter['aiChatFollowups'],
      },
      initialXModules: [aiChatXModule],
      __PRIVATE__xModules: {
        aiChat: { storeModule: { getters: { __forceVuex: () => 1 } } } as never,
      },
    }
    mount({ template: '<div/>' }, { global: { plugins: [installNewXPlugin(options)] } })
    await runToFinish('query-1')
    await waitFor(() => signal !== undefined, 'the follow-ups request')
    XPlugin.store.commit('x/aiChat/setFollowups', [{ label: 'label-1', prompt: 'prompt-1' }])

    void XPlugin.store.dispatch('x/aiChat/resetChat')

    expect(getModuleState().followups).toStrictEqual([])
    await waitFor(() => signal!.aborted, 'the request to be aborted')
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

  it('resets the query and the total results when there is no search request', async () => {
    installAiChat()
    void XPlugin.bus.emit(
      'SearchResponseChanged',
      { totalResults: 7, request: { query: 'query-1' }, status: 'success' } as never,
      { moduleName: 'search' },
    )
    await waitFor(() => getModuleState().query === 'query-1', 'the query to be set')
    void XPlugin.bus.emit('SearchRequestUpdated', null)
    await waitFor(() => getModuleState().query === '', 'the query to be reset')
    expect(getModuleState().searchTotalResults).toBe(0)
  })

  it('keeps the query and the total results when the search request has a query', async () => {
    installAiChat()
    void XPlugin.bus.emit(
      'SearchResponseChanged',
      { totalResults: 7, request: { query: 'query-1' }, status: 'success' } as never,
      { moduleName: 'search' },
    )
    await waitFor(() => getModuleState().query === 'query-1', 'the query to be set')
    void XPlugin.bus.emit('SearchRequestUpdated', { query: 'query-1' } as never)
    // Sentinel event: once it is applied, the request update has been processed too.
    void XPlugin.bus.emit('ExtraParamsChanged', { instance: 'instance-2' })
    await waitFor(() => getModuleState().params.instance === 'instance-2', 'the sentinel to apply')
    expect(getModuleState().query).toBe('query-1')
    expect(getModuleState().searchTotalResults).toBe(7)
  })
})

describe('aiChat follow-ups', () => {
  afterEach(() => {
    XPlugin.resetInstance()
    vi.restoreAllMocks()
  })

  it('requests the follow-ups of the thread once the run finishes, and saves them', async () => {
    const { aiChatFollowups } = installAiChat()

    await runToFinish('query-1')
    await waitFor(() => getModuleState().followups.length > 0, 'the follow-ups to be saved')

    expect(aiChatFollowups).toHaveBeenCalledTimes(1)
    const request = aiChatFollowups!.mock.calls[0][0] as { conversationId: string }
    expect(request.conversationId).toBe(getModuleState().threadId)
    expect(getModuleState().followups).toStrictEqual(sixFollowups.slice(0, 4))
  })

  it('applies the `maxFollowups` of the config', async () => {
    installAiChat()
    XPlugin.store.commit('x/aiChat/mergeConfig', { maxFollowups: 2 })

    await runToFinish('query-1')
    await waitFor(() => getModuleState().followups.length > 0, 'the follow-ups to be saved')

    expect(getModuleState().followups).toStrictEqual(sixFollowups.slice(0, 2))
  })

  it('does not request the follow-ups when `maxFollowups` is 0', async () => {
    const { aiChatFollowups } = installAiChat()
    XPlugin.store.commit('x/aiChat/mergeConfig', { maxFollowups: 0 })

    await runToFinish('query-1')
    await new Promise(resolve => setTimeout(resolve, 20))

    expect(aiChatFollowups).not.toHaveBeenCalled()
    expect(getModuleState().followups).toStrictEqual([])
  })

  it('does not use a follow-up of the run 1 that arrives once the run 2 has started', async () => {
    const signals: AbortSignal[] = []
    const pending: Array<(value: { followups: AiChatFollowup[] }) => void> = []
    const aiChatFollowups = vi.fn(
      async (_request: unknown, options: { properties?: { signal?: AbortSignal } }) => {
        signals.push(options.properties!.signal!)
        return new Promise<{ followups: AiChatFollowup[] }>(resolve => pending.push(resolve))
      },
    )
    installAiChat({ aiChatFollowups })

    await runToFinish('query-1')
    await waitFor(() => aiChatFollowups.mock.calls.length === 1, 'the first follow-ups request')
    // Run 1 has follow-ups in the state, so the check is not trivially an empty list.
    XPlugin.store.commit('x/aiChat/setFollowups', [{ label: 'label-0', prompt: 'prompt-0' }])
    expect(getModuleState().followups).toHaveLength(1)

    void XPlugin.store.dispatch('x/aiChat/sendChatMessage', 'query-2')
    expect(getModuleState().followups).toStrictEqual([])
    await waitFor(() => signals[0].aborted, 'the first request to be aborted')

    pending[0]({ followups: [{ label: 'label-1', prompt: 'prompt-1' }] })
    await waitFor(() => getModuleState().status === 'finished', 'the second run to finish')
    await waitFor(() => aiChatFollowups.mock.calls.length === 2, 'the second follow-ups request')
    expect(getModuleState().followups).toStrictEqual([])

    pending[1]({ followups: [{ label: 'label-2', prompt: 'prompt-2' }] })
    await waitFor(() => getModuleState().followups.length > 0, 'the second follow-ups')
    expect(getModuleState().followups).toStrictEqual([{ label: 'label-2', prompt: 'prompt-2' }])
  })

  it('empties the follow-ups and aborts the request in flight when the chat is reset', async () => {
    let signal: AbortSignal | undefined
    const aiChatFollowups = vi.fn(
      async (_request: unknown, options: { properties?: { signal?: AbortSignal } }) => {
        signal = options.properties?.signal
        return new Promise<{ followups: AiChatFollowup[] }>(() => undefined)
      },
    )
    installAiChat({ aiChatFollowups })
    await runToFinish('query-1')
    await waitFor(() => signal !== undefined, 'the follow-ups request')
    XPlugin.store.commit('x/aiChat/setFollowups', [{ label: 'label-1', prompt: 'prompt-1' }])

    void XPlugin.store.dispatch('x/aiChat/resetChat')

    expect(getModuleState().followups).toStrictEqual([])
    await waitFor(() => signal!.aborted, 'the request to be aborted')
  })

  it('empties the follow-ups synchronously when a snapshot of a run in progress is applied', async () => {
    installAiChat()
    await runToFinish('query-1')
    await waitFor(() => getModuleState().followups.length > 0, 'the follow-ups to be saved')
    const state = getModuleState()

    XPlugin.store.commit('x/aiChat/applyChatState', {
      threadId: state.threadId,
      status: 'running',
      messages: [],
      interrupts: [],
    })

    expect(getModuleState().followups).toStrictEqual([])
  })

  it('empties the follow-ups when a finished snapshot of another thread is applied', async () => {
    installAiChat()
    await runToFinish('query-1')
    await waitFor(() => getModuleState().followups.length > 0, 'the follow-ups to be saved')

    XPlugin.store.commit('x/aiChat/applyChatState', {
      threadId: 'another-thread',
      runId: 'run-1',
      status: 'finished',
      messages: [],
      interrupts: [],
    })

    expect(getModuleState().followups).toStrictEqual([])
  })

  it.each([
    ['rejects', () => vi.fn(async () => Promise.reject(new Error('error-1')))],
    ['has none', () => vi.fn(async () => ({ followups: [] }))],
  ])('leaves no follow-ups when the adapter %s', async (_name, createAdapter) => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const aiChatFollowups = createAdapter()
    installAiChat({ aiChatFollowups })

    await runToFinish('query-1')
    await waitFor(() => aiChatFollowups.mock.calls.length === 1, 'the follow-ups request')
    await new Promise(resolve => setTimeout(resolve, 20))

    expect(getModuleState().followups).toStrictEqual([])
    expect(getModuleState().status).toBe('finished')
  })

  it('works without the follow-ups endpoint', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    installAiChat({ aiChatFollowups: null })

    await runToFinish('query-1')
    await new Promise(resolve => setTimeout(resolve, 20))

    expect(getModuleState().followups).toStrictEqual([])
    expect(getModuleState().status).toBe('finished')
  })

  it('requests the follow-ups of two consecutive runs', async () => {
    const { aiChatFollowups } = installAiChat()

    await runToFinish('query-1')
    await waitFor(() => aiChatFollowups!.mock.calls.length === 1, 'the first request')
    await waitFor(() => getModuleState().followups.length > 0, 'the first follow-ups')
    void XPlugin.store.dispatch('x/aiChat/sendChatMessage', 'query-2')
    await waitFor(() => aiChatFollowups!.mock.calls.length === 2, 'the second request')

    expect(aiChatFollowups).toHaveBeenCalledTimes(2)
  })

  it('does not request the follow-ups again when the extra params change after the run', async () => {
    const { aiChatFollowups } = installAiChat()
    await runToFinish('query-1')
    await waitFor(() => getModuleState().followups.length > 0, 'the follow-ups to be saved')

    void XPlugin.bus.emit('ExtraParamsChanged', { instance: 'instance-2' })
    await waitFor(() => getModuleState().params.instance === 'instance-2', 'the params to change')
    await new Promise(resolve => setTimeout(resolve, 20))

    expect(aiChatFollowups).toHaveBeenCalledTimes(1)
    expect(getModuleState().followups).toStrictEqual(sixFollowups.slice(0, 4))
  })

  it('aborts the follow-ups request in flight when the plugin is reset', async () => {
    let signal: AbortSignal | undefined
    const aiChatFollowups = vi.fn(
      async (_request: unknown, options: { properties?: { signal?: AbortSignal } }) => {
        signal = options.properties?.signal
        return new Promise<{ followups: AiChatFollowup[] }>(() => undefined)
      },
    )
    installAiChat({ aiChatFollowups })
    await runToFinish('query-1')
    await waitFor(() => signal !== undefined, 'the follow-ups request')

    XPlugin.resetInstance()

    expect(signal?.aborted).toBe(true)
  })
})
