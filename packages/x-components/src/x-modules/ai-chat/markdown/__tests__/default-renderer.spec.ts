import { describe, expect, it } from 'vitest'
import { defaultAiChatMarkdownRenderer } from '../default-renderer'
import { assertSafeMarkdownHtml, hostileMarkdown } from './hostile-fixture'

function toDom(html: string): HTMLElement {
  const element = document.createElement('div')
  element.innerHTML = html
  return element
}

describe('defaultAiChatMarkdownRenderer', () => {
  it.each(hostileMarkdown.map(markdown => [markdown]))('is safe with %j', markdown => {
    for (const allowImages of [false, true]) {
      assertSafeMarkdownHtml(defaultAiChatMarkdownRenderer(markdown, { allowImages }))
    }
    assertSafeMarkdownHtml(defaultAiChatMarkdownRenderer(markdown, { allowLinks: false }))
  })

  it('escapes the raw HTML', () => {
    const html = defaultAiChatMarkdownRenderer('<b>bold</b> <script>alert(1)</script>')

    expect(html).toContain('&lt;b&gt;bold&lt;/b&gt;')
    expect(toDom(html).querySelector('b, script')).toBeNull()
  })

  it.each([
    ['[a](https://example.com/page-a)', 'https://example.com/page-a'],
    ['[a](mailto:user@example.com)', 'mailto:user@example.com'],
    ['[a](/page-a)', '/page-a'],
    ['[a](./page-a)', './page-a'],
    ['[a](../page-a)', '../page-a'],
    ['[a](#section-a)', '#section-a'],
    ['[a](?q=query-1)', '?q=query-1'],
    ['[a](page-a)', 'page-a'],
    ['[a](products/item-1)', 'products/item-1'],
  ])('renders the link %s', (markdown, href) => {
    expect(
      toDom(defaultAiChatMarkdownRenderer(markdown)).querySelector('a')?.getAttribute('href'),
    ).toBe(href)
  })

  it.each([
    '[a](//evil.example)',
    '[a](ftp://example.com/file)',
    '[a](tel:123456)',
    '[a](file:///etc/passwd)',
    '[a](data:text/plain,a)',
    '[a](javascript:alert(1))',
  ])('does not render the link %s', markdown => {
    const html = defaultAiChatMarkdownRenderer(markdown)

    expect(toDom(html).querySelector('a')).toBeNull()
    // The Markdown is kept as plain text.
    expect(toDom(html).textContent?.trim()).toBe(markdown)
  })

  it('opens the links in a new tab', () => {
    const link = toDom(
      defaultAiChatMarkdownRenderer('[a](https://example.com/page-a)'),
    ).querySelector('a')

    expect(link?.getAttribute('target')).toBe('_blank')
    expect(link?.getAttribute('rel')).toBe('noopener noreferrer')
  })

  it('renders only the text of the links with allowLinks: false', () => {
    const html = defaultAiChatMarkdownRenderer('See [the page](https://example.com/page-a) now', {
      allowLinks: false,
    })

    expect(html).toBe('<p>See the page now</p>\n')
  })

  it('does not link a bare URL', () => {
    expect(
      toDom(defaultAiChatMarkdownRenderer('Go to https://example.com/page-a')).querySelector('a'),
    ).toBe(null)
  })

  it('renders the alt text of the images by default', () => {
    const html = defaultAiChatMarkdownRenderer('![A <b>photo</b>](https://example.com/a.png)')

    expect(html).toBe('<p>A &lt;b&gt;photo&lt;/b&gt;</p>\n')
  })

  it('renders http and https images with allowImages: true', () => {
    const dom = toDom(
      defaultAiChatMarkdownRenderer('![alt-a](https://example.com/a.png)', { allowImages: true }),
    )

    expect(dom.querySelector('img')?.getAttribute('src')).toBe('https://example.com/a.png')
    expect(dom.querySelector('img')?.getAttribute('alt')).toBe('alt-a')
    expect(dom.querySelector('img')?.getAttribute('referrerpolicy')).toBe('no-referrer')
    expect(dom.querySelector('img')?.getAttribute('loading')).toBe('lazy')
  })

  it.each(['data:image/png;base64,AAAA', '/a.png', 'mailto:a@example.com'])(
    'does not render the image %s with allowImages: true',
    src => {
      const html = defaultAiChatMarkdownRenderer(`![alt-a](${src})`, { allowImages: true })

      expect(toDom(html).querySelector('img')).toBeNull()
    },
  )

  it('renders tables, code with language and lists', () => {
    const dom = toDom(
      defaultAiChatMarkdownRenderer(
        '| a | b |\n|---|---|\n| 1 | 2 |\n\n```ts\nconst a = 1\n```\n\n- item-1\n- item-2',
      ),
    )

    expect(dom.querySelectorAll('table td')).toHaveLength(2)
    expect(dom.querySelector('pre > code.language-ts')?.textContent).toBe('const a = 1\n')
    expect(dom.querySelectorAll('ul > li')).toHaveLength(2)
  })

  describe('tables', () => {
    const TABLE = '| a | b |\n|---|---|\n| 1 | 2 |'

    it('wraps each table in the scroll container', () => {
      const dom = toDom(defaultAiChatMarkdownRenderer(`${TABLE}\n\ntext\n\n${TABLE}`))
      const wrappers = dom.querySelectorAll('div.x-ai-chat-markdown-table')

      expect(wrappers).toHaveLength(2)
      wrappers.forEach(wrapper => {
        expect(wrapper.children).toHaveLength(1)
        expect(wrapper.firstElementChild?.tagName).toBe('TABLE')
      })
      expect(dom.querySelectorAll('div')).toHaveLength(2)
    })

    it('wraps a table inside a list item and a blockquote', () => {
      const dom = toDom(
        defaultAiChatMarkdownRenderer(
          `- item\n\n  ${TABLE.replaceAll('\n', '\n  ')}\n\n> ${TABLE.replaceAll('\n', '\n> ')}`,
        ),
      )

      expect(dom.querySelectorAll('li div.x-ai-chat-markdown-table > table')).toHaveLength(1)
      expect(dom.querySelectorAll('blockquote div.x-ai-chat-markdown-table > table')).toHaveLength(
        1,
      )
    })

    it('does not render a div for a table that is not one', () => {
      expect(defaultAiChatMarkdownRenderer('| a | b |')).not.toContain('<div')
      expect(defaultAiChatMarkdownRenderer('| a | b |\n|---|')).not.toContain('<div')
    })

    it('does not render tables nor wrappers with renderMode: inline', () => {
      const html = defaultAiChatMarkdownRenderer(TABLE, { renderMode: 'inline' })

      expect(html).not.toContain('<table')
      expect(html).not.toContain('<div')
    })

    it('escapes the raw HTML of the cells and keeps the wrapper as the only div', () => {
      const html = defaultAiChatMarkdownRenderer(
        '| <div class="x-ai-chat-markdown-table"> | <script>alert(1)</script> |\n|---|---|\n| [a](javascript:alert(1)) | ![i](https://example.com/a.png) |',
        { allowImages: false },
      )
      const dom = toDom(html)

      assertSafeMarkdownHtml(html)
      expect(dom.querySelectorAll('div')).toHaveLength(1)
      expect(dom.querySelector('script, img, a')).toBeNull()
    })

    it('is safe with the hostile fixtures inside the cells', () => {
      for (const markdown of hostileMarkdown) {
        const cell = markdown.replaceAll('\n', ' ').replaceAll('|', '\\|')
        const html = defaultAiChatMarkdownRenderer(`| h |\n|---|\n| ${cell} |`, {
          allowImages: true,
        })
        assertSafeMarkdownHtml(html)
        expect(toDom(html).querySelectorAll('div').length).toBeLessThanOrEqual(1)
      }
    })
  })

  it('encodes a backslash after a slash, so it is not a URL of another host', () => {
    const link = toDom(defaultAiChatMarkdownRenderer('[a](/\\evil.example)')).querySelector('a')

    expect(link?.getAttribute('href')).toBe('/%5Cevil.example')
  })

  it('renders only the inline content with renderMode: inline', () => {
    expect(defaultAiChatMarkdownRenderer('a **b**', { renderMode: 'inline' })).toBe(
      'a <strong>b</strong>',
    )
  })

  it('is a function that returns a string synchronously', () => {
    expect(typeof defaultAiChatMarkdownRenderer('a')).toBe('string')
  })
})
