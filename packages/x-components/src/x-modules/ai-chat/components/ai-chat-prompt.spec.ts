import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { getDataTestSelector } from '../../../__tests__/utils'
import AiChatPrompt from './ai-chat-prompt.vue'

const INPUT = getDataTestSelector('ai-chat-prompt-input')
const SEND_BUTTON = getDataTestSelector('ai-chat-prompt-send-button')
const STOP_BUTTON = getDataTestSelector('ai-chat-prompt-stop-button')

function render(props: Partial<InstanceType<typeof AiChatPrompt>['$props']> = {}) {
  return mount(AiChatPrompt, { props })
}

describe('aiChatPrompt', () => {
  it('renders the input and the send button, disabled while the draft is empty', () => {
    const wrapper = render()

    expect(wrapper.find(INPUT).exists()).toBe(true)
    expect(wrapper.find(SEND_BUTTON).attributes('disabled')).toBeDefined()
    expect(wrapper.find(STOP_BUTTON).exists()).toBe(false)
  })

  it('emits `send` with the trimmed draft, and clears it, on submit', async () => {
    const wrapper = render()

    await wrapper.find(INPUT).setValue('  running shoes  ')
    expect(wrapper.find(SEND_BUTTON).attributes('disabled')).toBeUndefined()

    await wrapper.find(INPUT).trigger('keydown.enter')

    expect(wrapper.emitted('send')).toStrictEqual([['running shoes']])
    expect((wrapper.find(INPUT).element as HTMLTextAreaElement).value).toBe('')
  })

  it('does not submit when Enter confirms an IME composition', async () => {
    const wrapper = render()

    await wrapper.find(INPUT).setValue('日本')
    await wrapper.find(INPUT).trigger('keydown.enter', { isComposing: true })

    expect(wrapper.emitted('send')).toBeUndefined()
    expect((wrapper.find(INPUT).element as HTMLTextAreaElement).value).toBe('日本')

    await wrapper.find(INPUT).trigger('keydown.enter')

    expect(wrapper.emitted('send')).toStrictEqual([['日本']])
  })

  it('does not submit on the Enter with `keyCode` 229 that Safari sends after a composition', async () => {
    const wrapper = render()

    await wrapper.find(INPUT).setValue('日本')
    const event = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true })
    Object.defineProperty(event, 'keyCode', { value: 229 })
    wrapper.find(INPUT).element.dispatchEvent(event)

    expect(wrapper.emitted('send')).toBeUndefined()
    expect(event.defaultPrevented).toBe(false)
  })

  it('does not submit on Shift+Enter, so the user can add a new line', async () => {
    const wrapper = render()

    await wrapper.find(INPUT).setValue('running shoes')
    await wrapper.find(INPUT).trigger('keydown.enter', { shiftKey: true })

    expect(wrapper.emitted('send')).toBeUndefined()
  })

  it('sets `dir="auto"` on the input, so it follows the direction of what the user types', () => {
    const wrapper = render()

    expect(wrapper.find(INPUT).attributes('dir')).toBe('auto')
  })

  it('does not emit `send` with a blank draft', async () => {
    const wrapper = render()

    await wrapper.find(INPUT).setValue('   ')
    await wrapper.find('form').trigger('submit')

    expect(wrapper.emitted('send')).toBeUndefined()
  })

  it('shows the stop button instead of the send one while `sending`, and makes the input readonly', async () => {
    const wrapper = render({ sending: true })

    expect(wrapper.find(SEND_BUTTON).exists()).toBe(false)
    expect(wrapper.find(STOP_BUTTON).exists()).toBe(true)
    expect(wrapper.find(INPUT).attributes('readonly')).toBeDefined()
    expect(wrapper.find(INPUT).attributes('disabled')).toBeUndefined()

    await wrapper.find(STOP_BUTTON).trigger('click')

    expect(wrapper.emitted('stop')).toHaveLength(1)
  })

  it('does not submit while `sending`', async () => {
    const wrapper = render({ sending: true })

    await wrapper.find(INPUT).setValue('running shoes')
    await wrapper.find('form').trigger('submit')

    expect(wrapper.emitted('send')).toBeUndefined()
  })

  it('does not submit while `disabled`', async () => {
    const wrapper = render({ disabled: true })

    await wrapper.find('form').trigger('submit')

    expect(wrapper.emitted('send')).toBeUndefined()
  })

  it('adds the classes of `ui` to the default ones', () => {
    const wrapper = render({
      ui: { root: 'root-a', input: 'input-a', sendButton: 'send-a' },
    })

    expect(wrapper.classes()).toEqual(['x-ai-chat-prompt', 'root-a'])
    expect(wrapper.find(INPUT).classes()).toEqual(['x-ai-chat-prompt-input', 'input-a'])
    expect(wrapper.find(SEND_BUTTON).classes()).toEqual(['x-ai-chat-prompt-send-button', 'send-a'])
  })

  it('uses the `placeholder`, `sendButtonLabel` and `stopButtonLabel` props as texts', () => {
    const wrapper = render({
      placeholder: 'Type here…',
      sendButtonLabel: 'Go',
      stopButtonLabel: 'Halt',
      sending: true,
    })

    expect(wrapper.find(INPUT).attributes('placeholder')).toBe('Type here…')
    expect(wrapper.find(STOP_BUTTON).text()).toBe('Halt')
  })

  it('replaces the send button content through its slot', () => {
    const wrapper = mount(AiChatPrompt, {
      slots: { 'send-button': '<span data-test="custom-send">Go!</span>' },
    })

    expect(wrapper.find(getDataTestSelector('custom-send')).text()).toBe('Go!')
  })
})
