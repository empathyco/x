import type { Filter, HistoryQuery } from '@empathyco/x-types'
import type { UrlParams } from '../../types'
import type { WirePayload } from '../../wiring'
import type { QueryPreviewInfo } from '../queries-preview/store/types'
import type { InternalSearchRequest } from './types'
import { addDefaultFilters, areFiltersDifferent, createRawFilters } from '../../utils'
import {
  createWiring,
  filter,
  filterTruthyPayload,
  namespacedWireCommit,
  namespacedWireCommitWithoutPayload,
  namespacedWireDispatch,
  namespacedWireDispatchWithoutPayload,
} from '../../wiring'

/**
 * `search` {@link XModuleName | XModule name}.
 *
 * @internal
 */
const moduleName = 'search'

/**
 * WireCommit for {@link SearchXModule}.
 *
 * @internal
 */
const wireCommit = namespacedWireCommit(moduleName)

/**
 * WireCommit without Payload for {@link SearchXModule}.
 *
 * @internal
 */
const wireCommitWithoutPayload = namespacedWireCommitWithoutPayload(moduleName)

/**
 * WireDispatch for {@link SearchXModule}.
 *
 * @internal
 */
const wireDispatch = namespacedWireDispatch(moduleName)

/**
 * WireDispatchWithoutPayload for {@link SearchXModule}.
 *
 * @internal
 */
const wireDispatchWithoutPayload = namespacedWireDispatchWithoutPayload(moduleName)

/**
 * Cancels the {@link SearchActions.fetchAndSaveSearchResponse} request promise.
 *
 * @public
 */
export const cancelFetchAndSaveSearchResponseWire = wireDispatchWithoutPayload(
  'cancelFetchAndSaveSearchResponse',
)

/**
 * Sets the search state `origin`.
 *
 * @public
 */
export const saveOriginWire = wireDispatch('saveOrigin', ({ metadata }) => metadata)

/**
 * Requests and stores the search response.
 *
 * @public
 */
export const fetchAndSaveSearchResponseWire = wireDispatch('fetchAndSaveSearchResponse')

/**
 * Resets the search state `spellcheckedQuery` to its initial value, an empty string.
 *
 * @public
 */
export const resetSpellcheckQuery = wireCommit('setSpellcheck', '')

/**
 * Sets the search state `relatedTags`.
 *
 * @public
 */
export const setRelatedTags = wireCommit('setRelatedTags')

/**
 * Sets the search state `query`.
 *
 * @public
 */
export const setSearchQuery = wireCommit('setQuery')

/**
 * Clears the search state `query`.
 *
 * @public
 */
export const clearSearchQuery = wireCommit('setQuery', '')

/**
 * Sets the search state `selectedFilters`.
 *
 * @public
 */
export const setSelectedFilters = wireCommit('setSelectedFilters')

/**
 * Sets the search state `selectedFilters` with the filters selected for the request, only when they
 * are different from the ones of the search. The search can already have them (from the URL, a
 * query preview or a history query) before the facets module selects them, for example when the
 * facets module is registered later: committing them again would repeat the search. The filters
 * dropped by a request without results (`fromNoResultsWithFilters`) are not set again either.
 *
 * @public
 */
export const setSelectedFiltersIfDifferent = filter<Filter[]>(
  wireCommit('setSelectedFilters', ({ eventPayload, state }) =>
    addDefaultFilters(eventPayload as Filter[], state.config.defaultFilters),
  ),
  ({ eventPayload, store }) => {
    const { selectedFilters, fromNoResultsWithFilters, noResultsFilters, config } =
      store.state.x.search
    const filters = addDefaultFilters(eventPayload, config.defaultFilters)
    if (fromNoResultsWithFilters && !areFiltersDifferent(filters, noResultsFilters)) {
      return false
    }
    return areFiltersDifferent(Object.values(selectedFilters).flat(), filters)
  },
)

/**
 * Sets the search state `sort`.
 *
 * @public
 */
export const setSort = wireCommit('setSort')

/**
 * Sets the search state `query`.
 *
 * @public
 */
export const setUrlParams = wireDispatch('setUrlParams')

/**
 * Sets the search state `catalogSection`.
 *
 * @public
 */
export const setCatalogSection = wireCommit('setCatalogSection')

/**
 * Resets the search state `catalogSection` to an empty value, so the request sends the configured
 * default catalog section instead of the selected one.
 *
 * @public
 */
export const resetCatalogSection = wireCommit('setCatalogSection', '')

/**
 * Sets the search state `selectedFilters` with the filters loaded from the URL, and the
 * `defaultFilters` of the facets without filters, so the first search already has them, without
 * waiting for the facets module to select them.
 *
 * @public
 */
export const setSearchSelectedFiltersFromUrl = wireCommit(
  'setSelectedFilters',
  ({ eventPayload, state }) =>
    addDefaultFilters(
      createRawFilters((eventPayload as UrlParams).filter),
      state.config.defaultFilters,
    ),
)

/**
 * Sets the search state `catalogSection` with the one loaded from the URL. The `catalogSection`
 * URL param is optional, so an empty value means no section was provided, and the current
 * selection is kept by setting `undefined`.
 *
 * @public
 */
export const setCatalogSectionFromUrl = wireCommit(
  'setCatalogSection',
  ({ eventPayload }: WirePayload<UrlParams>) => eventPayload.catalogSection || undefined,
)

/**
 * Sets the search state `page`.
 *
 * @public
 */
