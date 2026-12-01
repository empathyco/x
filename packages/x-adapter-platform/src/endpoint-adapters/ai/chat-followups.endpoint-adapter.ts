import type { HttpClient } from '@empathyco/x-adapter'
import type { AiChatFollowupsRequest, AiChatFollowupsResponse } from '@empathyco/x-types'
import { endpointAdapterFactory, fetchHttpClient, interpolate } from '@empathyco/x-adapter'
import { isObject } from '@empathyco/x-utils'
import { aiChatFollowupsRequestMapper, aiChatFollowupsResponseMapper } from '../../mappers'
import { getAiChatServiceUrl } from '../utils'

/**
 * The follow-ups are optional, so any failed request resolves to an empty response.
 *
 * @param endpoint - The endpoint to make the request to.
 * @param options - The request options.
 * @returns The response of the API, or an empty object if there is no valid one.
 */
const optionalResponseHttpClient: HttpClient = async (endpoint, options) =>
  fetchHttpClient(endpoint, options).then(
    response => (isObject(response) ? response : {}),
    () => ({}),
  )

/**
 * Default adapter for the AI chat follow-ups endpoint.
 *
 * @remarks Any error of the request resolves to an empty list of follow-ups. Extending the
 * `httpClient` replaces this behaviour.
 *
 * A new request aborts the previous one with the same `id`, which is global. The aborted one also
 * resolves to `{ followups: [] }`, which cannot be told apart from a conversation without
 * suggestions, so callers must discard the responses of a conversation that is no longer the current
 * one.
 * @public
 */
export const aiChatFollowupsEndpointAdapter = endpointAdapterFactory<
  AiChatFollowupsRequest,
  AiChatFollowupsResponse
>({
  endpoint: from =>
    interpolate(`${getAiChatServiceUrl(from)}/{extraParams.instance}/suggestions/followup`, from),
  httpClient: optionalResponseHttpClient,
  requestMapper: aiChatFollowupsRequestMapper,
  responseMapper: aiChatFollowupsResponseMapper,
  defaultRequestOptions: {
    id: 'ai-chat-followups',
    sendParamsInBody: true,
    properties: {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    },
  },
})
