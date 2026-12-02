import type { AiChatForwardedProps, AiChatRequest } from '@empathyco/x-types'

/**
 * Request for the AI chat agent endpoint. It is the AG-UI run input (`RunAgentInput`), with the
 * optional properties filled in.
 *
 * @public
 */
export interface PlatformAiChatRequest extends Omit<
  AiChatRequest,
  'extraParams' | 'tools' | 'context' | 'forwardedProps' | 'state'
> {
  protocolVersion: string
  tools: NonNullable<AiChatRequest['tools']>
  context: NonNullable<AiChatRequest['context']>
  forwardedProps: AiChatForwardedProps
  state: unknown
}
