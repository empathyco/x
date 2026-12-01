import type { ExtraParamsRequest } from '../request.model'

/**
 * Request for the AI chat follow-ups endpoint.
 *
 * @public
 */
export interface AiChatFollowupsRequest extends ExtraParamsRequest {
  /** Identifier of the conversation. */
  conversationId: string
}
