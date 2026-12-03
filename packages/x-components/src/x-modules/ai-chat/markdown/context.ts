import type { InjectionKey } from 'vue'
import type { AiChatMarkdownRenderer } from './types'
import { inject } from 'vue'
import { warnAiChat } from '../log'
import { defaultAiChatMarkdownRenderer } from './default-renderer'

/**
 * Key to provide a custom {@link AiChatMarkdownRenderer} to the `AiChatMarkdown` component, with
 * `app.provide` or `provide` in an ancestor component. If nothing is provided, the
 * {@link defaultAiChatMarkdownRenderer} is used.
 *
 * @public
 */
export const AI_CHAT_MARKDOWN_RENDERER_KEY: InjectionKey<AiChatMarkdownRenderer> =
  Symbol('aiChatMarkdownRenderer')

/**
 * Resolves the Markdown renderer: the provided one, or the default one. The fallback of the
 * `inject` keeps Vue from warning that nothing is provided.
 *
 * @returns The renderer to use.
 *
 * @internal
 */
export function useAiChatMarkdownRenderer(): AiChatMarkdownRenderer {
  const injected: unknown = inject(AI_CHAT_MARKDOWN_RENDERER_KEY, defaultAiChatMarkdownRenderer)
  if (typeof injected !== 'function') {
    warnAiChat('The provided Markdown renderer is not a function. Using the default one.', injected)
    return defaultAiChatMarkdownRenderer
  }
  return injected as AiChatMarkdownRenderer
}
