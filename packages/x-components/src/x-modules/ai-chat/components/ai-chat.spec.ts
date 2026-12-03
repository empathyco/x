import type { XComponentsAdapter } from '@empathyco/x-types'
import type { XPluginOptions } from '../../../plugins'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { getDataTestSelector, getMockedAdapter, installNewXPlugin } from '../../../__tests__/utils'
import { createSseResponse, getAgentStream, toSse } from '../agui/__tests__/fixtures'
import { aiChatXModule } from '../x-module'
import AiChat from './ai-chat.vue'

const CHAT = getDataTestSelector('ai-chat')
const WELCOME = getDataTestSelector('ai-chat-welcome')
const DISCLAIMER = getDataTestSelector('ai-chat-disclaimer')
const INPUT = getDataTestSelector('ai-chat-prompt-input')
const SEND_BUTTON = getDataTestSelector('ai-chat-prompt-send-button')
const STOP_BUTTON = getDataTestSelector('ai-chat-prompt-stop-button')
const USER_MESSAGE = getDataTestSelector('ai-chat-user-message')
const ASSISTANT_MESSAGE = getDataTestSelector('ai-chat-assistant-message')
const STEPS = getDataTestSelector('ai-chat-steps')
const FOOTPRINT = getDataTestSelector('ai-chat-footprint')

/** Renders {@link AiChat} with a real store, wired to a mocked `aiChat` adapter. */
function render(
  props: Partial<InstanceType<typeof AiChat>['$props']> = {},
  aiChat = defaultAiChat(),
) {
  const options: Partial<XPluginOptions> = {
    adapter: { ...getMockedAdapter(), aiChat: aiChat as XComponentsAdapter['aiChat'] },
    initialXModules: [aiChatXModule],
  }
  const wrapper = mount(AiChat, {
    props,
    global: { plugins: [installNewXPlugin(options)] },
  })
  return { wrapper, aiChat }
}

/** A mocked `aiChat` adapter that answers with the fixture stream of `getAgentStream`. */
function defaultAiChat() {
  return vi.fn(async (_request: unknown, options: { properties?: { signal?: AbortSignal } }) =>
    createSseResponse(toSse(getAgentStream('run-1')), { signal: options?.properties?.signal }),
  )
}

/** A mocked `aiChat` adapter whose stream never ends on its own (only when the run is stopped). */
function hangingAiChat() {
  return vi.fn(async (_request: unknown, options: { properties?: { signal?: AbortSignal } }) =>
    createSseResponse(toSse([{ type: 'RUN_STARTED', threadId: 'thread-1', runId: 'run-1' }]), {
      hang: true,
      signal: options?.properties?.signal,
    }),
  )
}

