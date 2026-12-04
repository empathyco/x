import type { Message } from '@ag-ui/client'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { getDataTestSelector } from '../../../__tests__/utils'
import AiChatFootprint from './ai-chat-footprint.vue'
import AiChatMarkdown from './ai-chat-markdown.vue'
import AiChatMessages from './ai-chat-messages.vue'
import AiChatSteps from './ai-chat-steps.vue'

const ROOT = getDataTestSelector('ai-chat-messages')
const USER_MESSAGE = getDataTestSelector('ai-chat-user-message')
const ASSISTANT_MESSAGE = getDataTestSelector('ai-chat-assistant-message')
const STEPS = getDataTestSelector('ai-chat-steps')
const FOOTPRINT = getDataTestSelector('ai-chat-footprint')

const messages: Message[] = [
  { id: 'system-1', role: 'system', content: 'You are a helpful assistant.' },
  { id: 'user-1', role: 'user', content: 'running shoes' },
  { id: 'assistant-1', role: 'assistant', content: 'Here are some **running shoes**.' },
]

/** A run with a tool call in its own assistant message, before the one with the text. */
const runWithSteps: Message[] = [
  { id: 'user-1', role: 'user', content: 'running shoes' },
  {
    id: 'tool-1',
    role: 'assistant',
    toolCalls: [
      {
        id: 'tool-1',
        type: 'function',
        function: { name: 'catalog_search', arguments: '{"query":"running shoes"}' },
      },
    ],
  },
  { id: 'result-1', role: 'tool', toolCallId: 'tool-1', content: '12 products' },
  { id: 'assistant-1', role: 'assistant', content: 'These are the best ones.' },
]

function render(props: Partial<InstanceType<typeof AiChatMessages>['$props']> = {}) {
  return mount(AiChatMessages, { props: { messages, ...props } })
}

