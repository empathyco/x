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
 * Any renderer that is provided must be tested against hostile Markdown (HTML tags, `onerror`
 * attributes, `javascript:` links...) in the tests of the project, with the version that is
 * installed. The two recipes below are a starting point, they are not tested by this package.
 * They are safe against scripts, but they do not replicate the rest of the policy of the default
 * renderer: the allow-list of protocols (`tel:`, `ftp:`, `//host` and `data:` images pass), and
 * `target="_blank"` with `rel="noopener noreferrer"` in the links.
 *
 * @example
 * `marked` + DOMPurify. `USE_PROFILES: { html: true }` is required: without it DOMPurify lets
 * the `svg` and `math` elements pass. Even with it, the form elements pass, so they are forbidden.
 * The links that are not allowed keep their text, and the images keep their alt text.
 * ```ts
 * import DOMPurify from 'dompurify'
 * import { Marked, Renderer } from 'marked'
 *
 * const escapeHtml = (text: string) =>
 *   text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
 *
 * const renderer: AiChatMarkdownRenderer = (markdown, options) => {
 *   const { allowLinks = true, allowImages = false } = options ?? {}
 *   const markedRenderer = new Renderer()
 *   if (!allowImages) {
 *     markedRenderer.image = ({ text }) => escapeHtml(text)
 *   }
 *   const html = new Marked({ gfm: true }).parse(markdown, {
 *     async: false,
 *     renderer: markedRenderer,
 *   })
 *   return DOMPurify.sanitize(html, {
 *     USE_PROFILES: { html: true },
 *     FORBID_TAGS: ['form', 'input', 'button', 'textarea', 'select', ...(allowLinks ? [] : ['a'])],
 *   })
 * }
 * ```
 *
 * @example
 * `markdown-it` with the raw HTML disabled (it already discards the `javascript:` URLs).
 * ```ts
 * import MarkdownIt from 'markdown-it'
 *
 * const md = MarkdownIt({ html: false, linkify: false })
 * const renderer: AiChatMarkdownRenderer = (markdown, options) => {
 *   const { allowLinks = true, allowImages = false } = options ?? {}
 *   // Without links or images, render the text of the tokens that are not allowed.
 *   const tokens = md.parse(markdown, {})
 *   tokens.forEach(block =>
 *     block.children?.forEach(token => {
 *       if (!allowLinks && token.type.startsWith('link_')) {
 *         token.hidden = true
 *       }
 *       if (!allowImages && token.type === 'image') {
 *         token.type = 'text'
 *         token.content = token.children?.map(child => child.content).join('') ?? ''
 *         token.children = null
 *       }
 *     }),
 *   )
 *   return md.renderer.render(tokens, md.options, {})
 * }
 * ```
 *
 * @public
 */
export type AiChatMarkdownRenderer = (
  markdown: string,
  options?: AiChatMarkdownRendererOptions,
) => string | Promise<string>
