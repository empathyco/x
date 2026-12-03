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

/**
 * The elements of the `AiChatPrompt` component that can be styled with its `ui` prop.
 * Each one keeps its default `x-ai-chat-*` class, and the classes of `ui` are added to it.
 *
 * @public
 */
export interface AiChatPromptUi {
  /** The root element, the `form` that wraps the input and the buttons. */
  root?: AiChatUiClass
  /** The textarea the user types the message into. */
  input?: AiChatUiClass
  /** The button that sends the message, shown while no run is in progress. */
  sendButton?: AiChatUiClass
  /** The button that stops the run, shown while it is in progress. */
  stopButton?: AiChatUiClass
}

/**
 * The elements of the `AiChatFollowups` component that can be styled with its `ui` prop.
 * Each one keeps its default `x-ai-chat-*` class, and the classes of `ui` are added to it.
 *
 * @public
 */
export interface AiChatFollowupsUi {
  /** The root element, the list of follow-ups. */
  root?: AiChatUiClass
  /** The element of each item of the list. */
  item?: AiChatUiClass
  /** The button of each follow-up. */
  followup?: AiChatUiClass
}

/**
 * The elements of the `AiChatMessages` component that can be styled with its `ui` prop.
 * Each one keeps its default `x-ai-chat-*` class, and the classes of `ui` are added to it.
 *
 * @public
 */
export interface AiChatMessagesUi {
  /** The root element, the scrollable list of messages. */
  root?: AiChatUiClass
  /** The element of every message, user or assistant. */
  message?: AiChatUiClass
  /** The element of a message from the user. */
  userMessage?: AiChatUiClass
  /** The element of a message from the assistant. */
  assistantMessage?: AiChatUiClass
  /** The text of a message from the user (its line breaks are kept). */
  userMessageText?: AiChatUiClass
}

/**
 * The classes of a part of the `AiChat` component (its `messages`, `followups` or `prompt`), set through the
 * prop of that part, for example `:prompt="{ ui: { input: '…' } }"`.
 *
 * @public
 */
export interface AiChatPartProps<Ui> {
  /** The classes to add to the elements of the part. */
  ui?: Ui
}

/**
 * The elements of the `AiChat` component that can be styled with its `ui` prop. The `ui` of its
 * `messages`, `followups` and `prompt` parts is set through the `messages`, `followups` and `prompt`
 * props instead.
 * Each one keeps its default `x-ai-chat-*` class, and the classes of `ui` are added to it.
 *
 * @public
 */
export interface AiChatUi {
  /** The root element, that contains the welcome, the messages, the prompt and the disclaimer. */
  root?: AiChatUiClass
  /** The element of the welcome, shown before the first message. */
  welcome?: AiChatUiClass
  /** The element of the disclaimer, shown under the prompt. */
  disclaimer?: AiChatUiClass
}
