import type { Interrupt, Message } from '@ag-ui/client'
import type { AgUiRunStatus } from './agui'

/**
 * Events of the AI chat module.
 *
 * @public
 */
export interface AiChatXEvents {
  /**
   * The messages of the conversation have changed.
   * Payload: The new {@link @ag-ui/client#Message | messages}.
   */
  AiChatMessagesChanged: readonly Message[]
  /**
   * The status of the last run of the agent has changed.
   * Payload: The new {@link AgUiRunStatus | status}.
   */
  AiChatRunStatusChanged: AgUiRunStatus
  /**
   * The interrupts of the last run have changed.
   * Payload: The new {@link @ag-ui/client#Interrupt | interrupts}.
   */
  AiChatInterruptsChanged: readonly Interrupt[]
  /**
   * The id of the conversation has changed.
   * Payload: The new {@link AgUiChatState.threadId | thread id}.
   */
  AiChatThreadChanged: string
}
