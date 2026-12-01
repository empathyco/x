import type { AiChatRequest } from '@empathyco/x-types'
import { endpointAdapterFactory, fetchRawHttpClient, interpolate } from '@empathyco/x-adapter'
import { aiChatRequestMapper } from '../../mappers'
import { getAiChatServiceUrl } from '../utils'

/**
 * Default adapter for the AI chat agent endpoint.
 *
 * @remarks It resolves the raw streaming `Response` of the agent whatever its status is, so the
 * caller has to check it. The requests are not cancelled by id: the AI chat aborts them through the
 * `signal` of the request properties (stop, new message or new conversation), so a request is only
 * cancelled by its own conversation. Extending the `defaultRequestOptions` replaces all of them.
 * @public
 */
export const aiChatEndpointAdapter = endpointAdapterFactory<AiChatRequest, Response>({
  endpoint: from => interpolate(`${getAiChatServiceUrl(from)}/{extraParams.instance}/agui`, from),
  httpClient: fetchRawHttpClient,
  requestMapper: aiChatRequestMapper,
  defaultRequestOptions: {
    id: 'ai-chat',
    cancelable: false,
    sendParamsInBody: true,
    sendEmptyParams: true,
    properties: {
      method: 'POST',
      headers: {
        accept: 'text/event-stream',
        'Content-Type': 'application/json',
      },
    },
  },
})
