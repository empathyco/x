import type { FenceLine } from './fence'
import { closesFence, parseFence } from './fence'

const REFERENCE_DEFINITION_REGEX = /^ {0,3}\[[^\]]+\]:/m
const LIST_MARKER_REGEX = /^\s{0,3}(?:[-*+]|\d{1,9}[.)]?)(?:\s|$)/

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
  if (REFERENCE_DEFINITION_REGEX.test(text)) {
    return [text.trim()]
  }

  const blocks: string[] = []
  let current: string[] = []
  let pendingBlankLines: string[] = []
  let fence: FenceLine | undefined

  for (const line of text.split('\n')) {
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
        current.push(...pendingBlankLines)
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
