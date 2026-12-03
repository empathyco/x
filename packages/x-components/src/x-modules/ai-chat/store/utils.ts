import type { AiChatFollowup } from '@empathyco/x-types'
import type { AgUiChatState, AgUiRunParameters } from '../agui'
import type { AiChatMessageInput, AiChatState } from './types'
import { randomUUID } from '@ag-ui/client'

/**
 * The default maximum number of follow-ups to keep.
 *
 * @internal
 */
export const DEFAULT_MAX_FOLLOWUPS = 4

/**
 * Creates the initial state of the AI chat module.
 *
 * @returns The initial state.
 * @internal
 */
export function createAiChatState(): AiChatState {
  return {
    config: { maxFollowups: DEFAULT_MAX_FOLLOWUPS },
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
    followups: [],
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
  // The follow-ups only belong to the end of a run of the same conversation. Emptying them here,
  // synchronously, means no consumer of the state sees them while a run is in progress, stopped or
  // failed, or in a new conversation, without waiting for the bus to deliver the events.
  if (snapshot.status !== 'finished' || snapshot.threadId !== state.threadId) {
    state.followups = []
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

/**
 * Gets the maximum number of follow-ups of the config.
 *
 * @param state - The state of the module.
 * @returns The maximum number of follow-ups.
 * @internal
 */
export function getMaxFollowups(state: AiChatState): number {
  return state.config.maxFollowups ?? DEFAULT_MAX_FOLLOWUPS
}

/**
 * Whether the follow-ups can be requested: the last run has finished, with a `success` or no
 * outcome (not waiting for the user nor cancelled), and the maximum is a positive number.
 *
 * @param state - The state of the module.
 * @returns `true` when the follow-ups can be requested.
 * @internal
 */
export function canRequestFollowups(state: AiChatState): boolean {
  return (
    state.status === 'finished' &&
    (state.outcome === undefined || state.outcome === 'success') &&
    getMaxFollowups(state) > 0
  )
}

/**
 * Gets a key that identifies the end of a run. Two different ends of a run never share it: the
 * `runId` is set by the agent and can repeat, but every finished run adds messages to its thread.
 *
 * @param state - The state of the module.
 * @returns The key.
 * @internal
 */
export function getFollowupsKey(state: AiChatState): string {
  return JSON.stringify([state.threadId, state.runId, state.messages.length])
}

/**
 * Limits the follow-ups of a response to the maximum.
 *
 * @param followups - The follow-ups of the response, whatever it is.
 * @param max - The maximum number of follow-ups.
 * @returns At most `max` follow-ups, or none if the response is not a list.
 * @internal
 */
export function limitFollowups(followups: unknown, max: number): AiChatFollowup[] {
  return Array.isArray(followups) ? (followups as AiChatFollowup[]).slice(0, Math.max(0, max)) : []
}
