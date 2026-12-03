import type { Store } from 'vuex'
import type { RootXStoreState } from '../../store/store.types'
import type {
  NamespacedWireCommit,
  NamespacedWireCommitWithoutPayload,
  NamespacedWireDispatch,
  NamespacedWiringData,
} from '../../wiring/namespaced-wiring.types'
import {
  namespacedWireCommit,
  namespacedWireCommitWithoutPayload,
  namespacedWireDispatch,
} from '../../wiring/namespaced-wires.factory'
import { filter } from '../../wiring/wires.operators'
import { createWiring } from '../../wiring/wiring.utils'

/**
 * `nextQueries` {@link XModuleName | XModule name}.
 *
 * @internal
 */
const moduleName = 'nextQueries'

/**
 * WireCommit for {@link NextQueriesXModule}.
 *
 * @internal
 */
const wireCommit: NamespacedWireCommit<typeof moduleName> = namespacedWireCommit(moduleName)

/**
 * WireCommitWithoutPayload for {@link NextQueriesXModule}.
 */
const wireCommitWithoutPayload: NamespacedWireCommitWithoutPayload<typeof moduleName> =
  namespacedWireCommitWithoutPayload(moduleName)

/**
 * WireDispatch for {@link NextQueriesXModule}.
 *
 * @internal
 */
const wireDispatch: NamespacedWireDispatch<typeof moduleName> = namespacedWireDispatch(moduleName)

/**
 * Sets the next queries state `query`.
 *
 * @public
 */
export const setNextQueriesQuery = wireCommit('setQuery')

/**
 * Sets the next-queries module query from the search box query sent in the event metadata. If
 * the search box is empty and `loadOnInit` is enabled, the last searched query is used instead.
 *
 * @remarks
 * Only when `requestOnlyWhenVisible` is enabled. Used to request the next queries only when the
 * user interacts again with the search box,
 * instead of when a query is accepted, as the next queries are usually hidden at that point. As
 * with the query suggestions, the next queries are not reset: if the query does not change, the
 * current next queries are kept, and if it changes, the new ones are requested.
 *
 * @public
 */
export const setNextQueriesQueryFromSearchBox = filter(
  wireCommit('setQuery', ({ metadata, state }) => {
    const searchBoxQuery = metadata.query as string
    return (
      searchBoxQuery || (state.config.loadOnInit ? (state.searchedQueries[0]?.query ?? '') : '')
    )
  }),
  ({ metadata, store }) =>
    store.state.x.nextQueries.config.requestOnlyWhenVisible && typeof metadata.query === 'string',
)

/**
 * Reset the next queries state `query`.
 *
 * @public
 */
export const resetNextQueriesQuery = wireCommit('setQuery', '')

/**
 * Sets the next queries state `relatedTags`.
 *
 * @public
 */
export const setNextQueriesRelatedTags = wireCommit('setRelatedTags')

/**
 * Sets the next queries state `query` with a selectedQueryPreview's query.
 *
 * @public
 */
export const setNextQueriesQueryFromPreview = wireCommit(
  'setParams',
  ({ eventPayload: { query } }) => query,
)

/**
 * Sets the next queries state `query` from url.
 *
 * @public
 */
const setUrlParams = wireDispatch('setUrlParams')

/**
 * Sets the next queries state `params`.
 *
 * @public
 */
export const setNextQueriesExtraParams = wireCommit('setParams')

/**
 * Sets the next queries state `params` with a selectedQueryPreview's extraParams.
 *
 * @public
 */
export const setNextQueriesExtraParamsFromPreview = wireCommit(
  'setParams',
  ({ eventPayload: { extraParams } }) => extraParams,
)

/**
 * Requests and stores the next queries.
 *
 * @public
 */
export const fetchAndSaveNextQueriesWire = wireDispatch('fetchAndSaveNextQueries')

/**
 * Sets the next queries state `query` with the last query in history queries.
 *
 * @public
 */
export const setQueryFromLastHistoryQueryWire = wireDispatch('setQueryFromLastHistoryQuery')

/**
 * Requests and store the next query preview results.
 *
 * @public
 */
export const fetchAndSaveNextQueryPreviewWire = wireDispatch(
  'fetchAndSaveNextQueryPreview',
  ({ eventPayload: query, metadata: { location } }: NamespacedWiringData<'nextQueries'>) => {
    return {
      query,
      location,
    }
  },
)

/**
 * Requests and stores the next query preview results when the preview is mounted, unless
 * `requestOnlyWhenVisible` is enabled (then they are requested once the preview is visible).
 *
 * @public
 */
