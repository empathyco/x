/**
 * A question suggested to continue an AI chat conversation.
 *
 * @public
 */
export interface AiChatFollowup {
  /** Short text to display. */
  label: string
  /** Question to send to the agent. */
  prompt: string
}
