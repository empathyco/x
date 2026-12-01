import type { ActivityMessage, AssistantMessage, Message, ToolMessage } from '@ag-ui/client'

/**
 * A step of the agent: a tool call with its arguments and, once it ends, its result.
 *
 * @internal
 */
export interface AgUiStep {
  /** Id of the tool call. */
  id: string
  /** Id of the assistant message that contains the tool call. */
  messageId: string
  /** Name of the tool. */
  name: string
  /** Arguments of the tool call, as sent by the agent (a JSON string, maybe incomplete). */
  rawArgs: string
  /** Parsed arguments, once they are a complete JSON object. */
  args?: Record<string, unknown>
  /** Whether the result of the tool call has arrived. */
  done: boolean
  /** Result of the tool call, once it has arrived. */
  result?: ToolMessage['content']
  /** Error of the tool call, if the tool failed. */
  error?: string
}

/**
 * Checks if a message is an assistant message.
 *
 * @param message - The message to check.
 * @returns True if the message is an assistant message.
 * @internal
 */
export function isAssistantMessage(message: Message): message is AssistantMessage {
  return message.role === 'assistant'
}

/**
 * Checks if a message is an activity message (for example, an A2UI surface).
 *
 * @param message - The message to check.
 * @returns True if the message is an activity message.
 * @internal
 */
export function isActivityMessage(message: Message): message is ActivityMessage {
  return message.role === 'activity'
}

/**
 * Parses the arguments of a tool call.
 *
 * @param rawArgs - The arguments as a JSON string.
 * @returns The arguments object, or `undefined` if they are not a complete JSON object yet.
 */
function parseArgs(rawArgs: string): Record<string, unknown> | undefined {
  try {
    const args: unknown = JSON.parse(rawArgs)
    return typeof args === 'object' && args !== null && !Array.isArray(args)
      ? (args as Record<string, unknown>)
      : undefined
  } catch {
    return undefined
  }
}

/**
 * Gets the steps (tool calls) of the conversation, in order, with their arguments and results.
 *
 * @param messages - The messages of the conversation.
 * @returns The steps of the conversation.
 * @internal
 */
export function getSteps(messages: readonly Message[]): AgUiStep[] {
  const results = new Map<string, ToolMessage>()
  messages.forEach(message => {
    if (message.role === 'tool') {
      results.set(message.toolCallId, message)
    }
  })
  return messages.filter(isAssistantMessage).flatMap(message =>
    (message.toolCalls ?? []).map(toolCall => {
      const result = results.get(toolCall.id)
      return {
        id: toolCall.id,
        messageId: message.id,
        name: toolCall.function.name,
        rawArgs: toolCall.function.arguments,
        args: parseArgs(toolCall.function.arguments),
        done: result !== undefined,
        result: result?.content,
        error: result?.error,
      }
    }),
  )
}

/**
 * Gets the activity messages of the conversation (for example, A2UI surfaces), with the
 * `ACTIVITY_SNAPSHOT` and `ACTIVITY_DELTA` events already applied.
 *
 * @param messages - The messages of the conversation.
 * @param activityType - If provided, only the activities of this type are returned.
 * @returns The activity messages.
 * @internal
 */
export function getActivities(
  messages: readonly Message[],
  activityType?: string,
): ActivityMessage[] {
  return messages
    .filter(isActivityMessage)
    .filter(message => activityType === undefined || message.activityType === activityType)
}
