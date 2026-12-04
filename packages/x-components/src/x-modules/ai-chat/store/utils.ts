import type { Message } from '@ag-ui/client'
import type { AgUiChatState, AgUiRunParameters } from '../agui'
import type { AiChatMessageInput, AiChatRunFootprint, AiChatState } from './types'
import { randomUUID } from '@ag-ui/client'

/**
 * Creates the initial state of the AI chat module.
 *
 * @returns The initial state.
 * @internal
 */
export function createAiChatState(): AiChatState {
  return {
    config: {},
    params: {},
    origin: null,
    searchTotalResults: 0,
    threadId: randomUUID(),
    runId: undefined,
    status: 'idle',
    error: undefined,
    outcome: undefined,
    interrupts: [],
    messages: [],
    footprints: {},
    runStartedAt: undefined,
  }
}

/**
 * Applies a snapshot of the AG-UI conversation to the state.
 *
 * @param state - The state of the module.
 * @param snapshot - The snapshot to apply.
 * @internal
 */
export function applyChatState(state: AiChatState, snapshot: AgUiChatState): void {
  if (snapshot.threadId !== state.threadId) {
    // A new conversation: the footprints of the previous one do not apply.
    state.footprints = {}
    state.runStartedAt = undefined
  }
  if (snapshot.status === 'running' && state.status !== 'running') {
    state.runStartedAt = Date.now()
  } else if (snapshot.status !== 'running' && state.status === 'running') {
    const startedAt = state.runStartedAt
    state.runStartedAt = undefined
    // Only a run that finished has a footprint. The duration the agent sent, if any, is kept.
    if (snapshot.status === 'finished' && startedAt !== undefined) {
      const runId = getLastRunId(snapshot.messages)
      if (runId !== undefined && state.footprints[runId]?.durationMs === undefined) {
        mergeRunFootprint(state, { durationMs: Date.now() - startedAt }, snapshot.messages)
      }
    }
  }
  state.threadId = snapshot.threadId
  state.runId = snapshot.runId
  state.status = snapshot.status
  state.error = snapshot.error
  state.outcome = snapshot.outcome
  state.interrupts = snapshot.interrupts
  state.messages = snapshot.messages
}

/**
 * Gets the id of the last run of the conversation: the id of its last user message.
 *
 * @param messages - The messages of the conversation.
 * @returns The id of the last run, or `undefined` if the conversation has no user message.
 * @internal
 */
export function getLastRunId(messages: readonly Message[]): string | undefined {
  for (let index = messages.length - 1; index >= 0; index--) {
    if (messages[index].role === 'user') {
      return messages[index].id
    }
  }
  return undefined
}

/**
 * Merges the given fields into the footprint of the last run of the conversation.
 *
 * @param state - The state of the module.
 * @param footprint - The fields of the footprint to set.
 * @param messages - The messages of the conversation. Defaults to the ones of the state.
 * @internal
 */
export function mergeRunFootprint(
  state: AiChatState,
  footprint: Partial<AiChatRunFootprint>,
  messages: readonly Message[] = state.messages,
): void {
  const runId = getLastRunId(messages)
  if (runId !== undefined) {
    state.footprints = {
      ...state.footprints,
      [runId]: { ...state.footprints[runId], ...footprint },
    }
  }
}

/**
 * Normalizes the input of a chat message, which can be just the content.
 *
 * @param input - The content of the message, or the content with the extra parameters of the run.
 * @returns The content of the message and the extra parameters of the run, if any.
 * @internal
 */
export function parseChatMessageInput(input: AiChatMessageInput): {
  content: string
  parameters?: AgUiRunParameters
} {
  return typeof input === 'string' ? { content: input } : input
}
