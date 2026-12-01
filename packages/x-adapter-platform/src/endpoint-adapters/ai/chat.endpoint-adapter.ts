import type { AiChatRequest } from '@empathyco/x-types'
import { endpointAdapterFactory, fetchRawHttpClient, interpolate } from '@empathyco/x-adapter'
import { aiChatRequestMapper } from '../../mappers'
import { getAiChatServiceUrl } from '../utils'

/**
 * Default adapter for the AI chat agent endpoint.
 *
 * @remarks It resolves the raw streaming `Response` of the agent whatever its status is, so the
 * caller has to check it. Extending the `defaultRequestOptions` replaces all of them.
 *
 * Requests are cancelled by their `id`, which is global: a new request aborts the previous one with
 * the same `id`, also while its stream is being read, so two chats in the same page abort each
 * other unless each one passes its own `id` in the request options. To stop a stream without making
 * another request, cancel the reader of `response.body`.
 * @public
 */
export const aiChatEndpointAdapter = endpointAdapterFactory<AiChatRequest, Response>({
  endpoint: from => interpolate(`${getAiChatServiceUrl(from)}/{extraParams.instance}/agui`, from),
  httpClient: fetchRawHttpClient,
  requestMapper: aiChatRequestMapper,
  defaultRequestOptions: {
    id: 'ai-chat',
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
