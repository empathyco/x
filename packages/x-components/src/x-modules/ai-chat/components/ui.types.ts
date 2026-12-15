import type { HTMLAttributes } from 'vue'
import type { A2uiCatalog } from '../a2ui/catalog'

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
  /**
   * The content of a message from the assistant: the root of its rendered Markdown. For example,
   * `'xds:prose'` styles the answers with the design system.
   */
  content?: AiChatUiClass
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
 * The props of the `AiChatA2uiSurface` of the A2UI surfaces rendered by `AiChatMessages` and
 * `AiChat`, set through their `a2ui` prop, for example `:a2ui="{ catalog: { Row } }"`.
 *
 * @public
 */
export interface AiChatA2uiPartProps extends AiChatPartProps<AiChatA2uiSurfaceUi> {
  /** The components to add to the default A2UI catalog (or to replace its ones). */
  catalog?: A2uiCatalog
  /** Identifier of the catalog of the surfaces to render. The other surfaces are ignored. */
  catalogId?: string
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
  /**
   * The content of each answer of the assistant: the root of its rendered Markdown. For example,
   * `:ui="{ content: 'xds:prose' }"` styles the answers with the design system. It is added to the
   * `content` of the `ui` of the `messages` prop, if any.
   */
  content?: AiChatUiClass
}

/**
 * The elements of the `AiChatSteps` component that can be styled with its `ui` prop.
 * Each one keeps its default `x-ai-chat-*` class, and the classes of `ui` are added to it.
 *
 * @public
 */
export interface AiChatStepsUi {
  /** The root element, the `details` that folds the steps. */
  root?: AiChatUiClass
  /** The `summary` of the steps, that opens and folds them. */
  summary?: AiChatUiClass
  /** The container of the icon of the summary, `x-ai-chat-steps-summary-icon`. */
  summaryIcon?: AiChatUiClass
  /** The list of steps. */
  list?: AiChatUiClass
  /** The element of each step. */
  step?: AiChatUiClass
  /** The icon of each step: a spinner while it runs, and a check when it is done. */
  stepIcon?: AiChatUiClass
  /** The label of each step (the label of its tool). */
  stepLabel?: AiChatUiClass
  /** The query of each step, when its tool was called with one. */
  stepQuery?: AiChatUiClass
}

/**
 * The elements of the `AiChatFootprint` component that can be styled with its `ui` prop.
 * Each one keeps its default `x-ai-chat-*` class, and the classes of `ui` are added to it.
 *
 * @public
 */
export interface AiChatFootprintUi {
  /** The root element, that contains the route, the duration and the tokens. */
  root?: AiChatUiClass
  /** The route the agent took. */
  route?: AiChatUiClass
  /** The duration of the run. */
  duration?: AiChatUiClass
  /** The tokens the run used. */
  tokens?: AiChatUiClass
}

/**
 * The props of the `AiChatSteps` part of `AiChatMessages` and `AiChat`, set through their `steps`
 * prop, for example `:steps="{ toolLabels: { catalog_search: 'Searching the catalog' } }"`.
 *
 * @public
 */
export interface AiChatStepsPartProps extends AiChatPartProps<AiChatStepsUi> {
  /** The labels of the tools, by tool name. A tool without label shows its name. */
  toolLabels?: Record<string, string>
  /** The text of the summary while the run is in progress. */
  runningText?: string
  /** Builds the text of the summary once the run ends, from the number of steps. */
  doneText?: (count: number) => string
}

/**
 * The props of the `AiChatFootprint` part of `AiChatMessages` and `AiChat`, set through their
 * `footprint` prop, for example `:footprint="{ routeLabels: { agent: 'Agent' } }"`.
 *
 * @public
 */
export interface AiChatFootprintPartProps extends AiChatPartProps<AiChatFootprintUi> {
  /** The labels of the routes, by route name. A route without label shows its name. */
  routeLabels?: Record<string, string>
  /** Builds the text of the route from its label. */
  routeText?: (label: string) => string
  /** Builds the text of the duration from the milliseconds the run lasted. */
  durationText?: (durationMs: number) => string
  /** Builds the text of the tokens from the tokens the run used. */
  tokensText?: (tokens: number) => string
}

/**
 * The elements of the `AiChatButton` component that can be styled with its `ui` prop.
 * Each one keeps its default `x-ai-chat-*` class, and the classes of `ui` are added to it.
 *
 * @public
 */
export interface AiChatButtonUi {
  /** The root element, the button that opens the dock. */
  root?: AiChatUiClass
  /** The default icon (`AISphereIcon`), shown when the default slot is not replaced. */
  icon?: AiChatUiClass
}

/**
 * The elements of the `AiChatDock` component that can be styled with its `ui` prop.
 * Each one keeps its default `x-ai-chat-*` class, and the classes of `ui` are added to it.
 *
 * @public
 */
export interface AiChatDockUi {
  /** The root element, the floating `section` placed over the results. */
  root?: AiChatUiClass
  /** The card that contains the close button, the question and the form. */
  card?: AiChatUiClass
  /** The button that closes the dock. */
  closeButton?: AiChatUiClass
  /** The question about the current query (or the generic one, without a query). */
  question?: AiChatUiClass
  /** The `form` that wraps the input and the buttons. */
  form?: AiChatUiClass
  /** The input the user types the question into. */
  input?: AiChatUiClass
  /** The button that asks the last question of the conversation again. */
  repeatButton?: AiChatUiClass
  /** The button that sends the question. */
  sendButton?: AiChatUiClass
}

/**
 * The elements of the `AiChatModal` component that can be styled with its `ui` prop.
 * Each one keeps its default `x-ai-chat-*` class, and the classes of `ui` are added to it.
 *
 * @public
 */
export interface AiChatModalUi {
  /** The root element, the fullscreen dialog. */
  root?: AiChatUiClass
  /** The header, that contains the back button and the extra header content. */
  header?: AiChatUiClass
  /** The button that closes the chat and goes back to the results. */
  backButton?: AiChatUiClass
  /** The text of the back button. */
  backButtonText?: AiChatUiClass
  /** The query and the total results of the current search, inside the back button. */
  searchContext?: AiChatUiClass
  /** The element that contains the chat (the default slot). */
  content?: AiChatUiClass
}
