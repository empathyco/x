import type { Ref } from 'vue'
import type { AiChatMarkdownRenderer } from './types'
import { shallowRef, watch } from 'vue'
import { warnAiChat } from '../log'
import { autocloseMarkdown } from './autoclose'
import { splitMarkdownBlocks } from './split-blocks'

/**
 * A block of Markdown ready to render.
 *
 * @internal
 */
export interface MarkdownBlockView {
  /** The source of the block that is rendered (with its open syntax closed, if it is the last). */
  source: string
  /** The HTML of the renderer. It is empty while the first render of an async renderer runs. */
  html: string
  /** `true` if the renderer failed, so the block has to be shown as plain `text`. */
  failed: boolean
  /** The text to show if the renderer failed. */
  text: string
}

/**
 * Parameters of {@link useMarkdownBlocks}. They are getters, so they can be reactive.
 *
 * @internal
 */
export interface UseMarkdownBlocksParams {
  /** The renderer to use. */
  renderer: AiChatMarkdownRenderer
  /** The Markdown of the message. */
  content: () => string
  /** If the content is still being streamed, so the last block has to be closed. */
  streaming: () => boolean
  /** If the links are rendered. */
  allowLinks: () => boolean
  /** If the images are rendered. */
  allowImages: () => boolean
}

/**
 * Checks if a value is a promise, or looks like one.
 *
 * @param value - The value.
 * @returns `true` if it has a `then` function.
 */
function isThenable(value: unknown): value is PromiseLike<unknown> {
  return typeof (value as PromiseLike<unknown> | null | undefined)?.then === 'function'
}

/**
 * Splits the Markdown in blocks and renders them with the renderer. The HTML of the closed blocks
 * is cached, so only the last block is rendered again when a chunk arrives. A render that
 * finishes after a newer one of the same block is discarded, and a renderer that fails only
 * affects its block, that is shown as plain text.
 *
 * @param params - The {@link UseMarkdownBlocksParams}.
 * @returns The blocks to render.
 *
 * @internal
 */
export function useMarkdownBlocks(params: UseMarkdownBlocksParams): Ref<MarkdownBlockView[]> {
  const blocks = shallowRef<MarkdownBlockView[]>([])
  const cache = new Map<string, string>()
  // The token of the last render started for each block, to discard the older ones that finish
  // later. It comes from a counter that never goes back, so a removed block can not match it.
  let tokens: number[] = []
  let renderCount = 0
  let cacheOptions = ''

  function fail(source: string, error: unknown): MarkdownBlockView {
    warnAiChat('The Markdown renderer failed. Rendering the block as plain text.', error)
    return { source, html: '', failed: true, text: source }
  }

  function setBlock(index: number, block: MarkdownBlockView): void {
    const next = [...blocks.value]
    next[index] = block
    blocks.value = next
  }

  function renderBlock(
    index: number,
    source: string,
    previous: MarkdownBlockView | undefined,
    isClosed: boolean,
  ): MarkdownBlockView {
    const key = `${cacheOptions}\n${source}`
    const cached = isClosed ? cache.get(key) : undefined
    if (cached !== undefined) {
      // Discard the render of another source that could be pending for this block.
      tokens[index] = ++renderCount
      return { source, html: cached, failed: false, text: source }
    }

    const token = ++renderCount
    tokens[index] = token
    let result: unknown
    try {
      result = params.renderer(source, {
        allowLinks: params.allowLinks(),
        allowImages: params.allowImages(),
        renderMode: 'block',
      })
    } catch (error) {
      return fail(source, error)
    }

    if (typeof result === 'string') {
      if (isClosed) {
        cache.set(key, result)
      }
      return { source, html: result, failed: false, text: source }
    }

    if (isThenable(result)) {
      Promise.resolve(result).then(
        html => {
          if (tokens[index] !== token) {
            return
          }
          if (typeof html !== 'string') {
            setBlock(index, fail(source, html))
            return
          }
          if (isClosed) {
            cache.set(key, html)
          }
          setBlock(index, { source, html, failed: false, text: source })
        },
        error => {
          if (tokens[index] === token) {
            setBlock(index, fail(source, error))
          }
        },
      )
      // Keep the HTML that was already rendered for this block until the new one arrives.
      return {
        source,
        html: previous?.failed ? '' : (previous?.html ?? ''),
        failed: false,
        text: source,
      }
    }

    return fail(source, result)
  }

  /** Splits the content in blocks. If that fails, the content is a single block. */
  function split(content: string): string[] {
    try {
      return splitMarkdownBlocks(content)
    } catch (error) {
      warnAiChat('The Markdown could not be split in blocks. Rendering it as a single one.', error)
      return content.trim() ? [content] : []
    }
  }

  /** Closes the open syntax of a block. If that fails, the block is rendered as it is. */
  function close(raw: string): string {
    try {
      return autocloseMarkdown(raw)
    } catch (error) {
      warnAiChat(
        'The open Markdown of the block could not be closed. Rendering it as it is.',
        error,
      )
      return raw
    }
  }

  function update(): void {
    const options = `${params.allowLinks()}|${params.allowImages()}`
    const optionsChanged = options !== cacheOptions
    if (optionsChanged) {
      cache.clear()
      cacheOptions = options
    }

    const sources = split(params.content())
    const last = sources.length - 1
    const previous = blocks.value
    const next = sources.map((raw, index) => {
      const isClosed = index < last
      const source = !isClosed && params.streaming() ? close(raw) : raw
      const current = previous[index]
      if (!optionsChanged && current?.source === source) {
        return current
      }
      // The HTML of the previous options must not stay while the new one is pending.
      return renderBlock(index, source, optionsChanged ? undefined : current, isClosed)
    })
    // The renders of the blocks that no longer exist, or that changed, are discarded.
    tokens = tokens.slice(0, sources.length)
    blocks.value = next
  }

  watch([params.content, params.streaming, params.allowLinks, params.allowImages], update, {
    immediate: true,
  })
  return blocks
}