/** Sends a message through the rendered prompt. */
async function sendMessage(wrapper: ReturnType<typeof render>['wrapper'], content: string) {
  await wrapper.find(INPUT).setValue(content)
  await wrapper.find(INPUT).trigger('keydown.enter')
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

describe('aiChat', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders the root element', () => {
    const { wrapper } = render()

    expect(wrapper.find(CHAT).exists()).toBe(true)
  })

  it('shows the welcome before the first message, and hides it afterwards', async () => {
    const { wrapper } = render({ welcomeText: 'Ask me anything' })

    expect(wrapper.find(WELCOME).text()).toBe('Ask me anything')

    await sendMessage(wrapper, 'running shoes')
    await waitFor(() => wrapper.find(ASSISTANT_MESSAGE).exists(), 'the assistant message')

    expect(wrapper.find(WELCOME).exists()).toBe(false)
  })

  it('shows the disclaimer under the prompt', () => {
    const { wrapper } = render({ disclaimerText: 'The agent can make mistakes.' })

    expect(wrapper.find(DISCLAIMER).text()).toBe('The agent can make mistakes.')
  })

  it('sends a question with a mocked agent and shows the streamed answer', async () => {
    const { wrapper, aiChat } = render()

    await sendMessage(wrapper, 'running shoes')

    expect(wrapper.find(USER_MESSAGE).text()).toBe('running shoes')
    await waitFor(
      () =>
        wrapper.find(ASSISTANT_MESSAGE).exists() &&
        wrapper.find(ASSISTANT_MESSAGE).text() === 'These are the best running shoes.',
      'the streamed answer',
    )
    expect(aiChat).toHaveBeenCalledTimes(1)

    await waitFor(() => !wrapper.find(STOP_BUTTON).exists(), 'the run to finish')
    expect(wrapper.find(SEND_BUTTON).exists()).toBe(true)
  })

  it('shows the steps of the run before the answer, and its footprint once it ends', async () => {
    const { wrapper } = render({
      steps: { toolLabels: { search_products: 'Searching products' } },
      footprint: { durationText: () => 'some seconds', ui: { root: 'footprint-a' } },
    })

    await sendMessage(wrapper, 'running shoes')
    await waitFor(() => wrapper.find(FOOTPRINT).exists(), 'the footprint')

    const steps = wrapper.find(STEPS)
    expect(steps.text()).toContain('Searching products')
    expect(steps.text()).toContain('“running shoes”')
    expect((steps.element as HTMLDetailsElement).open).toBe(false)
    expect(steps.element.compareDocumentPosition(wrapper.find(ASSISTANT_MESSAGE).element)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    )
    expect(wrapper.find(FOOTPRINT).text()).toBe('some seconds')
    expect(wrapper.find(FOOTPRINT).classes()).toContain('footprint-a')
  })

  it('adds the `content` classes of `ui` to the Markdown of the answers', async () => {
    const { wrapper } = render({
      ui: { content: 'xds:prose' },
      messages: { ui: { content: 'content-a' } },
    })

    await sendMessage(wrapper, 'running shoes')
    await waitFor(() => wrapper.find(ASSISTANT_MESSAGE).exists(), 'the assistant message')

    expect(
      wrapper.find(ASSISTANT_MESSAGE).find(getDataTestSelector('ai-chat-markdown')).classes(),
    ).toEqual(['x-ai-chat-markdown', 'content-a', 'xds:prose'])
  })

  it('replaces the steps and the footprint through their slots', async () => {
    const options: Partial<XPluginOptions> = {
      adapter: { ...getMockedAdapter(), aiChat: defaultAiChat() as XComponentsAdapter['aiChat'] },
      initialXModules: [aiChatXModule],
    }
    const wrapper = mount(AiChat, {
      global: { plugins: [installNewXPlugin(options)] },
      slots: {
        steps:
          '<span data-test="custom-steps">{{ params.steps.map(step => step.name).join() }}</span>',
        footprint: `<span data-test="custom-footprint">
                      {{ typeof params.footprint.durationMs }}
                    </span>`,
      },
    })

    await sendMessage(wrapper, 'running shoes')
    await waitFor(
      () => wrapper.find(getDataTestSelector('custom-footprint')).exists(),
      'the footprint',
    )

    expect(wrapper.find(getDataTestSelector('custom-steps')).text()).toBe('search_products')
    expect(wrapper.find(getDataTestSelector('custom-footprint')).text()).toBe('number')
    expect(wrapper.find(STEPS).exists()).toBe(false)
    expect(wrapper.find(FOOTPRINT).exists()).toBe(false)
  })

  it('sends the `forwardedProps` prop to the agent with every message', async () => {
    const { wrapper, aiChat } = render({ forwardedProps: { mode: 'agent', language: 'en' } })

    await sendMessage(wrapper, 'running shoes')
    await waitFor(() => aiChat.mock.calls.length > 0, 'the aiChat adapter to be called')

    expect(aiChat).toHaveBeenCalledTimes(1)
    const request = aiChat.mock.calls[0][0] as { forwardedProps?: Record<string, unknown> }
    expect(request.forwardedProps).toStrictEqual({ mode: 'agent', language: 'en' })
  })

  it('does not send `forwardedProps` to the agent when the prop is not set', async () => {
    const { wrapper, aiChat } = render()

    await sendMessage(wrapper, 'running shoes')
    await waitFor(() => aiChat.mock.calls.length > 0, 'the aiChat adapter to be called')

    const request = aiChat.mock.calls[0][0] as { forwardedProps?: Record<string, unknown> }
    expect(request.forwardedProps).toStrictEqual({})
  })

  it('shows the stop button while a run is in progress, and stops it when clicked', async () => {
    const { wrapper } = render({}, hangingAiChat())

    await sendMessage(wrapper, 'running shoes')
    await waitFor(() => wrapper.find(STOP_BUTTON).exists(), 'the stop button')

    await wrapper.find(STOP_BUTTON).trigger('click')

    await waitFor(() => wrapper.find(SEND_BUTTON).exists(), 'the send button to come back')
    expect(wrapper.find(STOP_BUTTON).exists()).toBe(false)
  })

  it('adds the classes of `ui`, `messages` and `prompt` to their elements', () => {
    const { wrapper } = render({
      ui: { root: 'root-a' },
      messages: { ui: { root: 'messages-root-a' } },
      prompt: { ui: { root: 'prompt-root-a' } },
    })

    expect(wrapper.classes()).toContain('root-a')
    expect(wrapper.find(getDataTestSelector('ai-chat-messages')).classes()).toContain(
      'messages-root-a',
    )
    expect(wrapper.find(getDataTestSelector('ai-chat-prompt')).classes()).toContain('prompt-root-a')
  })

  it('replaces the welcome and the disclaimer through their slots', () => {
    const options: Partial<XPluginOptions> = {
      adapter: { ...getMockedAdapter(), aiChat: defaultAiChat() as XComponentsAdapter['aiChat'] },
      initialXModules: [aiChatXModule],
    }
    const wrapper = mount(AiChat, {
      props: { welcomeText: 'default welcome', disclaimerText: 'default disclaimer' },
      global: { plugins: [installNewXPlugin(options)] },
      slots: {
        welcome: '<p data-test="custom-welcome">Custom welcome</p>',
        disclaimer: '<p data-test="custom-disclaimer">Custom disclaimer</p>',
      },
    })

    expect(wrapper.find(getDataTestSelector('custom-welcome')).exists()).toBe(true)
    expect(wrapper.find(getDataTestSelector('custom-disclaimer')).exists()).toBe(true)
    expect(wrapper.find(WELCOME).exists()).toBe(false)
    expect(wrapper.find(DISCLAIMER).exists()).toBe(false)
  })

  it('replaces the whole `messages` part through its slot, with the conversation as props', async () => {
    const options: Partial<XPluginOptions> = {
      adapter: { ...getMockedAdapter(), aiChat: defaultAiChat() as XComponentsAdapter['aiChat'] },
      initialXModules: [aiChatXModule],
    }
    const wrapper = mount(AiChat, {
      global: { plugins: [installNewXPlugin(options)] },
      slots: {
        messages: `<template #messages="{ messages }">
          <ul data-test="custom-messages">
            <li v-for="message in messages" :key="message.id">{{ message.role }}</li>
          </ul>
        </template>`,
      },
    })

    expect(wrapper.find(getDataTestSelector('ai-chat-messages')).exists()).toBe(false)
    expect(wrapper.find(getDataTestSelector('custom-messages')).exists()).toBe(true)

    await sendMessage(wrapper, 'running shoes')
    await waitFor(
      () => wrapper.find(getDataTestSelector('custom-messages')).text().includes('assistant'),
      'the assistant message in the custom slot',
    )
  })

  it('replaces the whole `prompt` part through its slot, with `send` and `stop`', async () => {
    const options: Partial<XPluginOptions> = {
      adapter: { ...getMockedAdapter(), aiChat: hangingAiChat() as XComponentsAdapter['aiChat'] },
      initialXModules: [aiChatXModule],
    }
    const wrapper = mount(AiChat, {
      global: { plugins: [installNewXPlugin(options)] },
      slots: {
        prompt: `<template #prompt="{ sending, send, stop }">
          <button v-if="sending" data-test="custom-stop" @click="stop()">stop</button>
          <button v-else data-test="custom-send" @click="send('running shoes')">send</button>
        </template>`,
      },
    })

    expect(wrapper.find(getDataTestSelector('ai-chat-prompt')).exists()).toBe(false)

    await wrapper.find(getDataTestSelector('custom-send')).trigger('click')

    expect(wrapper.find(USER_MESSAGE).text()).toBe('running shoes')
    await waitFor(
      () => wrapper.find(getDataTestSelector('custom-stop')).exists(),
      'the stop button',
    )

    await wrapper.find(getDataTestSelector('custom-stop')).trigger('click')

    await waitFor(
      () => wrapper.find(getDataTestSelector('custom-send')).exists(),
      'the send button to come back',
    )
  })
})
