import type { AiChatForwardedProps, AiChatMessage } from '@empathyco/x-types'

/**
 * Request for the AI chat agent endpoint. It is the run input of the AG-UI protocol.
 *
 * @public
 */
export interface PlatformAiChatRequest {
  threadId: string
  runId: string
  protocolVersion: string
  tools: unknown[]
  context: unknown[]
  forwardedProps: AiChatForwardedProps
  state: unknown
  messages: AiChatMessage[]
}
