import type { MarkdownExit } from 'markdown-exit'
import type { AiChatMarkdownRendererOptions } from './types'
import { createMarkdownExit } from 'markdown-exit'
import { isAllowedMarkdownUrl } from './link-policy'

const TABLE_CLASS = 'x-ai-chat-markdown-table'

let instance: MarkdownExit | undefined

/**
 * Creates the parser with the raw HTML disabled, no automatic links and the allow-list of URLs.
 * The options of each call travel in the `env` of the render.
 *
 * @returns The parser.
 */
function createParser(): MarkdownExit {
  const md = createMarkdownExit({ html: false, linkify: false, typographer: false })
  md.validateLink = url => isAllowedMarkdownUrl(url)

  const rules = md.renderer.rules
  const renderImage = rules.image

  // The wrapper is HTML generated here, never from the agent, and it has no dynamic content. The
  // table is only wrapped when it is complete, as the parser always emits both tokens together.
  rules.table_open = (tokens, idx, options, env, self) =>
    `<div class="${TABLE_CLASS}">${self.renderToken(tokens, idx, options)}`
  rules.table_close = (tokens, idx, options, env, self) =>
    `${self.renderToken(tokens, idx, options)}</div>\n`

  rules.link_open = (tokens, idx, options, env, self) => {
    if (env.allowLinks === false) {
      return ''
    }
    const token = tokens[idx]
    token.attrSet('target', '_blank')
    token.attrSet('rel', 'noopener noreferrer')
    return self.renderToken(tokens, idx, options)
  }
  rules.link_close = (tokens, idx, options, env, self) =>
    env.allowLinks === false ? '' : self.renderToken(tokens, idx, options)
  // Sync rule: an async one makes the whole render async.
  // eslint-disable-next-line ts/promise-function-async
  rules.image = (tokens, idx, options, env, self) => {
    const token = tokens[idx]
    const src = token.attrGet('src') ?? ''
    if (env.allowImages === true && /^https?:/i.test(src) && renderImage) {
      token.attrSet('referrerpolicy', 'no-referrer')
      token.attrSet('loading', 'lazy')
      return renderImage(tokens, idx, options, env, self)
    }
    return md.utils.escapeHtml(self.renderInlineAsText(token.children ?? [], options, env))
  }
  return md
}

/**
 * The default Markdown renderer of the AI chat, based on `markdown-exit`. The raw HTML is
 * escaped, the automatic links are disabled, and only the `http`, `https` and `mailto` protocols
 * and the relative URLs (any URL without protocol, but `//host`) are allowed in links and images.
 * The links open in a new tab with `rel="noopener noreferrer"`, and the images are only rendered
 * with `allowImages: true` and an `http` or `https` URL; otherwise, their alt text is rendered.
 *
 * It is the fallback of {@link AI_CHAT_MARKDOWN_RENDERER_KEY}, and it is exported so a project
 * can wrap it.
 *
 * Size: the parser (`markdown-exit` and its dependencies) is about 37 kB gzip, and a host that
 * imports `AiChatMarkdown` grows about 41 kB gzip in total compared with a Vue app without
 * x-components. Measured with `markdown-exit` 2.1.3, in production Vite builds (minified IIFE, with
 * the Vue flags of a production build) and `gzip -9`: the parser is the difference with the same
 * host with `markdown-exit` replaced by a stub, and the total is the difference with an app that
 * only has Vue. The parser is only in the bundles of the hosts that import
 * `@empathyco/x-components/ai-chat`, and a provided renderer does not remove it, as this one is
 * the fallback of the injection.
 *
 * Every `<table>` is wrapped in a `<div class="x-ai-chat-markdown-table">`, so it can scroll
 * horizontally inside the message instead of making the whole list scroll. A renderer provided
 * under {@link AI_CHAT_MARKDOWN_RENDERER_KEY} that does not wrap the tables the same way gets no
 * horizontal scroll: it is its responsibility.
 *
 * It renders blocks, or only the inline content with `renderMode: 'inline'`. The images of
 * `allowImages: true` are loaded from the URL of the agent, so a third party can see that the user
 * read the message.
 *
 * @param markdown - The Markdown to render.
 * @param options - The {@link AiChatMarkdownRendererOptions}.
 * @returns The sanitized HTML.
 *
 * @public
 */
export function defaultAiChatMarkdownRenderer(
  markdown: string,
  options: AiChatMarkdownRendererOptions = {},
): string {
  instance ??= createParser()
  const env = {
    allowLinks: options.allowLinks ?? true,
    allowImages: options.allowImages ?? false,
  }
  return options.renderMode === 'inline'
    ? instance.renderInline(markdown, env)
    : instance.render(markdown, env)
}
