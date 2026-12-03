import type { ContainerLine } from './container'
import type { FenceLine } from './fence'
import { splitContainer } from './container'
import { closesFence, parseFence } from './fence'

// The regexes of the content of a line, without its container.
const PARTIAL_FENCE_REGEX = /^(?:`{1,2}|~{1,2})\s*$/
const LIST_MARKER_ONLY_REGEX = /^(?:[-*+]|\d{1,9}[.)]?)\s*$/
const EMPTY_HEADING_REGEX = /^#{1,6}\s*$/
const SETEXT_UNDERLINE_REGEX = /^(?:-+|=+)\s*$/
const PARTIAL_DELIMITER_ROW_REGEX = /^\|[\s:|-]*$/
const PUNCTUATION_REGEX = /[\p{P}\p{S}]/u
const WHITESPACE_REGEX = /\s/

interface Delimiter {
  text: string
  char: string
  length: number
  /** The index in the open delimiters of the previous one with the same character. */
  previous: number
}

/**
 * Closes the Markdown that is still open at the end of the stream, so the last block can be
 * rendered without showing the syntax that has not been closed yet: fences, inline code,
 * emphasis, strikethrough and tables. The syntax that can not be shown right yet (a partial
 * fence, a table header without its delimiter row, an empty list marker, a setext underline or
 * a final run of delimiters) is retained: it is removed from the result. Links and images that
 * are still open are not handled.
 *
 * It is idempotent, and it must only be applied to the last block of a message that is still
 * streaming.
 *
 * @param block - The last block of the Markdown.
 * @returns The Markdown that can be rendered.
 *
 * @internal
 */
export function autocloseMarkdown(block: string): string {
  const lines = block.split('\n')

  // Find the code fences, and the part of the block that follows the last closed fence.
  let fence: FenceLine | undefined
  let tailStart = 0
  for (const [index, line] of lines.entries()) {
    if (!fence) {
      fence = parseFence(line)
    } else if (closesFence(line, fence)) {
      fence = undefined
      tailStart = index + 1
    }
  }

  if (fence) {
    const last = lines[lines.length - 1]
    // A line that is a part of the closing fence, as it is still arriving.
    const isPartialClosing =
      lines.length > 1 &&
      !closesFence(last, fence) &&
      isPartialFence(last.slice(fence.prefix.length), fence)
    // The last line can also be only the start of the prefix of its container (`>` of `> > `).
    const isPartialPrefix = lines.length > 1 && fence.prefix.startsWith(last)
    const kept = isPartialClosing || isPartialPrefix ? lines.slice(0, -1) : [...lines]
    // A blank line before the closing fence would end the list item or the blockquote.
    while (kept.length > 1 && !kept[kept.length - 1].trim()) {
      kept.pop()
    }
    return `${kept.join('\n')}\n${fence.prefix}${fence.char.repeat(fence.length)}`
  }

  const head = lines.slice(0, tailStart)
  const tail = lines.slice(tailStart)
  // A blank line of a blockquote (`>`) is not an end of the block, but it can follow a line that
  // is not ready.
  while (tail.length && isBlankQuoteLine(tail[tail.length - 1])) {
    tail.pop()
  }
  return [...head, ...autocloseTail(tail)].join('\n')
}

/**
 * Checks if a line is only the markers of a blockquote.
 *
 * @param line - The line.
 * @returns `true` if it has a `>` and no content.
 */
function isBlankQuoteLine(line: string): boolean {
  const { prefix, rest } = splitContainer(line)
  return prefix.includes('>') && !rest.trim()
}

/**
 * Checks if a line is the start of the closing fence, as it is still arriving.
 *
 * @param line - The line, without the prefix of its container.
 * @param fence - The open fence.
 * @returns `true` if it has fewer characters than the fence.
 */
function isPartialFence(line: string, fence: FenceLine): boolean {
  const text = line.trim()
  return text.length > 0 && text.length < fence.length && [...text].every(c => c === fence.char)
}

/**
 * Closes the lines that are after the last code fence.
 *
 * @param lines - The lines, without any open fence.
 * @returns The lines to render.
 */
function autocloseTail(lines: string[]): string[] {
  let result = [...lines]
  for (;;) {
    // A loop, not a recursion: the content of an agent can have thousands of lines like these.
    while (result.length && isNotReady(result[result.length - 1])) {
      result.pop()
    }
    const last = result[result.length - 1]
    if (last === undefined) {
      return result
    }
    if (splitContainer(last).rest.startsWith('|')) {
      return autocloseTable(result)
    }

    const closed = autocloseInline(result)
    // Closing the inline syntax can leave a line that is not ready, like `- ` after removing `**`.
    if (!closed.length || !isNotReady(closed[closed.length - 1])) {
      return closed
    }
    result = closed
  }
}

/**
 * Checks if a line can not be rendered yet: a partial fence, an empty list marker, an empty
 * heading or a setext underline.
 *
 * @param line - The last line.
 * @returns `true` if it has to be retained.
 */
function isNotReady(line: string): boolean {
  const { hasListMarker, rest } = splitContainer(line)
  return (
    (hasListMarker && !rest.trim()) ||
    PARTIAL_FENCE_REGEX.test(rest) ||
    LIST_MARKER_ONLY_REGEX.test(rest) ||
    EMPTY_HEADING_REGEX.test(rest) ||
    SETEXT_UNDERLINE_REGEX.test(rest)
  )
}

/**
 * Handles the table that ends the lines.
 *
 * KNOWN LIMITATION: only the tables whose rows start with a pipe are detected. The GFM tables
 * without the leading pipe (`a | b` followed by `--- | ---`) are not: while they stream, they
 * are shown as text with pipes until the block is closed. It is only cosmetic, not a security
 * issue. It is pending a separate ticket.
 *
 * How to fix it: take the last line with at least one pipe that is not escaped and not inside an
 * inline code as a candidate header, retain it until the delimiter row arrives, and then complete
 * the rows as it is done here. Be careful that a normal paragraph with a `|` is not retained for
 * more than one line. The test documents of the containers matrix (`streaming.spec.ts`) can be
 * reused without the leading pipe.
 *
 * @param lines - The lines, the last one starts with a pipe.
 * @returns The lines to render.
 */
function autocloseTable(lines: string[]): string[] {
  const parts = lines.map(splitContainer)
  let start = lines.length - 1
  while (
    start > 0 &&
    parts[start - 1].rest.startsWith('|') &&
    // A table is in one list item, and a line that starts another one is not a row of it.
    !parts[start].hasListMarker
  ) {
    start--
  }
  const rows = parts.slice(start)
  if (rows.length === 1) {
    // A header row. Without its delimiter row it is not a table yet.
    return lines.slice(0, start)
  }
  if (rows.length === 2 && PARTIAL_DELIMITER_ROW_REGEX.test(rows[1].rest)) {
    const columns = splitTableCells(rows[0].rest).length
    const cells = splitTableCells(rows[1].rest).map(cell =>
      /^:?-+:?$/.test(cell) ? cell : cell.startsWith(':') ? ':---' : '---',
    )
    while (cells.length < columns) {
      cells.push('---')
    }
    return [...lines.slice(0, start + 1), `${rows[0].indent}| ${cells.join(' | ')} |`]
  }
  return autocloseInline(lines)
}

/**
 * Splits the cells of a row of a table.
 *
 * @param row - The row.
 * @returns The trimmed cells, without the empty one that follows the last pipe.
 */
function splitTableCells(row: string): string[] {
  const cells = row.trim().replace(/^\|/, '').split('|')
  if (cells.length > 1 && !cells[cells.length - 1].trim()) {
    cells.pop()
  }
  return cells.map(cell => cell.trim())
}

/**
 * Closes the inline code and the emphasis of the last paragraph of the lines.
 *
 * @param lines - The lines.
 * @returns The lines to render.
 */
function autocloseInline(lines: string[]): string[] {
  // The paragraph is the lines after the last blank one, or since the last list item started.
  // Only its lines are split, as this can run once per line of the block.
  const parts: ContainerLine[] = []
  let start = lines.length
  while (start > 0) {
    const part = splitContainer(lines[start - 1])
    if (!part.rest.trim() && !part.hasListMarker) {
      break
    }
    parts.push(part)
    start--
    if (part.hasListMarker) {
      break
    }
  }
  if (!parts.length) {
    return lines
  }
  parts.reverse()
  const closed = closeInline(parts.map(part => part.rest).join('\n')).split('\n')
  lines.length = start
  closed.forEach((rest, index) => lines.push(parts[index].prefix + rest))
  return lines
}

/**
 * Replaces the inline code (even the one that is not closed) with placeholders, so its content
 * is not processed. Returns also the text that closes the code that is still open.
 *
 * @param text - The text.
 * @returns The masked text and the text to close the code, with the length of the text to keep.
 */
function maskInlineCode(text: string): { masked: string; closing: string; keep: number } {
  // UTF-16 units, so the indexes are the ones of the original text.
  const chars = text.split('')
  let open: { length: number; start: number } | undefined
  let trailingRun = -1
  let index = 0
  while (index < chars.length) {
    if (!open && chars[index] === '\\') {
      index += 2
      continue
    }
    if (chars[index] !== '`') {
      if (open) {
        chars[index] = 'x'
      }
      index++
      continue
    }
    let end = index
    while (chars[end] === '`') {
      end++
    }
    const length = end - index
    if (!open) {
      open = { length, start: index }
      chars.fill('x', index, end)
    } else if (open.length === length) {
      chars.fill('x', index, end)
      open = undefined
    } else {
      // A run that is not the closing one is content, but a final one is maybe the start of it.
      if (end === chars.length) {
        trailingRun = index
      }
      chars.fill('x', index, end)
    }
    index = end
  }
  if (!open) {
    return { masked: chars.join(''), closing: '', keep: text.length }
  }
  const isEmpty = open.start + open.length === text.length
  let keep = text.length
  if (isEmpty) {
    keep = open.start
  } else if (trailingRun >= 0) {
    keep = trailingRun
  }
  return {
    masked: chars.join(''),
    closing: isEmpty ? '' : '`'.repeat(open.length),
    keep,
  }
}

