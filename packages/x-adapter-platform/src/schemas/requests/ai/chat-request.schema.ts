import type { AiChatRequest } from '@empathyco/x-types'
import type { PlatformAiChatRequest } from '../../../types'
import { createTransformSchema } from '@empathyco/x-adapter'

/**
 * Default implementation for the aiChatRequestSchema.
 *
 * @remarks The request is created by our own code, so it is not validated. The agent receives the
 * whole AG-UI run input, so the empty properties are sent too, and `extraParams` are only used to
 * build the URL.
 * @public
 */
export const aiChatRequestSchema = createTransformSchema<AiChatRequest, PlatformAiChatRequest>({
  transform: ({ threadId, runId, messages, forwardedProps, state }) => ({
    threadId,
    runId,
    protocolVersion: '1.0',
    tools: [],
    context: [],
    forwardedProps: forwardedProps ?? {},
    state: state ?? {},
    messages,
  }),
})
