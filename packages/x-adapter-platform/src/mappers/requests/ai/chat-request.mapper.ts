import type { AiChatRequest } from '@empathyco/x-types'
import type { PlatformAiChatRequest } from '../../../types'
import { transformSchemaMapperFactory } from '@empathyco/x-adapter'
import { aiChatRequestSchema } from '../../../schemas/requests/ai/chat-request.schema'

/**
 * Default implementation for the aiChatRequestMapper.
 *
 * @public
 */
export const aiChatRequestMapper = transformSchemaMapperFactory<
  AiChatRequest,
  PlatformAiChatRequest
>(aiChatRequestSchema)
