import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import AiChatMarkdown from '../../components/ai-chat-markdown.vue'

vi.mock('../split-blocks', () => ({
  splitMarkdownBlocks: () => {
    throw new Error('boom')
  },
}))

describe('useMarkdownBlocks', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders the text as a single block if splitting it fails', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const wrapper = mount(AiChatMarkdown, { props: { content: 'a\n\nb' } })

    expect(wrapper.findAll('[data-test="ai-chat-markdown-block"]')).toHaveLength(1)
    expect(wrapper.text()).toContain('a')
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('could not be split'),
      expect.anything(),
    )
  })
})