describe('aiChatMessages', () => {
  it('only renders the user and assistant messages', () => {
    const wrapper = render()

    expect(wrapper.findAll(USER_MESSAGE)).toHaveLength(1)
    expect(wrapper.findAll(ASSISTANT_MESSAGE)).toHaveLength(1)
    expect(wrapper.text()).not.toContain('helpful assistant')
  })

  it('renders the user message as plain text, and the assistant one with `AiChatMarkdown`', () => {
    const wrapper = render()

    expect(wrapper.find(USER_MESSAGE).text()).toBe('running shoes')
    expect(wrapper.findComponent(AiChatMarkdown).props('content')).toBe(
      'Here are some **running shoes**.',
    )
    expect(wrapper.find(ASSISTANT_MESSAGE).find('strong').text()).toBe('running shoes')
  })

  it('marks only the last assistant message as `streaming`', () => {
    const wrapper = render({ streaming: true })

    expect(wrapper.findComponent(AiChatMarkdown).props('streaming')).toBe(true)
  })

  it('does not mark the assistant message as `streaming` when `streaming` is `false`', () => {
    const wrapper = render({ streaming: false })

    expect(wrapper.findComponent(AiChatMarkdown).props('streaming')).toBe(false)
  })

  it('sets `aria-live="polite"` on the assistant messages, and not on the user ones', () => {
    const wrapper = render()

    expect(wrapper.find(ASSISTANT_MESSAGE).attributes('aria-live')).toBe('polite')
    expect(wrapper.find(ASSISTANT_MESSAGE).attributes('aria-atomic')).toBeUndefined()
    expect(wrapper.find(USER_MESSAGE).attributes('aria-live')).toBeUndefined()
  })

  it('marks the streaming assistant message as `aria-busy` until the stream ends', async () => {
    const wrapper = render({ streaming: true })

    expect(wrapper.find(ASSISTANT_MESSAGE).attributes('aria-busy')).toBe('true')
    expect(wrapper.find(USER_MESSAGE).attributes('aria-busy')).toBeUndefined()

    await wrapper.setProps({ streaming: false })

    expect(wrapper.find(ASSISTANT_MESSAGE).attributes('aria-busy')).toBeUndefined()
  })

  it('sets `dir="auto"` on every message, so right-to-left content renders right-to-left', () => {
    const wrapper = render({
      messages: [
        { id: 'user-1', role: 'user', content: 'أحذية الجري' },
        { id: 'assistant-1', role: 'assistant', content: 'إليك بعض الأحذية.' },
      ],
    })

    expect(wrapper.find(USER_MESSAGE).attributes('dir')).toBe('auto')
    expect(wrapper.find(ASSISTANT_MESSAGE).attributes('dir')).toBe('auto')
    expect(wrapper.find(USER_MESSAGE).text()).toBe('أحذية الجري')
  })

  it('renders the user message text with the `x-ai-chat-message-text` class, and no inline style', () => {
    const wrapper = render({ ui: { userMessageText: 'text-a' } })
    const text = wrapper.find(USER_MESSAGE).find('p')

    expect(text.classes()).toEqual(['x-ai-chat-message-text', 'text-a'])
    expect(text.attributes('style')).toBeUndefined()
    // `white-space: pre-wrap` would show any whitespace around the content.
    expect(text.element.textContent).toBe('running shoes')
  })

  it('adds the classes of `ui` to the default ones', () => {
    const wrapper = render({
      ui: {
        root: 'root-a',
        message: 'message-a',
        userMessage: 'user-a',
        assistantMessage: 'assistant-a',
      },
    })

    expect(wrapper.find(ROOT).classes()).toContain('root-a')
    expect(wrapper.find(USER_MESSAGE).classes()).toEqual(
      expect.arrayContaining([
        'x-ai-chat-message',
        'message-a',
        'x-ai-chat-message--user',
        'user-a',
      ]),
    )
    expect(wrapper.find(ASSISTANT_MESSAGE).classes()).toEqual(
      expect.arrayContaining([
        'x-ai-chat-message',
        'message-a',
        'x-ai-chat-message--assistant',
        'assistant-a',
      ]),
    )
  })

  it('replaces the user and assistant message content through their slots', () => {
    const wrapper = mount(AiChatMessages, {
      props: { messages },
      slots: {
        'user-message': '<span data-test="custom-user">{{ params.content }}</span>',
        'assistant-message': '<span data-test="custom-assistant">{{ params.content }}</span>',
      },
    })

    expect(wrapper.find(getDataTestSelector('custom-user')).text()).toBe('running shoes')
    expect(wrapper.find(getDataTestSelector('custom-assistant')).text()).toBe(
      'Here are some **running shoes**.',
    )
  })

  it('scrolls to the bottom when the messages change, while the list is followed', async () => {
    const wrapper = render({ messages: messages.slice(0, 2) })
    const element = wrapper.find(ROOT).element as HTMLElement
    Object.defineProperty(element, 'scrollHeight', { value: 1000, configurable: true })

    await wrapper.setProps({ messages })
    await new Promise(resolve => setTimeout(resolve, 0))

    expect(element.scrollTop).toBe(1000)
  })

  it('renders the `footer` slot inside the list, after the last message', () => {
    const wrapper = mount(AiChatMessages, {
      props: { messages },
      slots: { footer: '<p data-test="custom-footer">footer</p>' },
    })

    const children = Array.from(wrapper.find(ROOT).element.children)
    const footer = wrapper.find(getDataTestSelector('custom-footer')).element
    expect(children.at(-1)).toBe(footer)
    expect(children.indexOf(footer)).toBeGreaterThan(
      children.indexOf(wrapper.find(ASSISTANT_MESSAGE).element),
    )
  })

  it('exposes `scrollToBottomIfFollowing`, that scrolls to the bottom while the list is followed', async () => {
    const wrapper = render()
    const element = wrapper.find(ROOT).element as HTMLElement
    Object.defineProperty(element, 'scrollHeight', { value: 2000, configurable: true })

    await wrapper.vm.scrollToBottomIfFollowing()

    expect(element.scrollTop).toBe(2000)
  })

  it('does not scroll to the bottom when the user has scrolled up', async () => {
    const wrapper = render({ followThreshold: 10 })
    await new Promise(resolve => setTimeout(resolve, 0)) // the initial scroll of `onMounted`
    const element = wrapper.find(ROOT).element as HTMLElement
    Object.defineProperty(element, 'scrollHeight', { value: 2000, configurable: true })
    Object.defineProperty(element, 'clientHeight', { value: 500, configurable: true })
    element.scrollTop = 100
    await wrapper.find(ROOT).trigger('scroll')

    await wrapper.vm.scrollToBottomIfFollowing()

    expect(element.scrollTop).toBe(100)
  })

  it('renders the steps of a run before its answer, and not the messages with only tool calls', () => {
    const wrapper = render({
      messages: runWithSteps,
      steps: { toolLabels: { catalog_search: 'Searching the catalog' }, ui: { root: 'steps-a' } },
    })
    const children = wrapper.find(ROOT).element.children

    expect(wrapper.findAll(ASSISTANT_MESSAGE)).toHaveLength(1)
    expect(children[0].getAttribute('data-test')).toBe('ai-chat-user-message')
    expect(children[1].getAttribute('data-test')).toBe('ai-chat-steps')
    expect(children[2].getAttribute('data-test')).toBe('ai-chat-assistant-message')
    expect(wrapper.find(STEPS).classes()).toContain('steps-a')
    expect(wrapper.find(STEPS).text()).toContain('Searching the catalog')
  })

  it('renders the steps open while the run is in progress, and folded once it ends', async () => {
    const wrapper = render({ messages: runWithSteps, streaming: true })

    expect(wrapper.findComponent(AiChatSteps).props('running')).toBe(true)

    await wrapper.setProps({ streaming: false })

    expect(wrapper.findComponent(AiChatSteps).props('running')).toBe(false)
  })

  it('only marks the steps of the last run as running', () => {
    const wrapper = render({
      messages: [...runWithSteps, { id: 'user-2', role: 'user', content: 'and socks?' }],
      streaming: true,
    })

    expect(wrapper.findComponent(AiChatSteps).props('running')).toBe(false)
  })

  it('does not render the steps of a run without tool calls', () => {
    const wrapper = render()

    expect(wrapper.find(STEPS).exists()).toBe(false)
  })

  it('renders the footprint of a run after its last message, once it ends', async () => {
    const wrapper = render({
      messages: runWithSteps,
      streaming: true,
      footprints: { 'user-1': { route: 'agent', durationMs: 2000, tokens: 300 } },
      footprint: { routeLabels: { agent: 'Agent' }, ui: { root: 'footprint-a' } },
    })

    expect(wrapper.find(FOOTPRINT).exists()).toBe(false)

    await wrapper.setProps({ streaming: false })
    const children = wrapper.find(ROOT).element.children

    expect(children[children.length - 1].getAttribute('data-test')).toBe('ai-chat-footprint')
    expect(wrapper.find(FOOTPRINT).classes()).toContain('footprint-a')
    expect(wrapper.find(FOOTPRINT).text()).toContain('Agent mode')
    expect(wrapper.findComponent(AiChatFootprint).props('footprint')).toStrictEqual({
      route: 'agent',
      durationMs: 2000,
      tokens: 300,
    })
  })

  it('renders the footprint of a previous run while the last one is in progress', () => {
    const wrapper = render({
      messages: [...runWithSteps, { id: 'user-2', role: 'user', content: 'and socks?' }],
      streaming: true,
      footprints: { 'user-1': { tokens: 300 } },
    })

    expect(wrapper.findAll(FOOTPRINT)).toHaveLength(1)
  })

  it('replaces the steps and the footprint through their slots', () => {
    const wrapper = mount(AiChatMessages, {
      props: { messages: runWithSteps, footprints: { 'user-1': { tokens: 300 } } },
      slots: {
        steps: `<span data-test="custom-steps">
                  {{ params.run.id }}|{{ params.steps.length }}|{{ params.running }}
                </span>`,
        footprint: `<span data-test="custom-footprint">
                      {{ params.run.id }}|{{ params.footprint.tokens }}
                    </span>`,
      },
    })

    expect(wrapper.find(getDataTestSelector('custom-steps')).text()).toBe('user-1|1|false')
    expect(wrapper.find(getDataTestSelector('custom-footprint')).text()).toBe('user-1|300')
  })

  it('adds the `content` classes of `ui` to the Markdown of the assistant messages', () => {
    const wrapper = render({ ui: { content: 'xds:prose' } })

    expect(wrapper.findComponent(AiChatMarkdown).props('ui')).toStrictEqual({ root: 'xds:prose' })
    expect(wrapper.find(getDataTestSelector('ai-chat-markdown')).classes()).toEqual([
      'x-ai-chat-markdown',
      'xds:prose',
    ])
  })
})
