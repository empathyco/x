import type { AiChatFollowup, XComponentsAdapter } from '@empathyco/x-types'
import type { XPluginOptions } from '../../../plugins'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { getDataTestSelector, getMockedAdapter, installNewXPlugin } from '../../../__tests__/utils'
import { XPlugin } from '../../../plugins'
import { inlineResultsOperations } from '../a2ui/__tests__/fixtures'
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
const MESSAGES = getDataTestSelector('ai-chat-messages')
const FOLLOWUPS = getDataTestSelector('ai-chat-followups')
const FOLLOWUP = getDataTestSelector('ai-chat-followup')
const STEPS = getDataTestSelector('ai-chat-steps')
const FOOTPRINT = getDataTestSelector('ai-chat-footprint')

/** Renders {@link AiChat} with a real store, wired to a mocked `aiChat` adapter. */
function render(
  props: Partial<InstanceType<typeof AiChat>['$props']> = {},
  aiChat = defaultAiChat(),
  aiChatFollowups = defaultAiChatFollowups(),
  mountOptions: { slots?: Record<string, string>; attachTo?: HTMLElement } = {},
) {
  const options: Partial<XPluginOptions> = {
    adapter: {
      ...getMockedAdapter(),
      aiChat: aiChat as XComponentsAdapter['aiChat'],
      aiChatFollowups: aiChatFollowups as XComponentsAdapter['aiChatFollowups'],
    },
    initialXModules: [aiChatXModule],
  }
  const wrapper = mount(AiChat, {
    props,
    global: { plugins: [installNewXPlugin(options)] },
    ...mountOptions,
  })
  return { wrapper, aiChat, aiChatFollowups }
}

const threeFollowups: AiChatFollowup[] = [1, 2, 3].map(index => ({
  label: `label-${index}`,
  prompt: `prompt-${index}`,
}))

