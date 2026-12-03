/**
 * The options that the `AiChatMarkdown` component sends to the Markdown renderer.
 *
 * @public
 */
export interface AiChatMarkdownRendererOptions {
  /** Render the links (`true`) or only their text (`false`). Defaults to `true`. */
  allowLinks?: boolean
  /** Render the images (`true`) or only their alt text (`false`). Defaults to `false`. */
  allowImages?: boolean
  /**
   * Same field as the options of the `MarkdownRenderer` of A2UI, so a renderer of A2UI can be
   * assigned to an {@link AiChatMarkdownRenderer}. The chat always sends `'block'`.
   */
  renderMode?: 'inline' | 'block'
}

/**
 * Function that converts the Markdown of the agent into HTML. The `AiChatMarkdown` component
 * puts its result in the DOM as it is (`v-html`), so **the renderer is responsible for
 * sanitizing the HTML**: raw HTML, scripts, `on*` attributes and `javascript:` URLs must never
 * reach the result. The default renderer, {@link defaultAiChatMarkdownRenderer}, disables the
 * raw HTML and only allows the `http`, `https` and `mailto` protocols plus the relative URLs.
 *
 * The renderer receives a block of Markdown (never the whole message while streaming), and
 * it can return the HTML synchronously or in a `Promise`.
 *
 * To replace it, provide it under {@link AI_CHAT_MARKDOWN_RENDERER_KEY}, for example in the
 * `onCreateApp` of the `XInstaller`:
 *
 * @example
 * ```ts
 * new XInstaller({
 *   onCreateApp: app => app.provide(AI_CHAT_MARKDOWN_RENDERER_KEY, myRenderer),
 * })
 * ```
 *
 * **Warning**: a renderer that is provided is responsible for its own sanitization (HTML, link
 * protocols and images), and for honoring `allowLinks`, `allowImages` and `renderMode`. The
 * security of the default renderer (escaped HTML, allow-list of links, images disabled) is only
 * guaranteed through the Markdown components of this module. A provided renderer replaces it, and
 * the maintainers of this library are not responsible for the security issues (such as XSS or
 * data leaks) caused by a custom renderer or by using one outside of these components.
 *
 * @public
 */
export type AiChatMarkdownRenderer = (
  markdown: string,
  options?: AiChatMarkdownRendererOptions,
) => string | Promise<string>
