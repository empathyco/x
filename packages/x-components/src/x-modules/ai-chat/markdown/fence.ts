import { splitContainer } from './container'

/**
 * A line that opens or closes a fenced code block.
 *
 * @internal
 */
export interface FenceLine {
  /** The character of the fence: a backtick or a tilde. */
  char: string
  /** The number of characters of the fence. */
  length: number
  /** What follows the fence: the info string of an opening fence. */
  rest: string
  /**
   * What goes before the fence in a line that closes it, so the fence is closed inside the same
   * list item or blockquote: the spaces and the `>` of the container, and spaces instead of the
   * list marker.
   */
  prefix: string
}

/**
 * Parses a line as a fence of a code block (three or more backticks or tildes).
 *
 * @param line - The line.
 * @returns The fence, or `undefined` if the line is not one.
 *
 * @internal
 */
export function parseFence(line: string): FenceLine | undefined {
  const { indent, rest: text } = splitContainer(line)
  const char = text[0]
  if (char !== '`' && char !== '~') {
    return undefined
  }
  let end = 0
  while (text[end] === char) {
    end++
  }
  const rest = text.slice(end)
  if (end < 3 || (char === '`' && rest.includes('`'))) {
    return undefined
  }
  return { char, length: end, rest, prefix: indent }
}

/**
 * Checks if a line closes the open fence: same character, at least the same length, and nothing
 * else.
 *
 * @param line - The line.
 * @param fence - The open fence.
 * @returns `true` if the line closes it.
 *
 * @internal
 */
export function closesFence(line: string, fence: FenceLine): boolean {
  const closing = parseFence(line)
  return (
    closing !== undefined &&
    closing.char === fence.char &&
    closing.length >= fence.length &&
    !closing.rest.trim()
  )
}
