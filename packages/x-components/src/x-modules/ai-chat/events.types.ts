import type { Interrupt, Message } from '@ag-ui/client'
import type { AiChatFollowup } from '@empathyco/x-types'
import type { AgUiRunStatus } from './agui'
import type { AiChatMessageInput } from './store/types'

/**
 * Events of the AI chat module.
 *
 * @public
 */
export interface AiChatXEvents {
  /**
   * The user sent a chat message, through the `AiChatPrompt` component.
   * Payload: The content of the message, or the content with the extra parameters of the run.
   */
  UserSentAChatMessage: AiChatMessageInput
  /**
   * The user clicked the button to stop the run in progress, through the `AiChatPrompt`
   * component.
   */
  UserClickedStopAiChat: void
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
  /**
   * The user selected a follow-up question, through the `AiChat` component (`AiChatFollowups`
   * only emits `select`). It is sent as a chat message too (`UserSentAChatMessage`). Its target is
   * the button that was picked, or the prompt input when the selection did not come from a click.
   * Payload: The selected {@link @empathyco/x-types#AiChatFollowup | follow-up}.
   */
  UserSelectedAnAiChatFollowup: AiChatFollowup
}
