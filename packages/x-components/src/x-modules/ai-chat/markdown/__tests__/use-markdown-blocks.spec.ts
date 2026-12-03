import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import AiChatMarkdown from '../../components/ai-chat-markdown.vue'

vi.mock('../autoclose', () => ({
  autocloseMarkdown: () => {
    throw new Error('boom')
  },
}))

describe('useMarkdownBlocks', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders the block as it is if closing its open syntax fails', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const wrapper = mount(AiChatMarkdown, { props: { content: 'Text **bo', streaming: true } })

    expect(wrapper.text()).toBe('Text **bo')
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('could not be closed'),
      expect.anything(),
    )
  })
})
