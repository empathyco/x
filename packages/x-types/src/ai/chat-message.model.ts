import type { AssistantMessage, Message, ToolCall, ToolMessage, UserMessage } from '@ag-ui/core'

/**
 * A message that the user sends to the AI chat agent. It is the AG-UI `UserMessage`.
 *
 * @public
 */
export type AiChatUserMessage = UserMessage

/**
 * A call to a tool made by the AI chat agent. It is the AG-UI `ToolCall`.
 *
 * @public
 */
export type AiChatToolCall = ToolCall

/**
 * A message of the AI chat agent. It is the AG-UI `AssistantMessage`.
 *
 * @public
 */
export type AiChatAssistantMessage = AssistantMessage

/**
 * The result of a call to a tool. It is the AG-UI `ToolMessage`.
 *
 * @public
 */
export type AiChatToolMessage = ToolMessage

/**
 * Any of the messages of an AI chat conversation, as defined by the AG-UI protocol (`Message`):
 * user, assistant, tool, activity, reasoning…
 *
 * @public
 */
export type AiChatMessage = Message
