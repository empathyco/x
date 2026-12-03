/**
 * The containers of Markdown that wrap the lines of a block: how the first line and the next ones
 * of the content are written inside them. The lines that the autoclose adds or completes (the
 * closing of a fence, the delimiter row of a table) go with the prefix of the next lines.
 */
export interface MarkdownContainer {
  name: string
  /** Lines that go before the content, outside of the container. */
  preamble: string[]
  first: string
  next: string
}

export const containers: MarkdownContainer[] = [
  { name: 'none', preamble: [], first: '', next: '' },
  { name: 'quote', preamble: [], first: '> ', next: '> ' },
  { name: 'nested quote', preamble: [], first: '> > ', next: '> > ' },
  { name: 'bullet list', preamble: [], first: '- ', next: '  ' },
  { name: 'ordered list', preamble: [], first: '1. ', next: '   ' },
  { name: 'nested list', preamble: ['- parent'], first: '  - ', next: '    ' },
  { name: 'quote in list', preamble: [], first: '- > ', next: '  > ' },
  { name: 'list in quote', preamble: [], first: '> - ', next: '>   ' },
]

/**
 * Writes the lines of a content inside a container.
 *
 * @param container - The container.
 * @param lines - The lines of the content.
 * @returns The Markdown, with the preamble.
 */
export function inContainer(container: MarkdownContainer, lines: string[]): string {
  return [
    ...container.preamble,
    ...lines.map((line, index) => (index === 0 ? container.first : container.next) + line),
  ].join('\n')
}
