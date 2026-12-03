import type { FenceLine } from './fence'
import { splitContainer } from './container'
import { closesFence, parseFence } from './fence'

// Like CommonMark, the label of a reference has at most 999 characters.
const MAX_LABEL_LENGTH = 999
const LIST_MARKER_REGEX = /^\s{0,3}(?:[-*+]|\d{1,9}[.)]?)(?:\s|$)/

/**
 * Checks if a line starts a reference definition (`[label]: url`). The label can have several
 * lines, but no blank one and no more than 999 characters, so the cost of each line is bounded.
 *
 * @param lines - The lines of the text.
 * @returns `true` if there is a reference definition.
 */
function hasReferenceDefinition(lines: string[]): boolean {
  for (const [index, line] of lines.entries()) {
    const { rest } = splitContainer(line)
    if (!rest.startsWith('[')) {
      continue
    }
    // The length of the label so far, and the text where its closing bracket is searched.
    let length = 0
    let text = rest.slice(1)
    for (let next = index; ; ) {
      const closing = text.indexOf(']')
      if (closing >= 0) {
        if (
          length + closing >= 1 &&
          length + closing <= MAX_LABEL_LENGTH &&
          text[closing + 1] === ':'
        ) {
          return true
        }
        break
      }
      length += text.length + 1
      next++
      if (length > MAX_LABEL_LENGTH || next >= lines.length || !lines[next].trim()) {
        break
      }
      text = lines[next]
    }
  }
  return false
}

/**
 * Removes the blank lines of the ends, keeping the indentation of the first line.
 *
 * @param lines - The lines.
 * @returns The lines without the blank ones of the ends.
 */
function trimBlankLines(lines: string[]): string[] {
  let start = 0
  let end = lines.length
  while (start < end && !lines[start].trim()) {
    start++
  }
  while (end > start && !lines[end - 1].trim()) {
    end--
  }
  return lines.slice(start, end)
}

/**
 * Splits the Markdown of a message into blocks, so the closed ones can be rendered once and
 * only the last one has to be rendered again with each new chunk of the stream.
 *
 * It only cuts in the blank lines that are outside of the code fences. A block is joined with
 * the previous one if its first line is indented or is a list marker, so the loose lists and the
 * continuations of a list item stay together. If the text has a reference definition
 * (`[ref]: url`), it could be used from any other block, so no split is done.
 *
 * @param text - The Markdown to split.
 * @returns The blocks, without the blank lines of their ends. The empty text has no blocks.
 *
 * @internal
 */
export function splitMarkdownBlocks(text: string): string[] {
  if (!text.trim()) {
    return []
  }
  const allLines = text.split('\n')
  // The reference could be in a blockquote or a list, so the container of each line is ignored.
  if (hasReferenceDefinition(allLines)) {
    return [trimBlankLines(allLines).join('\n')]
  }

  const blocks: string[] = []
  let current: string[] = []
  let pendingBlankLines: string[] = []
  let fence: FenceLine | undefined

  for (const line of allLines) {
    if (fence) {
      current.push(line)
      if (closesFence(line, fence)) {
        fence = undefined
      }
      continue
    }

    if (!line.trim()) {
      if (current.length) {
        pendingBlankLines.push(line)
      }
      continue
    }

    if (pendingBlankLines.length) {
      if (/^\s+/.test(line) || LIST_MARKER_REGEX.test(line)) {
        // A loop, as a spread of a huge run of blank lines would overflow the stack.
        for (const blank of pendingBlankLines) {
          current.push(blank)
        }
      } else {
        blocks.push(current.join('\n'))
        current = []
      }
      pendingBlankLines = []
    }

    current.push(line)
    fence = parseFence(line)
  }

  if (current.length) {
    blocks.push(current.join('\n'))
  }
  return blocks
}
