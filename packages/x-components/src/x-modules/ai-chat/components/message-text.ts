import type { AssistantMessage, ContentPart, Message, TextPart, UserMessage } from '@ag-ui/client'

/** A message of the conversation that `AiChatMessages` renders: a user or an assistant one. */
export type VisibleChatMessage = AssistantMessage | UserMessage

/**
 * Whether a content part is a text one.
 *
 * @param part - The content part to check.
 * @returns `true` when the part is a {@link TextPart}.
 * @internal
 */
function isTextPart(part: ContentPart): part is TextPart {
  return part.type === 'text'
}

/**
 * Gets the text content of a message, to render it as plain text (user) or as Markdown
 * (assistant). Content parts that are not text (images, audio, video, documents) are ignored:
 * they are not part of this component's scope.
 *
 * @param message - The message to get the text of.
 * @returns The text content of the message, or an empty string when it has none (for example, an
 * assistant message that only made tool calls).
 * @internal
 */
export function getMessageText(message: VisibleChatMessage): string {
  const { content } = message
  if (typeof content === 'string') {
    return content
  }
  if (Array.isArray(content)) {
    return content
      .filter(isTextPart)
      .map(part => part.text)
      .join('')
  }
  return ''
}

/**
 * Whether a message is a user or assistant one, the only ones `AiChatMessages` renders. Developer,
 * system, tool, activity and reasoning messages are not conversation content the user reads.
 *
 * @param message - The message to check.
 * @returns `true` when the message is from the `user` or the `assistant`.
 * @internal
 */
export function isVisibleChatMessage(message: Message): message is VisibleChatMessage {
  return message.role === 'user' || message.role === 'assistant'
}