/** A mocked `aiChatFollowups` adapter that answers with three follow-ups. */
function defaultAiChatFollowups() {
  return vi.fn(async (..._args: unknown[]) => ({ followups: threeFollowups }))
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
    XPlugin.resetInstance()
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

  it('renders the products of an A2UI surface of the answer with the `result` slot', async () => {
    const aiChat = vi.fn(
      async (_request: unknown, options: { properties?: { signal?: AbortSignal } }) =>
        createSseResponse(
          toSse([
            { type: 'RUN_STARTED', threadId: 'thread-1', runId: 'run-1' },
            {
              type: 'ACTIVITY_SNAPSHOT',
              messageId: 'surface-1',
              activityType: 'a2ui-surface',
              content: { operations: inlineResultsOperations },
            },
            { type: 'RUN_FINISHED', threadId: 'thread-1', runId: 'run-1' },
          ]),
          { signal: options?.properties?.signal },
        ),
    )
    const { wrapper } = render(
      { a2ui: { catalog: { Stack: { template: '<div><slot /></div>' } } } },
      aiChat,
      defaultAiChatFollowups(),
      {
        slots: {
          result: `<template #result="{ result }">
                     <span data-test="result-card">{{ result.id }}</span>
                   </template>`,
        },
      },
    )

    await sendMessage(wrapper, 'running shoes')
    await waitFor(
      () => wrapper.findAll(getDataTestSelector('result-card')).length === 2,
      'the result cards',
    )

    expect(wrapper.findAll(getDataTestSelector('result-card')).map(card => card.text())).toEqual([
      'sku-1',
      'sku-2',
    ])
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

  describe('follow-ups', () => {
    it('shows the follow-ups inside the messages, after the last answer, when the run finishes', async () => {
      const { wrapper, aiChatFollowups } = render()

      await sendMessage(wrapper, 'query-1')
      await waitFor(() => wrapper.findAll(FOLLOWUP).length === 3, 'the follow-ups')

      expect(aiChatFollowups).toHaveBeenCalledTimes(1)
      expect(wrapper.findAll(FOLLOWUP).map(button => button.text())).toStrictEqual([
        'label-1',
        'label-2',
        'label-3',
      ])
      const children = Array.from(wrapper.find(MESSAGES).element.children)
      expect(children.at(-1)).toBe(wrapper.find(FOLLOWUPS).element)
      expect(children.indexOf(wrapper.find(FOLLOWUPS).element)).toBeGreaterThan(
        children.indexOf(wrapper.find(ASSISTANT_MESSAGE).element),
      )
    })

    it('does not show the follow-ups while the run does not finish', async () => {
      const { wrapper, aiChatFollowups } = render({}, hangingAiChat())

      await sendMessage(wrapper, 'query-1')
      await waitFor(() => wrapper.find(STOP_BUTTON).exists(), 'the run to start')
      await new Promise(resolve => setTimeout(resolve, 20))

      expect(wrapper.find(FOLLOWUPS).exists()).toBe(false)
      expect(aiChatFollowups).not.toHaveBeenCalled()
    })

    it('sends the prompt of the selected follow-up, hides them while the run goes on and focuses the input', async () => {
      const forwardedProps = { mode: 'agent' }
      const aiChat = defaultAiChat()
      const hanging = hangingAiChat()
      aiChat.mockImplementation(async (request, options) => {
        return aiChat.mock.calls.length === 1
          ? defaultAiChat()(request, options)
          : hanging(request, options)
      })
      const { wrapper } = render({ forwardedProps }, aiChat, defaultAiChatFollowups(), {
        attachTo: document.body,
      })
      const sent = vi.fn()
      const selected = vi.fn()
      XPlugin.bus.on('UserSentAChatMessage', false).subscribe(sent)
      XPlugin.bus.on('UserSelectedAnAiChatFollowup', true).subscribe(selected)
      await sendMessage(wrapper, 'query-1')
      await waitFor(() => wrapper.findAll(FOLLOWUP).length === 3, 'the follow-ups')
      sent.mockClear()

      await wrapper.findAll(FOLLOWUP)[0].trigger('click')

      expect(wrapper.find(FOLLOWUPS).exists()).toBe(false)
      expect(document.activeElement).toBe(wrapper.find(INPUT).element)
      await waitFor(() => sent.mock.calls.length > 0, 'the message to be sent')
      expect(sent).toHaveBeenCalledWith({ content: 'prompt-1', parameters: { forwardedProps } })
      expect(selected.mock.calls[0][0].eventPayload).toStrictEqual(threeFollowups[0])
      expect(selected.mock.calls[0][0].metadata.target).toBeInstanceOf(HTMLButtonElement)
      await waitFor(() => aiChat.mock.calls.length === 2, 'the second run')
      expect(wrapper.find(FOLLOWUPS).exists()).toBe(false)

      wrapper.unmount()
    })

    it('shows no follow-ups when the adapter fails', async () => {
      vi.spyOn(console, 'warn').mockImplementation(() => undefined)
      const failing = vi.fn(async () => Promise.reject(new Error('error-1')))
      const { wrapper } = render({}, defaultAiChat(), failing as never)

      await sendMessage(wrapper, 'query-1')
      await waitFor(() => failing.mock.calls.length === 1, 'the follow-ups request')
      await waitFor(() => !wrapper.find(STOP_BUTTON).exists(), 'the run to finish')
      await new Promise(resolve => setTimeout(resolve, 20))

      expect(wrapper.find(FOLLOWUPS).exists()).toBe(false)
    })

    it('adds the classes of the `followups` prop, and uses `followupsLabel`', async () => {
      const { wrapper } = render({
        followups: { ui: { root: 'followups-root-a', followup: 'followup-a' } },
        followupsLabel: 'label-a',
      })

      await sendMessage(wrapper, 'query-1')
      await waitFor(() => wrapper.findAll(FOLLOWUP).length === 3, 'the follow-ups')

      expect(wrapper.find(FOLLOWUPS).classes()).toContain('followups-root-a')
      expect(wrapper.find(FOLLOWUP).classes()).toContain('followup-a')
      expect(wrapper.find(FOLLOWUPS).attributes('aria-label')).toBe('label-a')
    })

    it('replaces the whole part through the `followups` slot', async () => {
      const { wrapper } = render({}, defaultAiChat(), defaultAiChatFollowups(), {
        slots: {
          followups: `<template #followups="{ followups, select }">
            <button data-test="custom-followup" @click="select(followups[1])">
              {{ followups.length }}
            </button>
          </template>`,
        },
      })

      await sendMessage(wrapper, 'query-1')
      await waitFor(() => wrapper.find(getDataTestSelector('custom-followup')).exists(), 'the slot')

      expect(wrapper.find(FOLLOWUPS).exists()).toBe(false)
      expect(wrapper.find(getDataTestSelector('custom-followup')).text()).toBe('3')

      await wrapper.find(getDataTestSelector('custom-followup')).trigger('click')
      expect(wrapper.findAll(USER_MESSAGE).at(-1)?.text()).toBe('prompt-2')
    })

    it('forwards the `followup` slot to each follow-up', async () => {
      const { wrapper } = render({}, defaultAiChat(), defaultAiChatFollowups(), {
        slots: {
          followup: '<span data-test="custom">{{ params.followup.prompt }}</span>',
        },
      })

      await sendMessage(wrapper, 'query-1')
      await waitFor(() => wrapper.findAll(getDataTestSelector('custom')).length === 3, 'the slot')

      expect(wrapper.find(getDataTestSelector('custom')).text()).toBe('prompt-1')
    })

    it('renders the follow-ups after the `messages` slot when it is replaced', async () => {
      const { wrapper } = render({}, defaultAiChat(), defaultAiChatFollowups(), {
        slots: { messages: '<div data-test="custom-messages">messages</div>' },
      })

      await sendMessage(wrapper, 'query-1')
      await waitFor(() => wrapper.findAll(FOLLOWUP).length === 3, 'the follow-ups')

      const custom = wrapper.find(getDataTestSelector('custom-messages')).element
      const followups = wrapper.find(FOLLOWUPS).element
      expect(custom.nextElementSibling).toBe(followups)
    })

    it('forwards `ui`, the label, the `followup` slot and `select` when the `messages` slot is replaced', async () => {
      const { wrapper } = render(
        { followups: { ui: { followup: 'followup-a' } }, followupsLabel: 'label-a' },
        defaultAiChat(),
        defaultAiChatFollowups(),
        {
          slots: {
            messages: '<div data-test="custom-messages">messages</div>',
            followup: '<span data-test="custom">{{ params.followup.prompt }}</span>',
          },
        },
      )
      const sent = vi.fn()
      XPlugin.bus.on('UserSentAChatMessage', false).subscribe(sent)

      await sendMessage(wrapper, 'query-1')
      await waitFor(() => wrapper.findAll(FOLLOWUP).length === 3, 'the follow-ups')
      sent.mockClear()

      expect(wrapper.find(FOLLOWUPS).attributes('aria-label')).toBe('label-a')
      expect(wrapper.find(FOLLOWUP).classes()).toContain('followup-a')
      expect(wrapper.find(getDataTestSelector('custom')).text()).toBe('prompt-1')
      await wrapper.findAll(FOLLOWUP)[1].trigger('click')
      await waitFor(() => sent.mock.calls.length > 0, 'the message to be sent')
      expect(sent).toHaveBeenCalledWith('prompt-2')
    })

    it('scrolls the messages to the bottom when the follow-ups appear', async () => {
      const { wrapper } = render()
      const list = wrapper.find(MESSAGES).element as HTMLElement
      Object.defineProperty(list, 'scrollHeight', { value: 3000, configurable: true })

      await sendMessage(wrapper, 'query-1')
      await waitFor(() => wrapper.findAll(FOLLOWUP).length === 3, 'the follow-ups')
      await new Promise(resolve => setTimeout(resolve, 0))

      expect(list.scrollTop).toBe(3000)
    })

    it('moves the focus to the root when the `prompt` slot is replaced', async () => {
      const { wrapper } = render({}, defaultAiChat(), defaultAiChatFollowups(), {
        attachTo: document.body,
        slots: { prompt: '<div data-test="custom-prompt">prompt</div>' },
      })
      await wrapper.vm.$nextTick()
      wrapper.vm.selectFollowup({ label: 'label-1', prompt: 'prompt-1' })

      expect(document.activeElement).toBe(wrapper.find(getDataTestSelector('ai-chat')).element)

      wrapper.unmount()
    })
  })
})
