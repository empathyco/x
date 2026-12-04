import type { XComponentsAdapter } from '@empathyco/x-types'
import type { XPluginOptions } from '../../../plugins'
import type { AiChatState } from '../store/types'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { getDataTestSelector, getMockedAdapter, installNewXPlugin } from '../../../__tests__/utils'
import { XPlugin } from '../../../plugins'
import { createSseResponse, getAgentStream, toSse } from '../agui/__tests__/fixtures'
import { aiChatXModule } from '../x-module'
import AiChatDock from './ai-chat-dock.vue'

const DOCK = getDataTestSelector('ai-chat-dock')
const QUESTION = getDataTestSelector('ai-chat-dock-question')
const INPUT = getDataTestSelector('ai-chat-dock-input')
const FORM = getDataTestSelector('ai-chat-dock-form')
const CLOSE_BUTTON = getDataTestSelector('ai-chat-dock-close-button')
const REPEAT_BUTTON = getDataTestSelector('ai-chat-dock-repeat-button')
const SEND_BUTTON = getDataTestSelector('ai-chat-dock-send-button')

/** A mocked `aiChat` adapter that answers with the fixture stream of `getAgentStream`. */
function defaultAiChat() {
  return vi.fn(async (_request: unknown, options: { properties?: { signal?: AbortSignal } }) =>
    createSseResponse(toSse(getAgentStream('run-1')), { signal: options?.properties?.signal }),
  )
}

/** Renders {@link AiChatDock} with a real store, wired to a mocked `aiChat` adapter. */
function render({
  props = {},
  slots = {},
  aiChat = defaultAiChat(),
  open = true,
}: {
  props?: Partial<InstanceType<typeof AiChatDock>['$props']>
  slots?: Record<string, string>
  aiChat?: ReturnType<typeof defaultAiChat>
  open?: boolean
} = {}) {
  const options: Partial<XPluginOptions> = {
    adapter: { ...getMockedAdapter(), aiChat: aiChat as XComponentsAdapter['aiChat'] },
    initialXModules: [aiChatXModule],
  }
  const wrapper = mount(AiChatDock, {
    props,
    slots,
    attachTo: document.body,
    global: { plugins: [installNewXPlugin(options)] },
  })
  if (open) {
    XPlugin.store.commit('x/aiChat/setIsDockOpen', true)
  }
  return { wrapper, aiChat }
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

/** Stubs `window.matchMedia`, so every media query matches or none does. */
function stubMatchMedia(matches: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({ matches, media: query })),
  )
}