export const setSearchPage = wireCommit('setPage')

/**
 * Sets the search state `params`.
 *
 * @public
 */
export const setSearchExtraParams = wireCommit('setParams')

/**
 * Resets the search state to reload the current search.
 *
 * @public
 */
export const resetStateForReloadWire = wireCommitWithoutPayload('resetStateForReload')

/**
 * Resets the search state `isNoResults`.
 *
 * @public
 */
export const resetIsNoResults = wireCommit('setIsNoResults', false)

/**
 * Resets the search state `fromNoResultsWithFilters`.
 *
 * @public
 */
export const resetFromNoResultsWithFilters = wireCommit('setFromNoResultsWithFilters', false)

/**
 * Increases the current search state `page` by one.
 *
 * @public
 */
export const increasePageAppendingResultsWire = wireDispatchWithoutPayload(
  'increasePageAppendingResults',
)

/**
 * Resets the search state `isAppendingResults`.
 *
 * @public
 */
export const resetAppending = wireCommit('setIsAppendResults', false)

/**
 * Resets the {@link SearchGetters.request} parameters when refining request and before the actual
 * request is launched.
 *
 * @public
 */
export const resetRequestOnRefinementWire = wireDispatch(
  'resetRequestOnRefinement',
  ({ eventPayload: newRequest, metadata: { oldValue } }: WirePayload<InternalSearchRequest>) => ({
    newRequest,
    oldRequest: oldValue as InternalSearchRequest,
  }),
)

/**
 * Resets the search state when the request is changed to null. See the
 * {@link SearchXStoreModule} for details.
 *
 * @public
 */
export const resetStateIfNoRequestWire = filterTruthyPayload<InternalSearchRequest | null>(
  wireCommitWithoutPayload('resetState'),
)

/**
 * Sets the search state `query` with the selectedQueryPreview's query.
 *
 * @public
 */
export const setSearchQueryFromPreview = wireCommit(
  'setQuery',
  ({ eventPayload: { query } }) => query,
)

/**
 * Sets the search state `params` with the selectedQueryPreview's extraParams.
 *
 * @public
 */
export const setSearchExtraParamsFromPreview = wireCommit(
  'setParams',
  ({ eventPayload: { extraParams } }) => extraParams,
)

/**
 * Sets the search state `selectedFilters` with the selectedQueryPreview's filters.
 *
 * @public
 */
export const setSearchSelectedFiltersFromPreview = wireCommit(
  'setSelectedFilters',
  ({ eventPayload, state }) => {
    const { filters } = eventPayload as QueryPreviewInfo
    return addDefaultFilters(filters ? createRawFilters(filters) : [], state.config.defaultFilters)
  },
)

/**
 * Sets the search state `selectedFilters` with a selectedHistoryQuery's filters.
 *
 * @public
 */
export const setSearchSelectedFiltersFromHistoryQuery = wireCommit(
  'setSelectedFilters',
  ({ eventPayload, state }) =>
    addDefaultFilters(
      (eventPayload as HistoryQuery).selectedFilters ?? [],
      state.config.defaultFilters,
    ),
)

/**
 * Search wiring.
 *
 * @internal
 */
export const searchWiring = createWiring({
  ParamsLoadedFromUrl: {
    setUrlParams,
    saveOriginWire,
    setCatalogSectionFromUrl,
    setSearchSelectedFiltersFromUrl,
  },
  UserAcceptedAQuery: {
    setSearchQuery,
    saveOriginWire,
  },
  UserAcceptedSpellcheckQuery: {
    resetSpellcheckQuery,
  },
  UserClearedQuery: {
    setSearchQuery,
    cancelFetchAndSaveSearchResponseWire,
    resetFromNoResultsWithFilters,
    resetIsNoResults,
    resetCatalogSection,
  },
  UserSelectedACatalogSection: {
    setCatalogSection,
  },
  UserClickedASort: {
    setSort,
  },
  UserPickedARelatedTag: {
    saveOriginWire,
  },
  UserReachedResultsListEnd: {
    increasePageAppendingResultsWire,
  },
  SearchRequestUpdated: {
    resetStateIfNoRequestWire,
    fetchAndSaveSearchResponseWire,
  },
  SearchRequestChanged: {
    resetRequestOnRefinementWire,
  },
  SelectedRelatedTagsChanged: {
    setRelatedTags,
  },
  SelectedFiltersForRequestChanged: {
    setSelectedFilters: setSelectedFiltersIfDifferent,
  },
  ResultsChanged: {
    resetAppending,
  },
  ReloadSearchRequested: {
    resetStateForReloadWire,
  },
  SelectedSortProvided: {
    setSort,
  },
  ExtraParamsChanged: {
    setSearchExtraParams,
  },
  UserClickedCloseX: {
    clearSearchQuery,
    resetCatalogSection,
  },
  UserClickedOutOfMainModal: {
    clearSearchQuery,
  },
  UserBrowsedToCategory: {
    clearSearchQuery,
    resetCatalogSection,
  },
  UserAcceptedAQueryPreview: {
    setSearchQueryFromPreview,
    setSearchExtraParamsFromPreview,
    setSearchSelectedFiltersFromPreview,
    saveOriginWire,
  },
  QueryPreviewUnselected: {
    setSearchExtraParams,
  },
  UserSelectedAHistoryQuery: {
    setSearchSelectedFiltersFromHistoryQuery,
  },
  UserSelectedAPage: {
    setSearchPage,
    resetAppending,
  },
})
