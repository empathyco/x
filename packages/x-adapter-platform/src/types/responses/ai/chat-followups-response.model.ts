import type { PlatformAiChatFollowup } from '../../models/ai/chat-followup.model'

/**
 * Response for the AI chat follow-ups endpoint.
 *
 * @public
 */
export interface PlatformAiChatFollowupsResponse {
  suggestions?: PlatformAiChatFollowup[]
}
