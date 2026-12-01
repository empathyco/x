/**
 * A message that the user sends to the AI chat agent, as defined by the AG-UI protocol.
 *
 * @public
 */
export interface AiChatUserMessage {
  /** Unique identifier of the message. */
  id: string
  /** Author of the message. */
  role: 'user'
  /** Text of the message. */
  content: string
}

/**
 * A call to a tool made by the AI chat agent, as defined by the AG-UI protocol.
 *
 * @public
 */
export interface AiChatToolCall {
  /** Unique identifier of the call. */
  id: string
  /** Kind of tool. */
  type: 'function'
  /** The called function and its arguments, serialized as JSON. */
  function: {
    name: string
    arguments: string
  }
}

/**
 * A message of the AI chat agent, as defined by the AG-UI protocol.
 *
 * @public
 */
export interface AiChatAssistantMessage {
  /** Unique identifier of the message. */
  id: string
  /** Author of the message. */
  role: 'assistant'
  /** Text of the message. */
  content?: string
  /** Calls to tools made in the message. */
  toolCalls?: AiChatToolCall[]
}

/**
 * The result of a call to a tool, as defined by the AG-UI protocol.
 *
 * @public
 */
export interface AiChatToolMessage {
  /** Unique identifier of the message. */
  id: string
  /** Author of the message. */
  role: 'tool'
  /** Result of the call. */
  content: string
  /** Identifier of the call that this message answers. */
  toolCallId: string
  /** Error of the call, if it failed. */
  error?: string
}

/**
 * Any of the messages of an AI chat conversation that are sent to the agent.
 *
 * @public
 */
export type AiChatMessage = AiChatUserMessage | AiChatAssistantMessage | AiChatToolMessage
