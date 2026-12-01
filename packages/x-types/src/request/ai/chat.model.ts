import type { RunAgentInput } from '@ag-ui/core'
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
 * Request for the AI chat agent endpoint. It is the AG-UI run input (`RunAgentInput`), as the
 * official AG-UI client builds it, plus the `extraParams` used to build the URL.
 *
 * @remarks `tools` and `context` are optional, so the request can be created without the client.
 * @public
 */
export interface AiChatRequest
  extends Omit<RunAgentInput, 'tools' | 'context' | 'forwardedProps'>, ExtraParamsRequest {
  /** Tools available to the agent. */
  tools?: RunAgentInput['tools']
  /** Context of the run. */
  context?: RunAgentInput['context']
  /** Additional properties forwarded to the agent. */
  forwardedProps?: AiChatForwardedProps
}
