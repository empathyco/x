import { describe, expect, it } from 'vitest'
import { autocloseMarkdown } from '../autoclose'
import { defaultAiChatMarkdownRenderer } from '../default-renderer'
import { splitMarkdownBlocks } from '../split-blocks'
import { containers, inContainer } from './containers'
import { assertSafeMarkdownHtml, hostileMarkdown } from './hostile-fixture'

/** Renders a prefix of a stream like the component does. */
function renderPrefix(prefix: string): string[] {
  const blocks = splitMarkdownBlocks(prefix)
  return blocks.map((block, index) =>
    defaultAiChatMarkdownRenderer(index === blocks.length - 1 ? autocloseMarkdown(block) : block),
  )
}

function prefixes(text: string): string[] {
  return Array.from({ length: text.length }, (_, index) => text.slice(0, index + 1))
}

const documents = {
  bold: 'A text with **bold words** and more text.',
  fence: 'Intro text.\n\n```ts\nconst a = 1\n\nconst b = 2\n```\n\nOutro text.',
  table: 'Intro text.\n\n| a | b | c |\n|---|---|---|\n| 1 | 2 | 3 |\n| 4 | 5 | 6 |',
  list: '- item-1\n- item-2\n- item-3',
  paragraphAndList: 'A paragraph of text.\n- item-1\n- item-2',
  orderedList: 'Steps:\n\n1. item-1\n2. item-2\n\nOutro text.',
  listWithFence:
    '1. Instala:\n   ```bash\n   npm i query-1\n   ```\n\n2. Listo.\n\n' +
    '- ```js\n  const a = 1\n  ```',
  quotedFence: '> ```js\n> const a = 1\n> ```\n\nOutro text.',
  boldItems: 'Opciones:\n- **A**: first\n- **B**: second\n\nOtras:\n1. **C**: third',
  underscoreEmoji: 'Hola 😀_c_ fin',
  emoji: '😀 Start `😀😀` and **😀 bold** and *it* 😀\n\n`😀` **end**',
}

/** Checks that none of the prefixes of a document shows the syntax that is still open. */
function expectNoOpenSyntax(doc: string): void {
  const finalHtml = renderPrefix(doc).join('')
  for (const prefix of prefixes(doc)) {
    const html = renderPrefix(prefix).join('')
    const text = new DOMParser().parseFromString(html, 'text/html').body.textContent ?? ''

    expect(text).not.toContain('**')
    expect(html).not.toMatch(/<p>\s*[`|]/)
    expect(html).not.toContain('<td>|')
    if (!/<li>\s*<\/li>/.test(finalHtml)) {
      expect(html).not.toMatch(/<li>\s*<\/li>/)
    }
    // The code that is still open is rendered in its own box, and never in an extra one.
    expect(html.split('<pre>').length).toBeLessThanOrEqual(finalHtml.split('<pre>').length)
    expect(text).not.toMatch(/(^|\n)\s*\|/)
    for (const heading of ['h1', 'h2', 'h3']) {
      if (!finalHtml.includes(`<${heading}>`)) {
        expect(html).not.toContain(`<${heading}>`)
      }
    }
  }
}

/** The documents that are written inside every container. */
const containerDocuments = {
  list: ['Intro text:', '- **A**: first', '- **B**: second', '1. **C**: third'],
  table: ['| a | b |', '|---|---|', '| 1 | 2 |', '| 3 | 4 |'],
  fence: ['```js', 'const a = 1', '```'],
  bold: ['Text **bold** and `code` and *it*'],
  setext: ['Intro text', '- item-1', '- item-2'],
}

describe('streaming Markdown', () => {
  it.each(Object.entries(documents))('does not show open syntax in the prefixes of %s', (_, doc) =>
    expectNoOpenSyntax(doc),
  )

  // KNOWN LIMITATION, see `autocloseTable`: pending a separate ticket.
  it.todo('does not show the pipes of the prefixes of a table without leading pipes')

  describe.each(containers)('inside a $name', container => {
    it.each(Object.entries(containerDocuments))(
      'does not show open syntax in the prefixes of a %s',
      (_, lines) => expectNoOpenSyntax(inContainer(container, lines)),
    )
  })

  it('does not show a literal backtick of a fence that is opening', () => {
    for (const prefix of prefixes(documents.fence)) {
      const text =
        new DOMParser().parseFromString(renderPrefix(prefix).join(''), 'text/html').body
          .textContent ?? ''

      expect(text).not.toMatch(/(^|\n)`{1,3}/)
    }
  })

  it.each(Object.entries(documents))('does not change the closed blocks of %s', (_, doc) => {
    let previous: string[] = []
    for (const prefix of prefixes(doc)) {
      const html = renderPrefix(prefix)
      // Every block but the last one of the previous prefix was closed.
      previous.slice(0, -1).forEach((closedHtml, index) => {
        expect(html[index]).toBe(closedHtml)
      })
      previous = html
    }
  })

  it('does not lose the text of the emoji document', () => {
    for (const prefix of prefixes(documents.emoji)) {
      const text = new DOMParser()
        .parseFromString(renderPrefix(prefix).join(''), 'text/html')
        .body.textContent?.replace(/[*`]/g, '')
      const expected = prefix.replace(/[*`]/g, '').trimEnd()

      expect(text?.replace(/\s+/g, ' ').trim()).toBe(expected.replace(/\s+/g, ' ').trim())
    }
  })

  it.each(hostileMarkdown.map(markdown => [markdown]))(
    'keeps every prefix of %j safe',
    markdown => {
      for (const prefix of prefixes(markdown)) {
        renderPrefix(prefix).forEach(html => assertSafeMarkdownHtml(html))
      }
    },
  )
})
