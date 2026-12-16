import type { XComponentsAdapter } from '@empathyco/x-types'
import type { AiChatState } from '../store/types'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { getDataTestSelector, getMockedAdapter, installNewXPlugin } from '../../../__tests__/utils'
import { XPlugin } from '../../../plugins'
import { createSseResponse, getAgentStream, toSse } from '../agui/__tests__/fixtures'
import { aiChatXModule } from '../x-module'
import AiChatButton from './ai-chat-button.vue'
import AiChatDock from './ai-chat-dock.vue'
import AiChatModal from './ai-chat-modal.vue'
import AiChat from './ai-chat.vue'

const BUTTON = getDataTestSelector('ai-chat-button')
const DOCK = getDataTestSelector('ai-chat-dock')
const DOCK_INPUT = getDataTestSelector('ai-chat-dock-input')
const DOCK_FORM = getDataTestSelector('ai-chat-dock-form')
const MODAL = getDataTestSelector('ai-chat-modal')
const BACK_BUTTON = getDataTestSelector('ai-chat-modal-back-button')
const ASSISTANT_MESSAGE = getDataTestSelector('ai-chat-assistant-message')

/** Installs a new X plugin with the AI chat module and a mocked `aiChat` adapter. */
function installAiChat() {
  const aiChat = vi.fn(
    async (_request: unknown, options: { properties?: { signal?: AbortSignal } }) =>
      createSseResponse(toSse(getAgentStream('run-1')), { signal: options?.properties?.signal }),
  )
  return installNewXPlugin({
    adapter: { ...getMockedAdapter(), aiChat: aiChat as XComponentsAdapter['aiChat'] },
    initialXModules: [aiChatXModule],
  })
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

describe('aiChatButton', () => {
  afterEach(() => {
    XPlugin.resetInstance()
  })

  it('opens the dock', async () => {
    const wrapper = mount(AiChatButton, {
      props: { label: 'Ask AI', ui: { root: 'root-a', icon: 'icon-a' } },
      global: { plugins: [installAiChat()] },
    })

    expect(wrapper.text()).toBe('Ask AI')
    expect(wrapper.find('svg.x-ai-sphere-icon').classes()).toEqual([
      'x-ai-sphere-icon',
      'x-ai-chat-button__icon',
      'icon-a',
    ])
    expect(wrapper.classes()).toEqual(['x-ai-chat-button', 'root-a'])
    expect(wrapper.find(BUTTON).attributes('aria-expanded')).toBe('false')

    await wrapper.trigger('click')
    await flushPromises()

    expect(getModuleState().isDockOpen).toBe(true)
    expect(wrapper.find(BUTTON).attributes('aria-expanded')).toBe('true')
  })

  it('replaces its content through the default slot', () => {
    const wrapper = mount(AiChatButton, {
      props: { ariaLabel: 'AI Mode' },
      slots: { default: '<span data-test="icon">✦</span>' },
      global: { plugins: [installAiChat()] },
    })

    expect(wrapper.find(getDataTestSelector('icon')).exists()).toBe(true)
    expect(wrapper.find('svg.x-ai-sphere-icon').exists()).toBe(false)
    expect(wrapper.attributes('aria-label')).toBe('AI Mode')
  })

  it('goes from the button to the dock, to the chat with the answer, and back with the dock open', async () => {
    const wrapper = mount(
      {
        components: { AiChat, AiChatButton, AiChatDock, AiChatModal },
        template: `<div>
          <AiChatButton />
          <AiChatDock />
          <AiChatModal><AiChat /></AiChatModal>
        </div>`,
      },
      { global: { plugins: [installAiChat()] } },
    )

    expect(wrapper.find(DOCK).exists()).toBe(false)
    expect(wrapper.find(MODAL).exists()).toBe(false)

    await wrapper.find(BUTTON).trigger('click')
    await flushPromises()
    expect(wrapper.find(DOCK).exists()).toBe(true)

    await wrapper.find(DOCK_INPUT).setValue('running shoes')
    await wrapper.find(DOCK_FORM).trigger('submit')
    await waitFor(() => wrapper.find(ASSISTANT_MESSAGE).exists(), 'the answer in the chat')

    expect(wrapper.find(MODAL).exists()).toBe(true)
    expect(wrapper.find(DOCK).exists()).toBe(false)

    await wrapper.find(BACK_BUTTON).trigger('click')
    await waitFor(() => !wrapper.find(MODAL).exists(), 'the chat to close')

    expect(wrapper.find(DOCK).exists()).toBe(true)
  })
})
