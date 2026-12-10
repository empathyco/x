import type { AiChatMarkdownRenderer } from '../markdown'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getDataTestSelector } from '../../../__tests__/utils'
import { AI_CHAT_MARKDOWN_RENDERER_KEY } from '../markdown'
import { assertSafeMarkdownHtml, hostileMarkdown } from '../markdown/__tests__/hostile-fixture'
import AiChatMarkdown from './ai-chat-markdown.vue'

const BLOCK = getDataTestSelector('ai-chat-markdown-block')

function render(
  props: Partial<InstanceType<typeof AiChatMarkdown>['$props']> = {},
  renderer?: AiChatMarkdownRenderer | unknown,
) {
  return mount(AiChatMarkdown, {
    props: { content: 'text-a', ...props },
    global:
      renderer === undefined
        ? {}
        : { provide: { [AI_CHAT_MARKDOWN_RENDERER_KEY as symbol]: renderer } },
  })
}

describe('aiChatMarkdown', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders the Markdown with the default renderer', () => {
    const wrapper = render({ content: '**bold** and [a](https://example.com/page-a)' })

    expect(wrapper.find('strong').text()).toBe('bold')
    expect(wrapper.find('a').attributes('href')).toBe('https://example.com/page-a')
  })

  it.each(hostileMarkdown.map(markdown => [markdown]))('is safe with %j', markdown => {
    const wrapper = render({ content: markdown })

    assertSafeMarkdownHtml(wrapper.html())
    expect(wrapper.find('script, iframe').exists()).toBe(false)
  })

  it('adds the classes of `ui` to the default ones', () => {
    const wrapper = render({
      content: 'a\n\nb',
      ui: { root: 'root-a', block: ['block-a', { 'block-b': true }] },
    })

    expect(wrapper.classes()).toEqual(['x-ai-chat-markdown', 'root-a'])
    const blocks = wrapper.findAll(BLOCK)
    expect(blocks).toHaveLength(2)
    blocks.forEach(block =>
      expect(block.classes()).toEqual(['x-ai-chat-markdown-block', 'block-a', 'block-b']),
    )
  })

  describe('renderer', () => {
    it('uses the provided renderer with the options, and not the default one', () => {
      const renderer = vi.fn((markdown: string) => `<i>${markdown}</i>`)
      const wrapper = render({ content: '**a**', allowLinks: false, allowImages: true }, renderer)

      expect(wrapper.find('i').text()).toBe('**a**')
      expect(wrapper.find('strong').exists()).toBe(false)
      expect(renderer).toHaveBeenCalledWith('**a**', {
        allowLinks: false,
        allowImages: true,
        renderMode: 'block',
      })
    })

    it('sends allowLinks: true and allowImages: false by default', () => {
      const renderer = vi.fn(() => '')
      render({}, renderer)

      expect(renderer).toHaveBeenCalledWith('text-a', {
        allowLinks: true,
        allowImages: false,
        renderMode: 'block',
      })
    })

    it('renders again when the options change', async () => {
      const wrapper = render({ content: '![alt-a](https://example.com/a.png)' })
      expect(wrapper.find('img').exists()).toBe(false)

      await wrapper.setProps({ allowImages: true })

      expect(wrapper.find('img').exists()).toBe(true)
    })

    it('falls back to the default renderer if the provided value is not a function', () => {
      vi.spyOn(console, 'warn').mockImplementation(() => undefined)
      const wrapper = render({ content: '**a**' }, 'not-a-function')

      expect(wrapper.find('strong').text()).toBe('a')
    })

    it('uses the HTML of an async renderer', async () => {
      const wrapper = render({}, async (markdown: string) => `<b>${markdown}</b>`)
      await flushPromises()

      expect(wrapper.find('b').text()).toBe('text-a')
    })

    it('keeps the last render if the async renders finish in the reverse order', async () => {
      const pending: Array<(html: string) => void> = []
      const renderer = async () => new Promise<string>(resolve => pending.push(resolve))
      const wrapper = render({ content: 'chunk-1' }, renderer)
      await wrapper.setProps({ content: 'chunk-1 chunk-2' })

      pending[1]('<p>second</p>')
      await flushPromises()
      pending[0]('<p>first</p>')
      await flushPromises()

      expect(wrapper.find(BLOCK).html()).toContain('second')
      expect(wrapper.text()).not.toContain('first')
    })

    it('discards a pending render when the block comes back from the cache', async () => {
      const pending = new Map<string, Array<(html: string) => void>>()
      const renderer = async (markdown: string) =>
        new Promise<string>(resolve => {
          pending.set(markdown, [...(pending.get(markdown) ?? []), resolve])
        })
      const resolveAll = async () => {
        pending.forEach((resolvers, markdown) =>
          resolvers.forEach(resolve => resolve(`<p>${markdown}</p>`)),
        )
        pending.clear()
        await flushPromises()
      }
      const wrapper = render({ content: 'B\n\nC' }, renderer)
      await resolveAll()
      await wrapper.setProps({ content: 'A' })
      await wrapper.setProps({ content: 'B\n\nD' })
      await resolveAll()

      expect(wrapper.findAll(BLOCK).map(block => block.text())).toEqual(['B', 'D'])
    })

    it('does not keep the previous HTML of the block when the options change', async () => {
      const pending: Array<(html: string) => void> = []
      const renderer = async (_: string, options?: { allowImages?: boolean }) =>
        new Promise<string>(resolve => {
          pending.push(() => resolve(options?.allowImages ? '<img src="a.png">' : '<p>alt</p>'))
        })
      const wrapper = render(
        { content: '![alt](https://example.com/a.png)', allowImages: true },
        renderer,
      )
      pending[0]('')
      await flushPromises()
      expect(wrapper.find('img').exists()).toBe(true)

      await wrapper.setProps({ allowImages: false })

      expect(wrapper.find('img').exists()).toBe(false)
      pending[1]('')
      await flushPromises()
      expect(wrapper.find('img').exists()).toBe(false)
      expect(wrapper.text()).toBe('alt')
    })

    it('keeps the previous HTML of the block while the new one is pending', async () => {
      const pending: Array<(html: string) => void> = []
      const renderer = async () => new Promise<string>(resolve => pending.push(resolve))
      const wrapper = render({ content: 'a' }, renderer)
      pending[0]('<p>first</p>')
      await flushPromises()
      await wrapper.setProps({ content: 'ab' })

      expect(wrapper.text()).toBe('first')

      pending[1]('<p>second</p>')
      await flushPromises()

      expect(wrapper.text()).toBe('second')
    })
  })

  describe('errors of the renderer', () => {
    it.each([
      [
        'throws',
        () => {
          throw new Error('boom')
        },
      ],
      ['rejects', async () => Promise.reject(new Error('boom'))],
      ['returns something that is not a string', () => 42],
      ['resolves something that is not a string', async () => Promise.resolve(42)],
    ])('renders plain text if it %s, without affecting the other blocks', async (_, fail) => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
      const renderer = (markdown: string) =>
        markdown.includes('bad') ? (fail as unknown as () => string)() : `<p>${markdown}</p>`
      const wrapper = render({ content: 'good-1\n\n**bad**\n\ngood-2' }, renderer)
      await flushPromises()

      const blocks = wrapper.findAll(BLOCK)
      expect(blocks.map(block => block.text())).toEqual(['good-1', '**bad**', 'good-2'])
      expect(blocks[0].find('p').exists()).toBe(true)
      expect(blocks[1].find('p').exists()).toBe(false)
      expect(blocks[2].find('p').exists()).toBe(true)
      expect(warn).toHaveBeenCalledWith(
        expect.stringContaining('Markdown renderer failed'),
        expect.anything(),
      )
    })

    it('keeps the line breaks of the plain text', async () => {
      vi.spyOn(console, 'warn').mockImplementation(() => undefined)
      const wrapper = render({ content: '- item-1\n- item-2' }, () => {
        throw new Error('boom')
      })
      await flushPromises()

      expect(wrapper.find(BLOCK).attributes('style')).toContain('white-space: pre-wrap')
    })

    it('does not interpret the HTML of the plain text', async () => {
      vi.spyOn(console, 'warn').mockImplementation(() => undefined)
      const wrapper = render({ content: '<script>alert(1)</script>' }, () => {
        throw new Error('boom')
      })
      await flushPromises()

      expect(wrapper.find('script').exists()).toBe(false)
      expect(wrapper.text()).toBe('<script>alert(1)</script>')
    })
  })

  describe('streaming', () => {
    const content = 'First paragraph.\n\nSecond **bo'

    it('closes the open syntax of the last block', () => {
      const wrapper = render({ content, streaming: true })

      expect(wrapper.findAll(BLOCK)[1].find('strong').text()).toBe('bo')
      expect(wrapper.text()).not.toContain('**')
    })

    it('does not break with thousands of lines that are not ready', () => {
      const lines = ['Intro', ...Array.from({ length: 20000 }, () => '---')]
      const wrapper = render({ content: lines.join('\n'), streaming: true })

      expect(wrapper.text()).toContain('Intro')
    })

    it('does not break with a huge run of blank lines before an indented line', () => {
      const wrapper = render({ content: `a${'\n'.repeat(300000)}  b`, streaming: true })

      expect(wrapper.text()).toContain('a')
    })

    it('does not close anything if it is not streaming', () => {
      const wrapper = render({ content, streaming: false })

      expect(wrapper.find('strong').exists()).toBe(false)
      expect(wrapper.text()).toContain('**bo')
    })

    it('does not touch the DOM of the closed blocks when a chunk arrives', async () => {
      const wrapper = render({ content: 'First **paragraph**.\n\nSecond', streaming: true })
      const block = wrapper.findAll(BLOCK)[0].element
      const child = block.firstChild
      const strong = block.querySelector('strong')

      await wrapper.setProps({ content: 'First **paragraph**.\n\nSecond block' })
      await wrapper.setProps({ content: 'First **paragraph**.\n\nSecond block\n\nThird' })

      const same = wrapper.findAll(BLOCK)[0].element
      expect(same).toBe(block)
      expect(same.firstChild).toBe(child)
      expect(same.querySelector('strong')).toBe(strong)
    })

    it('renders only the last block again with each chunk', async () => {
      const renderer = vi.fn((markdown: string) => `<p>${markdown}</p>`)
      const wrapper = render({ content: 'closed-a\n\nopen', streaming: true }, renderer)
      renderer.mockClear()

      await wrapper.setProps({ content: 'closed-a\n\nopen block' })

      expect(renderer.mock.calls.map(([markdown]) => markdown)).toEqual(['open block'])
    })
  })

  it('wraps the tables in a container', () => {
    const wrapper = render({ content: '| a | b |\n|---|---|\n| 1 | 2 |' })

    expect(wrapper.find('.x-ai-chat-markdown-table > table').exists()).toBe(true)
  })
})