export const fetchAndSaveNextQueryPreviewOnMountWire = filter(
  fetchAndSaveNextQueryPreviewWire,
  ({ store }) => !store.state.x.nextQueries.config.requestOnlyWhenVisible,
)

/**
 * Requests and stores the next query preview results when the preview becomes visible, if
 * `requestOnlyWhenVisible` is enabled and they have not been requested yet.
 *
 * @public
 */
export const fetchAndSaveVisibleNextQueryPreviewWire = filter<{
  query: string
  isVisible: boolean
}>(
  wireDispatch(
    'fetchAndSaveNextQueryPreview',
    ({ eventPayload: { query }, metadata: { location } }) => ({ query, location }),
  ),
  ({ eventPayload: { query, isVisible }, store }) => {
    const { config, resultsPreview, resultsPreviewStatus } = store.state.x.nextQueries
    return (
      config.requestOnlyWhenVisible &&
      isVisible &&
      !resultsPreview[query] &&
      !resultsPreviewStatus[query]
    )
  },
)

/**
 * Resets the next query preview results.
 *
 * @public
 */
export const resetResultsPreviewWire = wireCommitWithoutPayload('resetResultsPreview')

/**
 * Resets the next queries list to an empty array.
 *
 * @public
 */
export const resetNextQueriesWire = wireCommitWithoutPayload('resetNextQueries')

/**
 * Whether `requestOnlyWhenVisible` is disabled, so the next queries are requested as usual.
 *
 * @param wiringData - The wiring data.
 * @param wiringData.store - The store.
 * @returns True if `requestOnlyWhenVisible` is disabled.
 */
const isRequestOnlyWhenVisibleDisabled = ({ store }: { store: Store<RootXStoreState> }): boolean =>
  !store.state.x.nextQueries.config.requestOnlyWhenVisible

/**
 * Resets the next queries list when `requestOnlyWhenVisible` is disabled.
 *
 * @public
 */
export const resetNextQueriesWhenNotOnlyVisibleWire = filter(
  resetNextQueriesWire,
  isRequestOnlyWhenVisibleDisabled,
)

/**
 * Sets the next queries state `query` when `requestOnlyWhenVisible` is disabled.
 *
 * @public
 */
export const setNextQueriesQueryWhenNotOnlyVisible = filter(
  setNextQueriesQuery,
  isRequestOnlyWhenVisibleDisabled,
)

/**
 * Sets the next queries state `query` with the last query in history queries when
 * `requestOnlyWhenVisible` is disabled.
 *
 * @public
 */
export const setQueryFromLastHistoryQueryWhenNotOnlyVisibleWire = filter(
  setQueryFromLastHistoryQueryWire,
  isRequestOnlyWhenVisibleDisabled,
)

/**
 * Sets the next queries state `searchedQueries` with the list of history queries.
 *
 * @public
 */
export const setSearchedQueries = wireCommit('setSearchedQueries')

/**
 * Wiring configuration for the {@link NextQueriesXModule | next queries module}.
 *
 * @internal
 */
export const nextQueriesWiring = createWiring({
  ParamsLoadedFromUrl: {
    setUrlParams,
  },
  NextQueriesChanged: {
    resetResultsPreviewWire,
  },
  UserAcceptedAQuery: {
    resetNextQueriesWhenNotOnlyVisibleWire,
    setNextQueriesQueryWhenNotOnlyVisible,
  },
  UserFocusedSearchBox: {
    setNextQueriesQueryFromSearchBox,
  },
  UserClickedSearchBox: {
    setNextQueriesQueryFromSearchBox,
  },
  UserBrowsedToCategory: {
    resetNextQueriesWire,
    resetNextQueriesQuery,
  },
  SelectedRelatedTagsChanged: {
    setNextQueriesRelatedTags,
  },
  SessionHistoryQueriesChanged: {
    setSearchedQueries,
    // TODO setQueryFromLastHistoryQuery it has to be called only one time
    setQueryFromLastHistoryQueryWhenNotOnlyVisibleWire,
  },
  NextQueriesRequestUpdated: {
    fetchAndSaveNextQueriesWire,
  },
  ExtraParamsChanged: {
    setNextQueriesExtraParams,
  },
  NextQueryPreviewMountedHook: {
    fetchAndSaveNextQueryPreviewOnMountWire,
  },
  NextQueryPreviewVisibilityChanged: {
    fetchAndSaveVisibleNextQueryPreviewWire,
  },
  NextQueriesPlaceholderVisible: {
    setNextQueriesQuery,
  },
  UserAcceptedAQueryPreview: {
    setNextQueriesQueryFromPreview,
    setNextQueriesExtraParamsFromPreview,
  },
})
