import type { HTMLAttributes } from 'vue'

/**
 * A value that Vue accepts as the `class` of an element: a string, an array or an object.
 *
 * @public
 */
export type AiChatUiClass = HTMLAttributes['class']

/**
 * The elements of the `AiChatA2uiSurface` component that can be styled with its `ui` prop.
 * Each one keeps its default `x-ai-chat-*` class, and the classes of `ui` are added to it.
 *
 * @public
 */
export interface AiChatA2uiSurfaceUi {
  /** The root element, that contains all the surfaces. */
  root?: AiChatUiClass
  /** The element of each surface. */
  surface?: AiChatUiClass
  /** The element of each `Result` node, that contains the `#result` slot. */
  result?: AiChatUiClass
}

/**
 * The elements of the `AiChatMarkdown` component that can be styled with its `ui` prop.
 * Each one keeps its default `x-ai-chat-*` class, and the classes of `ui` are added to it.
 *
 * @public
 */
export interface AiChatMarkdownUi {
  /** The root element, that contains all the blocks. */
  root?: AiChatUiClass
  /** The element of each block of Markdown. */
  block?: AiChatUiClass
}
