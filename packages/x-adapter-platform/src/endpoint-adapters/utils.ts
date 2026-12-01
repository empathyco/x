import type { ExtraParamsRequest } from '@empathyco/x-types'

/**
 * Gets the Search service URL for the given request.
 *
 * @param from - The request.
 *
 * @returns The service URL.
 *
 * @internal
 */
export function getSearchServiceUrl(from: ExtraParamsRequest): string {
  return from.extraParams?.env === 'test'
    ? 'https://search.internal.test.empathy.co'
    : 'https://api.{extraParams.env(.)}empathy.co/search/v1'
}

/**
 * Gets the Beacon service URL for the given request.
 *
 * @param from - The request.
 *
 * @returns The service URL.
 *
 * @internal
 */
export function getBeaconServiceUrl(from: ExtraParamsRequest): string {
  return from.extraParams?.env === 'test'
    ? 'https://beacon-api.internal.test.empathy.co'
    : 'https://api.{extraParams.env(.)}empathy.co'
}

/**
 * Gets the AI suggestions service URL for the given request.
 *
 * @param from - The request.
 *
 * @returns The service URL.
 *
 * @internal
 */
export function getAiSuggestionsServiceUrl(from: ExtraParamsRequest): string {
  if (from.extraParams?.env === 'test') {
    return 'https://questions.internal.test.empathy.co/suggestions'
  }
  if (from.extraParams?.env === 'staging') {
    return 'https://questions.staging.empathy.co/v1/suggestions'
  }
  return 'https://api.{extraParams.env(.)}empathy.co/v1/suggestions'
}

/**
 * Gets the AI chat agent service URL for the given request.
 *
 * @param from - The request.
 *
 * @returns The service URL. Any `env` points to the staging service.
 *
 * @internal
 */
export function getAiChatServiceUrl(from: ExtraParamsRequest): string {
  return from.extraParams?.env
    ? 'https://knowledge-engine-agent-retail.staging.empathy.co/open/agent/v1'
    : 'https://knowledge-engine-agent-retail.empathy.ai/open/agent/v1'
}

/**
 * Gets the Questions service URL for the given request.
 *
 * @param from - The request.
 *
 * @returns The service URL.
 *
 * @internal
 */
export function getQuestionsServiceUrl(from: ExtraParamsRequest): string {
  if (from.extraParams?.env === 'test') {
    return 'https://questions.internal.test.empathy.co'
  }
  if (from.extraParams?.env === 'staging') {
    return 'https://questions.staging.empathy.co/v1/questions'
  }
  return 'https://api.{extraParams.env(.)}empathy.co/questions'
}

/**
 * Gets the Tasks service URL for the given request.
 *
 * @param from - The request.
 *
 * @returns The service URL.
 *
 * @internal
 */
export function getTasksServiceUrl(from: ExtraParamsRequest): string {
  if (from.extraParams?.env === 'test') {
    return 'https://questions.internal.test.empathy.co'
  }
  if (from.extraParams?.env === 'staging') {
    return 'https://questions.staging.empathy.co/v1'
  }
  return 'https://api.{extraParams.env(.)}empathy.co/questions'
}

/**
 * Gets the Semantics service URL for the given request.
 *
 * @param from - The request.
 *
 * @returns The service URL.
 *
 * @internal
 */
export function getSemanticsServiceUrl(from: ExtraParamsRequest): string {
  return from.extraParams?.env === 'test'
    ? 'https://semantics-api.internal.test.empathy.co'
    : 'https://api.{extraParams.env(.)}empathy.co/semantics-api'
}

/**
 * Gets the Config service URL for the given request.
 *
 * @param from - The request.
 *
 * @returns The service URL.
 *
 * @internal
 */
export function getConfigServiceUrl(from: ExtraParamsRequest): string {
  return from.extraParams?.env === 'test'
    ? 'https://config-service.internal.test.empathy.co'
    : 'https://api.{extraParams.env(.)}empathy.co/config/v1'
}
