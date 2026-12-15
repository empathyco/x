import type {
  NamespacedWireCommit,
  NamespacedWireCommitWithoutPayload,
  NamespacedWireDispatch,
  NamespacedWiringData,
} from '../../wiring/namespaced-wiring.types'
import type { Wire } from '../../wiring/wiring.types'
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
 * user interacts again with the search box, instead of when a query is accepted, as the next queries are usually hidden at that point. As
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
 * Makes a wire run only when `requestOnlyWhenVisible` is disabled, so the next queries are
 * requested as usual. When it is enabled, they are requested when the placeholder group of the
 * results grid is visible or the search box is used.
 *
 * @param wire - The wire to filter.
 * @returns The filtered wire.
 */
const unlessRequestOnlyWhenVisible = <Payload>(wire: Wire<Payload>) =>
  filter(wire, ({ store }) => !store.state.x.nextQueries.config.requestOnlyWhenVisible)

/**
 * Makes a wire run only when `requestOnlyWhenVisible` is enabled.
 *
 * @param wire - The wire to filter.
 * @returns The filtered wire.
 */
const whenRequestOnlyWhenVisible = <Payload>(wire: Wire<Payload>) =>
  filter(wire, ({ store }) => store.state.x.nextQueries.config.requestOnlyWhenVisible)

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
    resetNextQueriesWire: unlessRequestOnlyWhenVisible(resetNextQueriesWire),
    setNextQueriesQuery: unlessRequestOnlyWhenVisible(setNextQueriesQuery),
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
    // With `requestOnlyWhenVisible`, the module query may belong to a previous search, so it is
    // reset to not request its next queries with the new related tags. They are requested with the
    // search query when the placeholder group, mounted again with the new related tags, is visible.
    resetNextQueriesWire: whenRequestOnlyWhenVisible(resetNextQueriesWire),
    resetNextQueriesQuery: whenRequestOnlyWhenVisible(resetNextQueriesQuery),
  },
  SessionHistoryQueriesChanged: {
    setSearchedQueries,
    // TODO setQueryFromLastHistoryQuery it has to be called only one time
    setQueryFromLastHistoryQueryWire: unlessRequestOnlyWhenVisible(
      setQueryFromLastHistoryQueryWire,
    ),
  },
  NextQueriesRequestUpdated: {
    fetchAndSaveNextQueriesWire,
  },
  ExtraParamsChanged: {
    setNextQueriesExtraParams,
  },
  NextQueryPreviewMountedHook: {
    fetchAndSaveNextQueryPreviewWire,
  },
  NextQueriesPlaceholderVisible: {
    setNextQueriesQuery,
  },
  UserAcceptedAQueryPreview: {
    setNextQueriesQueryFromPreview,
    setNextQueriesExtraParamsFromPreview,
  },
})