describe('aiChatDock', () => {
  afterEach(() => {
    XPlugin.resetInstance()
    vi.unstubAllGlobals()
    document.body.innerHTML = ''
  })

  it('is only rendered while the dock is open and the chat is closed', async () => {
    const { wrapper } = render({ open: false })
    expect(wrapper.find(DOCK).exists()).toBe(false)

    XPlugin.store.commit('x/aiChat/setIsDockOpen', true)
    await nextTick()
    expect(wrapper.find(DOCK).exists()).toBe(true)

    XPlugin.store.commit('x/aiChat/setIsChatOpen', true)
    await nextTick()
    expect(wrapper.find(DOCK).exists()).toBe(false)
  })

  it('asks a generic question without a query, and one about the query when there is one', async () => {
    const { wrapper } = render({
      props: { questionText: 'About {query}?', emptyQuestionText: 'How can I help?' },
    })
    await nextTick()
    expect(wrapper.find(QUESTION).text()).toBe('How can I help?')

    XPlugin.store.commit('x/aiChat/setQuery', 'running shoes')
    await nextTick()
    expect(wrapper.find(QUESTION).text()).toBe('About running shoes?')
  })

  it('follows the query of the search responses', async () => {
    const { wrapper } = render()

    await XPlugin.bus.emit('SearchResponseChanged', {
      request: { query: 'jeans' },
      totalResults: 12,
    } as any)
    await flushPromises()

    expect(getModuleState().query).toBe('jeans')
    expect(wrapper.find(QUESTION).text()).toContain('jeans')

    await XPlugin.bus.emit('UserClearedQuery', '')
    await flushPromises()

    expect(getModuleState().query).toBe('')
    expect(getModuleState().searchTotalResults).toBe(0)
  })

  it('sends the question, opens the chat and closes the dock when the user asks', async () => {
    const { wrapper, aiChat } = render({ props: { forwardedProps: { mode: 'agent' } } })
    await nextTick()

    expect(wrapper.find(SEND_BUTTON).attributes('disabled')).toBeDefined()
    await wrapper.find(INPUT).setValue('  which one is the lightest?  ')
    expect(wrapper.find(SEND_BUTTON).attributes('disabled')).toBeUndefined()
    await wrapper.find(FORM).trigger('submit')

    await waitFor(() => aiChat.mock.calls.length > 0, 'the aiChat adapter to be called')
    const request = aiChat.mock.calls[0][0] as {
      messages: Array<{ role: string; content?: string }>
      forwardedProps?: Record<string, unknown>
    }
    expect(request.messages.at(-1)).toMatchObject({
      role: 'user',
      content: 'which one is the lightest?',
    })
    expect(request.forwardedProps).toStrictEqual({ mode: 'agent' })
    expect(getModuleState().isChatOpen).toBe(true)
    expect(getModuleState().isDockOpen).toBe(false)
    expect(wrapper.find(DOCK).exists()).toBe(false)
  })

  it('does not ask a blank question', async () => {
    const { wrapper, aiChat } = render()
    await nextTick()

    await wrapper.find(INPUT).setValue('   ')
    await wrapper.find(FORM).trigger('submit')
    await flushPromises()

    expect(aiChat).not.toHaveBeenCalled()
    expect(getModuleState().isChatOpen).toBe(false)
  })

  it('asks the last question of the conversation again', async () => {
    const { wrapper, aiChat } = render()
    await nextTick()
    expect(wrapper.find(REPEAT_BUTTON).exists()).toBe(false)

    void XPlugin.store.dispatch('x/aiChat/sendChatMessage', 'running shoes')
    await waitFor(() => getModuleState().status === 'finished', 'the run to finish')
    await nextTick()

    expect(wrapper.find(REPEAT_BUTTON).attributes('title')).toBe('running shoes')
    await wrapper.find(REPEAT_BUTTON).trigger('click')

    await waitFor(() => aiChat.mock.calls.length === 2, 'the second run')
    const request = aiChat.mock.calls[1][0] as { messages: Array<{ role: string }> }
    expect(request.messages.at(-1)).toMatchObject({ role: 'user', content: 'running shoes' })
    expect(getModuleState().isChatOpen).toBe(true)
  })

  it('closes with the close button and with the Esc key', async () => {
    const { wrapper } = render()
    await nextTick()

    await wrapper.find(CLOSE_BUTTON).trigger('click')
    await flushPromises()
    expect(getModuleState().isDockOpen).toBe(false)

    XPlugin.store.commit('x/aiChat/setIsDockOpen', true)
    await nextTick()
    await wrapper.find(INPUT).trigger('keydown', { key: 'Escape' })
    await flushPromises()
    expect(getModuleState().isDockOpen).toBe(false)
  })

  it('does not let the Esc key reach its containers, so it does not close a modal around it', async () => {
    const { wrapper } = render()
    await nextTick()
    const parentListener = vi.fn()
    document.body.addEventListener('keydown', parentListener)

    await wrapper.find(INPUT).trigger('keydown', { key: 'Escape' })
    await flushPromises()

    expect(getModuleState().isDockOpen).toBe(false)
    expect(parentListener).not.toHaveBeenCalled()
    document.body.removeEventListener('keydown', parentListener)
  })

  it('focuses the input when it opens, only on devices that match `autofocusMedia`', async () => {
    stubMatchMedia(true)
    const { wrapper } = render({ open: false })

    XPlugin.store.commit('x/aiChat/setIsDockOpen', true)
    await flushPromises()

    expect(document.activeElement).toBe(wrapper.find(INPUT).element)
  })

  it('does not focus the input on devices that do not match `autofocusMedia`', async () => {
    stubMatchMedia(false)
    const { wrapper } = render({ open: false })

    XPlugin.store.commit('x/aiChat/setIsDockOpen', true)
    await flushPromises()

    expect(document.activeElement).not.toBe(wrapper.find(INPUT).element)
  })

  it('adds the classes of `ui` to the default ones', async () => {
    const { wrapper } = render({
      props: { ui: { root: 'root-a', input: 'input-a', sendButton: 'send-a' } },
    })
    await nextTick()

    expect(wrapper.find(DOCK).classes()).toEqual(['x-ai-chat-dock', 'root-a'])
    expect(wrapper.find(INPUT).classes()).toEqual(['x-ai-chat-dock-input', 'input-a'])
    expect(wrapper.find(SEND_BUTTON).classes()).toEqual(['x-ai-chat-dock-send-button', 'send-a'])
  })

  it('uses its props as texts', async () => {
    const { wrapper } = render({
      props: { placeholder: 'Type here…', closeButtonLabel: 'Hide', sendButtonLabel: 'Go' },
    })
    await nextTick()

    expect(wrapper.find(INPUT).attributes('placeholder')).toBe('Type here…')
    expect(wrapper.find(CLOSE_BUTTON).attributes('aria-label')).toBe('Hide')
    expect(wrapper.find(SEND_BUTTON).attributes('aria-label')).toBe('Go')
  })

  it('replaces the question through its slot, and adds content with `ask` through the default one', async () => {
    const { wrapper, aiChat } = render({
      slots: {
        question:
          '<template #question="{ query }"><h2 data-test="custom-question">{{ query || "none" }}</h2></template>',
        default: `<template #default="{ ask }">
          <button data-test="suggestion" @click="ask('best for trail?')">best for trail?</button>
        </template>`,
      },
    })
    await nextTick()

    expect(wrapper.find(QUESTION).exists()).toBe(false)
    expect(wrapper.find(getDataTestSelector('custom-question')).text()).toBe('none')

    await wrapper.find(getDataTestSelector('suggestion')).trigger('click')
    await waitFor(() => aiChat.mock.calls.length > 0, 'the aiChat adapter to be called')
    expect(getModuleState().isChatOpen).toBe(true)
  })
})
