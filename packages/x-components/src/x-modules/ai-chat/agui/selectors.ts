import type {
  ActivityMessage,
  AssistantMessage,
  Message,
  ToolMessage,
  UserMessage,
} from '@ag-ui/client'

/**
 * A step of the agent: a tool call with its arguments and, once it ends, its result.
 *
 * @public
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
 * A run of the agent, as it is in the messages of the conversation: the user message that
 * started it and every message the agent answered with, until the next user message.
 *
 * @remarks AG-UI messages carry no run id, but every run of the chat starts with one user
 * message, so the runs are the groups of messages that start at a user message. A run can have
 * several assistant messages (for example, one with the tool calls and another one with the
 * text), and its steps and footprint belong to all of them.
 *
 * @public
 */
export interface AgUiRun {
  /**
   * Id of the run in the conversation: the id of its user message, or the id of its first
   * message when the conversation does not start with a user message.
   */
  id: string
  /** The user message that started the run, if any. */
  userMessage?: UserMessage
  /** The messages of the run after the user message, in order. */
  messages: Message[]
  /** The steps (tool calls) of the run, in order. */
  steps: AgUiStep[]
}

/**
 * Checks if a message is an assistant message.
 *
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
 * Gets the runs of the conversation: its messages grouped by the user message that starts each
 * run, with the steps of each run.
 *
 * @param messages - The messages of the conversation.
 * @returns The runs of the conversation, in order.
 * @internal
 */
export function getRuns(messages: readonly Message[]): AgUiRun[] {
  const runs: AgUiRun[] = []
  messages.forEach(message => {
    if (message.role === 'user') {
      runs.push({ id: message.id, userMessage: message, messages: [], steps: [] })
    } else if (runs.length === 0) {
      runs.push({ id: message.id, messages: [message], steps: [] })
    } else {
      runs[runs.length - 1].messages.push(message)
    }
  })
  runs.forEach(run => {
    run.steps = getSteps(run.messages)
  })
  return runs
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
