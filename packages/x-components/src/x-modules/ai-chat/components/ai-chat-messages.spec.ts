import type { Message } from '@ag-ui/client'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { getDataTestSelector } from '../../../__tests__/utils'
import AiChatMarkdown from './ai-chat-markdown.vue'
import AiChatMessages from './ai-chat-messages.vue'

const ROOT = getDataTestSelector('ai-chat-messages')
const USER_MESSAGE = getDataTestSelector('ai-chat-user-message')
const ASSISTANT_MESSAGE = getDataTestSelector('ai-chat-assistant-message')

const messages: Message[] = [
  { id: 'system-1', role: 'system', content: 'You are a helpful assistant.' },
  { id: 'user-1', role: 'user', content: 'running shoes' },
  { id: 'assistant-1', role: 'assistant', content: 'Here are some **running shoes**.' },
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
})
