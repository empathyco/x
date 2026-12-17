import type { Dictionary } from '@empathyco/x-utils'
import { objectFilter } from '@empathyco/x-utils'
import { createRawFilters } from '../../utils/filters'
import { namespacedWireCommit } from '../../wiring/namespaced-wires.factory'
import { createWireFromFunction } from '../../wiring/wires.factory'
import { createWiring } from '../../wiring/wiring.utils'

/**
 * WireCommit for {@link UrlXModule}.
 *
 * @internal
 */
const wireCommit = namespacedWireCommit('url')

/**
 * Sets the {@link RelatedTag | related tags }.
 *
 * @public
 */
export const setUrlRelatedTags = wireCommit('setRelatedTags')

/**
 * Sets the related prompt of the URL module.
 *
 * @public
 */
export const setUrlPrompt = wireCommit('setPrompt')

/**
 * Sets the query of the url module.
 *
 * @public
 */
export const setUrlQuery = wireCommit('setQuery')

/**
 * Sets to empathy string the query of the url module.
 *
 * @public
 */
export const resetUrlQuery = wireCommit('setQuery', '')

/**
 * Sets the url state `query` with a selectedQueryPreview's query.
 *
 * @public
 */
export const setUrlQueryFromPreview = wireCommit('setQuery', ({ eventPayload: { query } }) => query)

/**
 * Sets the page of the url module.
 *
 * @public
 */
export const setUrlPage = wireCommit('setPage')

/**
 * Sets the sort of the url module.
 *
 * @public
 */
export const setUrlSort = wireCommit('setSort')

/**
 * Sets the extra params of the url module.
 *
 * @public
 */
export const setParams = wireCommit('setParams')

/**
 * Sets the extra params of the url module, except the params of the selected segment. The
 * segment params come from the selected segment and are not stored in the URL as extra params.
 *
 * @public
 */
export const setUrlExtraParams = createWireFromFunction<Dictionary<unknown>>(
  ({ eventPayload, store }) => {
    const segmentParams = store.state.x.extraParams?.segmentParams ?? {}
    store.commit(
      'x/url/setParams',
      objectFilter(eventPayload, key => !(key in segmentParams)),
    )
  },
)

/**
 * Sets the extra params of the url module from a selectedQueryPreview's extraParams.
 *
 * @public
 */
export const setUrlParamsFromPreview = wireCommit(
  'setParams',
  ({ eventPayload: { extraParams } }) => extraParams,
)

/**
 * Sets the filters of the url module from a selectedQueryPreview's filters.
 *
 * @public
 */
export const setUrlSelectedFiltersFromPreview = wireCommit(
  'setFilters',
  ({ eventPayload: { filters } }) => (filters ? createRawFilters(filters) : []),
)

/**
 * Sets the scroll of the url module.
 *
 * @public
 */
export const setUrlScroll = wireCommit('setScroll')

/**
 * Sets the catalog section of the url module.
 *
 * @public
 */
export const setUrlCatalogSection = wireCommit('setCatalogSection')

/**
 * Resets the catalog section of the url module.
 *
 * @public
 */
export const resetUrlCatalogSection = wireCommit('setCatalogSection', '')

/**
 * Sets the browseCategory of the url module.
 *
 * @public
 */
export const resetUrlBrowseCategory = wireCommit('setBrowseCategory', {
  browseField: '',
  browseValue: '',
})

/**
 * Sets the browseCategory of the url module.
 *
 * @public
 */
export const setUrlBrowseCategory = wireCommit('setBrowseCategory')

/**
 * Sets the initial provided extra params.
 *
 * @public
 */
export const setInitialExtraParams = wireCommit('setInitialExtraParams')

/**
 * Sets the filters of the url module.
 *
 * @public
 */
export const setUrlFilters = wireCommit('setFilters')

/**
 * Sets the filters of the url module from a selected browse category filters.
 *
 * @public
 */
export const setUrlSelectedFiltersFromBrowse = wireCommit(
  'setFilters',
  ({ eventPayload: { browseFilters } }) => (browseFilters ? createRawFilters(browseFilters) : []),
)

/**
 * Wiring configuration for the {@link UrlXModule | url module}.
 *
 * @internal
 */
export const urlWiring = createWiring({
  ParamsLoadedFromUrl: {
    setParams,
  },
  UserAcceptedAQuery: {
    setUrlQuery,
    resetUrlBrowseCategory,
  },
  UserAcceptedAQueryPreview: {
    setUrlQueryFromPreview,
    setUrlParamsFromPreview,
    setUrlSelectedFiltersFromPreview,
  },
  UserClearedQuery: {
    setUrlQuery,
    resetUrlCatalogSection,
  },
  SelectedRelatedTagsChanged: {
    setUrlRelatedTags,
  },
  SelectedRelatedPromptChanged: {
    setUrlPrompt,
  },
  SelectedFiltersForRequestChanged: {
    setUrlFilters,
  },
  PageChanged: {
    setUrlPage,
  },
  SortChanged: {
    setUrlSort,
  },
  ExtraParamsChanged: {
    // Same key as before, so the instances that override or disable it keep working.
    setParams: setUrlExtraParams,
  },
  ExtraParamsInitialized: {
    setInitialExtraParams,
  },
  UserScrolledToElement: {
    setUrlScroll,
  },
  UserBrowsedToCategory: {
    setUrlBrowseCategory,
    setUrlSelectedFiltersFromBrowse,
    resetUrlQuery,
    resetUrlCatalogSection,
  },
  UserSelectedACatalogSection: {
    setUrlCatalogSection,
  },
  UserClickedCloseX: {
    resetUrlBrowseCategory,
    resetUrlCatalogSection,
  },
  UserClickedOpenX: {
    resetUrlBrowseCategory,
  },
  SelectedBrowseSortProvided: {
    setUrlSort,
  },
  UserClickedABrowseSort: {
    setUrlSort,
  },
  UserSelectedABrowsePage: {
    setUrlPage,
  },
})
