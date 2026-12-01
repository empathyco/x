import type { AiChatFollowupsRequest } from '@empathyco/x-types'
import type { PlatformAiChatFollowupsRequest } from '../../../types'
import { createTransformSchema } from '@empathyco/x-adapter'

/**
 * Default implementation for the aiChatFollowupsRequestSchema.
 *
 * @remarks The request is created by our own code, so it is not validated.
 * @public
 */
export const aiChatFollowupsRequestSchema = createTransformSchema<
  AiChatFollowupsRequest,
  PlatformAiChatFollowupsRequest
>({
  transform: ({ conversationId }) => ({ conversationId }),
})
