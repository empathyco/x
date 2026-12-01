import type { AiChatMessage } from '../../ai/chat-message.model'
import type { ExtraParamsRequest } from '../request.model'

/**
 * Additional properties forwarded to the AI chat agent.
 *
 * @public
 */
export interface AiChatForwardedProps {
  /** Tracking data of the request. */
  tagging?: {
    /** Identifier of the user session. */
    session?: string
  }
  [key: string]: unknown
}

/**
 * Request for the AI chat agent endpoint. It is the run input of the AG-UI protocol.
 *
 * @public
 */
export interface AiChatRequest extends ExtraParamsRequest {
  /** Identifier of the conversation. */
  threadId: string
  /** Identifier of this run of the agent. */
  runId: string
  /** Messages of the conversation, including the new one. */
  messages: AiChatMessage[]
  /** Additional properties forwarded to the agent. */
  forwardedProps?: AiChatForwardedProps
  /** State of the agent. */
  state?: unknown
}
