// A list marker (bullet or number) followed by a space.
const LIST_MARKER_REGEX = /(?:[-*+]|\d{1,9}[.)])[ \t]/y

/**
 * Measures what goes before the content of a line inside blockquotes and list items: the `>`
 * markers, the list markers and the spaces, in any order and nesting.
 *
 * @param line - The line.
 * @returns The length of the prefix.
 */
function getPrefixLength(line: string): number {
  let index = 0
  for (;;) {
    while (line[index] === ' ' || line[index] === '\t') {
      index++
    }
    if (line[index] === '>') {
      index++
      continue
    }
    LIST_MARKER_REGEX.lastIndex = index
    if (!LIST_MARKER_REGEX.test(line)) {
      return index
    }
    index = LIST_MARKER_REGEX.lastIndex
  }
}

/**
 * A line split in the container that wraps it (blockquotes and list items) and its content.
 *
 * @internal
 */
export interface ContainerLine {
  /** What goes before the content: `> `, `- `, `1. `, the spaces... */
  prefix: string
  /** The prefix of the lines that continue the item: with spaces instead of the list markers. */
  indent: string
  /** If the prefix has a list marker, so the line starts a list item. */
  hasListMarker: boolean
  /** The content of the line. */
  rest: string
}

/**
 * Splits a line in its container and its content, so the rules of the Markdown that do not depend
 * on the container (a table, a heading, a fence...) can be applied to the content.
 *
 * @param line - The line.
 * @returns The {@link ContainerLine}.
 *
 * @internal
 */
export function splitContainer(line: string): ContainerLine {
  const prefix = line.slice(0, getPrefixLength(line))
  const marker = /[-*+]|\d{1,9}[.)]/g
  return {
    prefix,
    indent: prefix.replace(marker, text => ' '.repeat(text.length)),
    hasListMarker: marker.test(prefix),
    rest: line.slice(prefix.length),
  }
}
