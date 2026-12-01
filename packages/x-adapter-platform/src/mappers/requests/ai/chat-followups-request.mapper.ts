import type { AiChatFollowupsRequest } from '@empathyco/x-types'
import type { PlatformAiChatFollowupsRequest } from '../../../types'
import { transformSchemaMapperFactory } from '@empathyco/x-adapter'
import { aiChatFollowupsRequestSchema } from '../../../schemas/requests/ai/chat-followups-request.schema'

/**
 * Default implementation for the aiChatFollowupsRequestMapper.
 *
 * @public
 */
export const aiChatFollowupsRequestMapper = transformSchemaMapperFactory<
  AiChatFollowupsRequest,
  PlatformAiChatFollowupsRequest
>(aiChatFollowupsRequestSchema)
