import type { AiChatFollowupsResponse } from '@empathyco/x-types'
import type { PlatformAiChatFollowupsResponse } from '../../../types'
import { transformSchemaMapperFactory } from '@empathyco/x-adapter'
import { aiChatFollowupsResponseSchema } from '../../../schemas/responses/ai/chat-followups-response.schema'

/**
 * Default implementation for the aiChatFollowupsResponseMapper.
 *
 * @public
 */
export const aiChatFollowupsResponseMapper = transformSchemaMapperFactory<
  PlatformAiChatFollowupsResponse,
  AiChatFollowupsResponse
>(aiChatFollowupsResponseSchema)
