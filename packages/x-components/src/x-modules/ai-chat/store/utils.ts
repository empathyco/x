import type { AgUiChatState, AgUiRunParameters } from '../agui'
import type { AiChatMessageInput, AiChatState } from './types'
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