/**
 * Closes the inline code and emphasis of a paragraph.
 *
 * @param paragraph - The text of the paragraph.
 * @returns The text with everything closed.
 */
function closeInline(paragraph: string): string {
  const code = maskInlineCode(paragraph)
  const source = paragraph.slice(0, code.keep)
  const { keep, open } = findOpenDelimiters(code.masked.slice(0, code.keep))
  const text = source.slice(0, keep)
  const closers = open
    .map(delimiter => delimiter.text)
    .reverse()
    .join('')
  if (!closers) {
    return text + code.closing
  }
  // A closing delimiter can not follow a space.
  return (code.closing ? text + code.closing : text.trimEnd()) + closers
}

/**
 * Gets the character (a whole code point, as the parser does) that is before an index.
 *
 * @param text - The text.
 * @param index - The index.
 * @returns The character, or a space at the start of the text.
 */
function charBefore(text: string, index: number): string {
  if (index <= 0) {
    return ' '
  }
  const low = text.charCodeAt(index - 1)
  const isPair = low >= 56320 && low <= 57343 && index >= 2
  return isPair ? text.slice(index - 2, index) : text[index - 1]
}

/**
 * Gets the character (a whole code point) that is at an index.
 *
 * @param text - The text.
 * @param index - The index.
 * @returns The character, or a space at the end of the text.
 */
