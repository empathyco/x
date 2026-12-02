import type { RequestOptions } from '../http-clients/types'
import type { Mapper } from '../mappers/types'
import type {
  EndpointAdapterFactory,
  EndpointAdapterOptions,
  ExtendableEndpointAdapter,
} from './types'
import { deepMerge } from '@empathyco/x-utils'
import { fetchHttpClient } from '../http-clients/fetch.http-client'
import { identityMapper } from '../mappers/identity.mapper'
import { interpolate } from '../utils/interpolate'

/**
 * Factory to create {@link ExtendableEndpointAdapter | endpoint adapters} with the given
 * {@link EndpointAdapterOptions | options}.
 *
 * @param options - The {@link EndpointAdapterOptions | options} to create a new
 * {@link ExtendableEndpointAdapter} with.
 *
 * @returns A brand new {@link ExtendableEndpointAdapter} object.
 * @public
 */
export const endpointAdapterFactory: EndpointAdapterFactory = <Request, Response>(
  options: EndpointAdapterOptions<Request, Response>,
) => {
  const endpointAdapter: ExtendableEndpointAdapter<Request, Response> = async (
    request,
    { endpoint: requestEndpoint, ...requestOptions } = {},
  ) => {
    const {
      endpoint: rawEndpoint,
      httpClient = fetchHttpClient,
      requestMapper = identityMapper,
      responseMapper = identityMapper,
      defaultRequestOptions = {},
    }: EndpointAdapterOptions<Request, Response> = options

    const endpoint = getEndpoint(requestEndpoint ?? rawEndpoint, request)
    const requestParameters = requestMapper(request, { endpoint })

    return httpClient(
      endpoint,
      mergeRequestOptions(defaultRequestOptions, requestOptions, { parameters: requestParameters }),
    ).then(response => responseMapper(response, { endpoint, requestParameters }))
  }

  endpointAdapter.extends = <NewRequest, NewResponse>(
    extendedOptions: Partial<EndpointAdapterOptions<NewRequest, NewResponse>>,
  ) =>
    endpointAdapterFactory<NewRequest, NewResponse>({
      ...options,
      ...extendedOptions,
    } as EndpointAdapterOptions<NewRequest, NewResponse>)

  return endpointAdapter
}

/**
 * Deep merges the request options. The `signal` of the request properties is kept by reference,
 * as a deep merge would clone the `AbortSignal` into a plain object. The last signal wins.
 *
 * @param options - The request options to merge, from lower to higher priority.
 *
 * @returns The merged request options.
 * @internal
 */
function mergeRequestOptions(
  ...options: Omit<RequestOptions, 'endpoint'>[]
): Omit<RequestOptions, 'endpoint'> {
  let signal: AbortSignal | null | undefined
  const optionsWithoutSignal = options.map(option => {
    if (option.properties?.signal === undefined) {
      return option
    }
    const { signal: optionSignal, ...properties } = option.properties
    signal = optionSignal
    return { ...option, properties }
  })
  const mergedOptions: Omit<RequestOptions, 'endpoint'> = deepMerge({}, ...optionsWithoutSignal)
  if (signal !== undefined) {
    mergedOptions.properties = { ...mergedOptions.properties, signal }
  }
  return mergedOptions
}

/**
 * Returns an endpoint.
 *
 * @param endpoint - The endpoint to process.
 * @param request - The request object.
 *
 * @returns The endpoint.
 * @internal
 */
function getEndpoint<Request>(
  endpoint: string | Mapper<Request, string> | undefined,
  request: Request,
): string {
  if (!endpoint) {
    throw new Error('Tried to make a request without an endpoint')
  }

  return typeof endpoint === 'function'
    ? endpoint(request, {})
    : interpolate(endpoint, request as Record<string, unknown>)
}
