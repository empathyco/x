import type { AiChatRequest } from '@empathyco/x-types'
import type { PlatformAiChatRequest } from '../../../types'
import { createTransformSchema } from '@empathyco/x-adapter'

/**
 * Default implementation for the aiChatRequestSchema.
 *
 * @remarks The request is the AG-UI run input built by the official AG-UI client, so it is not
 * validated and it is forwarded as it is (`resume`, `parentRunId`…), only filling in the missing
 * properties. `extraParams` are only used to build the URL.
 * @public
 */
export const aiChatRequestSchema = createTransformSchema<AiChatRequest, PlatformAiChatRequest>({
  transform: ({
    extraParams: _extraParams,
    protocolVersion,
    tools,
    context,
    forwardedProps,
    state,
    ...runInput
  }) => ({
    ...runInput,
    protocolVersion: protocolVersion ?? '1.0',
    tools: tools ?? [],
    context: context ?? [],
    forwardedProps: forwardedProps ?? {},
    state: state ?? {},
  }),
})