function charAt(text: string, index: number): string {
  const codePoint = text.codePointAt(index)
  return codePoint === undefined ? ' ' : String.fromCodePoint(codePoint)
}

/**
 * Finds the emphasis and strikethrough delimiters that are not closed, following the flanking
 * rules of CommonMark so the literal asterisks and underscores are not closed.
 *
 * @param text - The text, without the content of the inline code.
 * @returns The length of the text to keep (without a final run of delimiters that does not close
 * anything) and the delimiters that are open.
 */
function findOpenDelimiters(text: string): { keep: number; open: Delimiter[] } {
  const open: Delimiter[] = []
  // The index of the last open delimiter of each character, to find the one that a closer closes.
  const last: Record<string, number> = { '*': -1, _: -1, '~': -1 }
  let keep = text.length
  let index = 0
  while (index < text.length) {
    const char = text[index]
    if (char === '\\') {
      index += 2
      continue
    }
    if (char !== '*' && char !== '_' && char !== '~') {
      index++
      continue
    }
    let end = index
    while (text[end] === char) {
      end++
    }
    const runLength = end - index
    if (char === '~' && runLength !== 2) {
      if (end === text.length && runLength === 1) {
        keep = index
      }
      index = end
      continue
    }
    const before = charBefore(text, index)
    const after = charAt(text, end)
    const afterIsSpace = WHITESPACE_REGEX.test(after)
    const beforeIsSpace = WHITESPACE_REGEX.test(before)
    const afterIsPunctuation = PUNCTUATION_REGEX.test(after)
    const beforeIsPunctuation = PUNCTUATION_REGEX.test(before)
    const leftFlanking =
      !afterIsSpace && (!afterIsPunctuation || beforeIsSpace || beforeIsPunctuation)
    const rightFlanking =
      !beforeIsSpace && (!beforeIsPunctuation || afterIsSpace || afterIsPunctuation)
    const canOpen =
      char === '_' ? leftFlanking && (!rightFlanking || beforeIsPunctuation) : leftFlanking
    const canClose =
      char === '_' ? rightFlanking && (!leftFlanking || afterIsPunctuation) : rightFlanking

    const matching = last[char]
    const closes = canClose && matching >= 0 && open[matching].length === runLength
    if (closes) {
      // The delimiters that were opened after the matching one are discarded.
      for (const key of Object.keys(last)) {
        while (last[key] >= matching) {
          last[key] = open[last[key]].previous
        }
      }
      open.length = matching
    } else if (end === text.length) {
      // A final run that closes nothing: it can not be rendered yet.
      keep = index
    } else if (canOpen) {
      open.push({ text: text.slice(index, end), char, length: runLength, previous: last[char] })
      last[char] = open.length - 1
    }
    index = end
  }
  return { keep, open }
}
