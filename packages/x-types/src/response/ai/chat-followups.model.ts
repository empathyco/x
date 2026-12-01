import type { AiChatFollowup } from '../../ai/chat-followup.model'

/**
 * Response for the AI chat follow-ups endpoint.
 *
 * @public
 */
export interface AiChatFollowupsResponse {
  /** Questions suggested to continue the conversation. */
  followups: AiChatFollowup[]
}
