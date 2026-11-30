import type { NamespacedWireCommit } from '../../wiring/namespaced-wiring.types'
import {
  namespacedWireCommit,
  namespacedWireDispatch,
  namespacedWireDispatchWithoutPayload,
} from '../../wiring/namespaced-wires.factory'
import { namespacedDebounce } from '../../wiring/namespaced-wires.operators'
import { createWiring } from '../../wiring/wiring.utils'

/**
 * `querySuggestions` {@link XModuleName | XModule name}.
 *
 * @internal
 */
const moduleName = 'querySuggestions'

/**
 * WireCommit for {@link QuerySuggestionsXModule}.
 *
 * @internal
 */
const wireCommit: NamespacedWireCommit<typeof moduleName> = namespacedWireCommit(moduleName)

/**
 * WireDispatchWithoutPayload for {@link QuerySuggestionsXModule}.
 *
 * @internal
 */
const wireDispatchWithoutPayload = namespacedWireDispatchWithoutPayload(moduleName)

/**
 * WireDispatch for {@link QuerySuggestionsXModule}.
 *
 * @internal
 */
const wireDispatch = namespacedWireDispatch(moduleName)

/**
 * Sets the query-suggestions module query.
 *
 * @public
 */
export const setQuerySuggestionsQuery = wireCommit('setQuery')

/**
 * Sets the query-suggestions module query from a selectedQueryPreview's query.
 *
 * @public
 */
export const setQuerySuggestionsQueryFromPreview = wireCommit(
  'setQuery',
  ({ eventPayload: { query } }) => query,
)

/**
 * Sets the query-suggestions module params from a selectedQueryPreview's extraParams.
 *
 * @public
 */
export const setQuerySuggestionsExtraParamsFromPreview = wireCommit(
  'setParams',
  ({ eventPayload: { extraParams } }) => extraParams,
)

/**
 * Sets the query suggestions state `params`.
 *
 * @public
 */
export const setQuerySuggestionsExtraParams = wireCommit('setParams')

/**
 * Sets the query suggestions state `searchedQueries` with the list of history queries.
 *
 * @public
 */
export const setSearchedQueriesInSuggestions = wireCommit('setSearchedQueries')

/**
 * Sets the query-suggestions module pending query, without changing the module query, so no
 * suggestions are requested.
 *
 * @public
 */
export const setQuerySuggestionsPendingQuery = wireCommit('setPendingQuery')

/**
 * Sets the query-suggestions module query from its pending query.
 *
 * @remarks
 * Used to request the query suggestions only when the user interacts again with the search box,
 * instead of when a query is accepted, as the suggestions are usually hidden at that point.
 *
 * @public
 */
export const setQuerySuggestionsQueryFromPendingQuery = wireCommit(
  'setQuery',
  ({ state }) => state.pendingQuery,
)

/**
 * Clears the query-suggestions module query.
 *
 * @public
 */
export const clearQuerySuggestionsQuery = wireCommit('setQuery', '')

/**
 * Sets the query-suggestions state `query` from url.
 *
 * @public
 */
const setUrlParams = wireDispatch('setUrlParams')

/**
 * Requests and stores a new set of query suggestions for the query.
 *
 * @public
 */
export const fetchAndSaveSuggestionsWire = wireDispatch('fetchAndSaveSuggestions')

/**
 * Cancels the {@link QuerySuggestionsActions.fetchAndSaveSuggestions} request promise.
 *
 * @public
 */
export const cancelFetchAndSaveSuggestionsWire = wireDispatchWithoutPayload(
  'cancelFetchAndSaveSuggestions',
)

/**
 * Debounce function for the module.
 */
const moduleDebounce = namespacedDebounce(moduleName)

/**
 * QuerySuggestions wiring.
 *
 * @internal
 */
export const querySuggestionsWiring = createWiring({
  ParamsLoadedFromUrl: {
    setUrlParams,
  },
  UserIsTypingAQuery: {
    setQuerySuggestionsPendingQuery,
    setQuerySuggestionsQueryDebounce: moduleDebounce(
      setQuerySuggestionsQuery,
      ({ state }) => state.config.debounceInMs,
      { cancelOn: ['UserAcceptedAQuery', 'UserBlurredSearchBox'] },
    ),
  },
  UserAcceptedAQuery: {
    setQuerySuggestionsPendingQuery,
  },
  UserFocusedSearchBox: {
    setQuerySuggestionsQueryFromPendingQuery,
  },
  UserClickedSearchBox: {
    setQuerySuggestionsQueryFromPendingQuery,
  },
  UserClearedQuery: {
    clearQuerySuggestionsQuery,
    cancelFetchAndSaveSuggestionsWire,
  },
  UserBrowsedToCategory: {
    clearQuerySuggestionsQuery,
    cancelFetchAndSaveSuggestionsWire,
  },
  QuerySuggestionsRequestUpdated: {
    fetchAndSaveSuggestionsWire,
  },
  ExtraParamsChanged: {
    setQuerySuggestionsExtraParams,
  },
  UserClickedCloseX: {
    clearQuerySuggestionsQuery,
  },
  UserClickedOutOfMainModal: {
    clearQuerySuggestionsQuery,
  },
  UserAcceptedAQueryPreview: {
    setQuerySuggestionsQueryFromPreview,
    setQuerySuggestionsExtraParamsFromPreview,
  },
  QueryPreviewUnselected: {
    setQuerySuggestionsExtraParams,
  },
  SessionHistoryQueriesChanged: {
    setSearchedQueriesInSuggestions,
  },
})
