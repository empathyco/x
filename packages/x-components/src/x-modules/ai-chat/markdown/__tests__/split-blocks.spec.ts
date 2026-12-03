import { describe, expect, it } from 'vitest'
import { splitMarkdownBlocks } from '../split-blocks'

describe('splitMarkdownBlocks', () => {
  it('splits by blank lines', () => {
    expect(splitMarkdownBlocks('Paragraph a\n\nParagraph b\n\n\n# Title')).toEqual([
      'Paragraph a',
      'Paragraph b',
      '# Title',
    ])
  })

  it('does not split inside a closed fence with blank lines', () => {
    const fence = '```ts\nconst a = 1\n\nconst b = 2\n```'

    expect(splitMarkdownBlocks(`Intro\n\n${fence}\n\nOutro`)).toEqual(['Intro', fence, 'Outro'])
  })

  it('does not split inside an open fence', () => {
    expect(splitMarkdownBlocks('Intro\n\n~~~\ncode\n\nmore code')).toEqual([
      'Intro',
      '~~~\ncode\n\nmore code',
    ])
  })

  it('respects the length of the fence', () => {
    const block = '````\n```\n\ninner\n```\n````'

    expect(splitMarkdownBlocks(block)).toEqual([block])
  })

  it('keeps together a loose list and the indented continuations', () => {
    expect(splitMarkdownBlocks('- item-1\n\n- item-2\n\n1. item-3\n\n2. item-4')).toEqual([
      '- item-1\n\n- item-2\n\n1. item-3\n\n2. item-4',
    ])
    expect(splitMarkdownBlocks('- item-1\n\n  more of item-1\n\nOutro')).toEqual([
      '- item-1\n\n  more of item-1',
      'Outro',
    ])
  })

  it('keeps a number and an ordered marker that is arriving with the previous block', () => {
    expect(splitMarkdownBlocks('Steps:\n\n1')).toEqual(['Steps:\n\n1'])
    expect(splitMarkdownBlocks('Steps:\n\n1.')).toEqual(['Steps:\n\n1.'])
    expect(splitMarkdownBlocks('Text\n\n x')).toEqual(['Text\n\n x'])
  })

  it('returns a single block if there is a reference definition', () => {
    const text = 'See [page-a][ref].\n\n[ref]: https://example.com/page-a'

    expect(splitMarkdownBlocks(text)).toEqual([text])
  })

  it('returns a single block if the reference definition is in a blockquote or a list', () => {
    for (const definition of ['> [ref]: https://example.com/a', '- [ref]: https://example.com/a']) {
      const text = `${definition}\n\nSee [x][ref]`

      expect(splitMarkdownBlocks(text)).toEqual([text])
    }
  })

  it('keeps the indentation of the first line if there is a reference definition', () => {
    const text = '    code\n\n[ref]: https://example.com/a'

    expect(splitMarkdownBlocks(`\n${text}\n\n`)).toEqual([text])
  })

  it('returns a single block if the label of the reference has several lines', () => {
    const text = '[foo\nbar]: https://example.com/a\n\nSee [x][foo bar]'

    expect(splitMarkdownBlocks(text)).toEqual([text])
  })

  it('does not overflow the stack with a huge run of blank lines before an indented line', () => {
    const text = `a${'\n'.repeat(300000)}  b`

    expect(splitMarkdownBlocks(text)).toHaveLength(1)
  })

  it('is fast with thousands of unclosed brackets', () => {
    const start = performance.now()
    const blocks = splitMarkdownBlocks('[x\n'.repeat(20000))

    expect(blocks).toHaveLength(1)
    expect(performance.now() - start).toBeLessThan(1000)
  })

  it('does not create blocks for empty or blank texts', () => {
    expect(splitMarkdownBlocks('')).toEqual([])
    expect(splitMarkdownBlocks('  \n\n \n')).toEqual([])
  })

  it('removes the blank lines of the ends', () => {
    expect(splitMarkdownBlocks('\n\nText\n\n')).toEqual(['Text'])
  })
})
