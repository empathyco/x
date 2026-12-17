import type {
  Banner,
  Facet,
  Filter,
  PartialResult,
  Promoted,
  Redirection,
  RelatedTag,
  Result,
  SearchRequest,
  SearchResponse,
  Sort,
  Stats,
  TaggingRequest,
} from '@empathyco/x-types'
import type { Dictionary } from '@empathyco/x-utils'
import type { StatusMutations, StatusState, XActionContext, XStoreModule } from '../../../store'
import type { ConfigMutations } from '../../../store/utils/config-store.utils'
import type { QueryMutations, QueryState } from '../../../store/utils/query.utils'
import type { QueryOrigin, QueryOriginInit, UrlParams } from '../../../types'
import type { SearchConfig } from '../config.types'
import type { InternalSearchRequest, Segment, WatchedInternalSearchRequest } from '../types'

/**
 * Search store state.
 *
 * @public
 */
export interface SearchState extends StatusState, QueryState {
  /** The list of the banners, related to the `query` property of the state. */
  banners: Banner[]
  /**
   * The id of the catalog section selected for the current search, either by the user or loaded
   * from the URL. It is `undefined` when no section has been provided, so the
   * {@link SearchGetters.request} can fall back to the extra params and, finally, to the
   * {@link SearchConfig.defaultCatalogSection}.
   */
  catalogSection: string | undefined
  /** The configuration of the search module. */
  config: SearchConfig
  /** The list of the facets, related to the `query` property of the state. */
  facets: Facet[]
  /** A flag to indicate if new results are append to the current instead of replacing them. */
  isAppendResults: boolean
  /**
   * Flag indicating that the search in progress is the one of the `noResultsFallback`, so it is
   * not applied again.
   */
  isNoResultsFallback: boolean
  /** Flag indicating if there is a no results situation. */
  isNoResults: boolean
  /** Flag indicating if there is a no results situation with filters selected. */
  fromNoResultsWithFilters: boolean
  /** The origin property of the request. */
  origin: QueryOrigin | null
  /** The current page of the request. */
  page: number
  /** The extra params property of the state. */
  params: Dictionary<unknown>
  /** The list of the partial results, related to the `query` property of the state. */
  partialResults: PartialResult[]
  /** The list of the promoted, related to the `query` property of the state. */
  promoteds: Promoted[]
  /** The query tagging used to track the search events. */
  queryTagging: TaggingRequest
  /** The redirections associated to the `query`. */
  redirections: Redirection[]
  /** The list of the related tags, related to the `query` property of the state. */
  relatedTags: RelatedTag[]
  /** The list of the results, related to the `query` property of the state. */
  results: Result[]
  /** The segments to choose from, provided with the `SegmentsProvided` event. */
  segments: Segment[]
  /**
   * The id of the selected segment, or `undefined` when none is selected. The segment is only
   * applied while it is in {@link SearchState.segments}.
   */
  selectedSegmentId: string | undefined
  /**
   * The dictionary of selected filters, used to perform the search request.
   * The key is the facet id, and the value the list of filters for that facet.
   */
  selectedFilters: Dictionary<Filter[]>
  /** The way of ordering the results. */
  sort: Sort
  /** The spellcheckedQuery property of the state. */
  spellcheckedQuery: string
  /** The stats of the results. */
  stats: Stats
  /** The total number of results, related to the `query` property of the state. */
  totalResults: number
}

/**
 * Search store getters.
 *
 * @public
 */
export interface SearchGetters {
  /**
   * The adapter request object for retrieving the results, or null if there is no
   * valid data to create a request.
   */
  request: InternalSearchRequest | null
  /** The combination of the query and the selected related tags. */
  query: string
  /**
   * The selected segment, or `null` when none is selected or the selected id is not in
   * {@link SearchState.segments}.
   */
  selectedSegment: Segment | null
}

/**
 * Search store mutations.
 *
 * @public
 */
export interface SearchMutations
  extends StatusMutations, QueryMutations, ConfigMutations<SearchState> {
  /**
   * Append the results to the results state.
   *
   * @param results - Results array.
   */
  appendResults: (results: Result[]) => void
  /**
   * Resets the "resettable" part of the Search state to the initial state. See the
   * {@link SearchXStoreModule} for details.
   */
  resetState: () => void
  /**
   * Resets the "resettable" part of the Search state like {@link SearchMutations.resetState} but
   * maintains the values required to perform the search request again.
   */
  resetStateForReload: () => void
  /**
   * Sets the banners of the module.
   *
   * @param banners - The new banners to save to the state.
   */
  setBanners: (banners: Banner[]) => void
  /**
   * Sets the id of the selected catalog section.
   *
   * @param catalogSection - The new catalog section id, or `undefined` when no section has been
   * provided, to fall back to the extra params and the default catalog section.
   */
  setCatalogSection: (catalogSection: string | undefined) => void
  /**
   * Sets the segments to choose from.
   *
   * @param segments - The new segments.
   */
  setSegments: (segments: Segment[]) => void
  /**
   * Sets the id of the selected segment.
   *
   * @param segmentId - The id of the selected segment, or `undefined` to select none.
   */
  setSelectedSegmentId: (segmentId: string | undefined) => void
  /**
   * Sets the facets of the module.
   *
   * @param facets - The new facets to save to the state.
   */
  setFacets: (facets: Facet[]) => void
  /**
   * Set the `isAppendResuls` flag value.
   *
   * @param isAppendResults - The new flag value.
   */
  setIsAppendResults: (isAppendResults: boolean) => void
  /**
   * Sets the `isNoResultsFallback` flag value.
   *
   * @param isNoResultsFallback - The new flag value.
   */
  setIsNoResultsFallback: (isNoResultsFallback: boolean) => void
  /**
   * Sets the `isNoResults` flag value.
   *
   * @param isNoResults - The new flag value.
   */
  setIsNoResults: (isNoResults: boolean) => void
  /**
   * Sets the `fromNoResultsWithFilters` flag value.
   *
   * @param fromNoResultsWithFilters - The new flag value.
   */
  setFromNoResultsWithFilters: (fromNoResultsWithFilters: boolean) => void
  /**
   * Sets the origin of the module.
   *
   * @param origin - The new origin.
   */
  setOrigin: (origin: QueryOrigin | undefined | null) => void
  /**
   * Sets the page of the module.
   *
   * @param page - The new page.
   */
  setPage: (page: number) => void
  /**
   * Sets the extra params of the module.
   *
   * @param params - The new extra params.
   */
  setParams: (params: Dictionary<unknown>) => void
  /**
   * Sets the partial results of the module.
   *
   * @param partialResults - The new partial results to save to the state.
   */
  setPartialResults: (partialResults: PartialResult[]) => void
  /**
   * Sets the promoteds of the module.
   *
   * @param promoteds - The new promoted to save to the state.
   */
  setPromoteds: (promoteds: Promoted[]) => void
  /**
   * Sets the query tagging of the module, which is used to track the query.
   *
   * @param queryTagging - The new query tagging object to save to the state.
   */
  setQueryTagging: (queryTagging: TaggingRequest) => void
  /**
   * Sets the redirection of the module.
   *
   * @param redirections - The redirections to store.
   */
  setRedirections: (redirections: Redirection[]) => void
  /**
   * Sets the related tags of the module.
   *
   * @param relatedTags - The new related tags to save to the state.
   */
  setRelatedTags: (relatedTags: RelatedTag[]) => void
  /**
   * Sets the results of the module.
   *
   * @param results - The new results to save to the state.
   */
  setResults: (results: Result[]) => void
  /**
   * Sets the selected filters of the module.
   *
   * @param selectedFilters - The new selected filters to save to the state.
   */
  setSelectedFilters: (selectedFilters: Filter[]) => void
  /**
   * Sets the selected sort option of the module.
   *
   * @param sort - The new sort.
   */
  setSort: (sort: Sort) => void
  /**
   * Sets the spellcheckedQuery of the module.
   *
   * @param spellcheckedQuery - The new spellcheck string to save to the state.
   */
  setSpellcheck: (spellcheckedQuery: string) => void
  /**
   * Sets the stats of the module.
   *
   * @param stats - The new stats to save to the state.
   */
  setStats: (stats: Stats) => void
  /**
   * Sets the total results of the module.
   *
   * @param totalResults - The new total results to save to the state.
   */
  setTotalResults: (totalResults: number) => void
  /**
   * Updates a result with new fields.
   *
   * @param result - A result containing at least an id, and the properties to modify.
   */
  updateResult: (result: Partial<Result> & Pick<Result, 'id'>) => void
}

/**
 * Search store actions.
 *
 * @public
 */
export interface SearchActions {
  /**
   * Batches state resets in a single action after {@link SearchGetters.request} parameters update.
   *
   * @param watchedRequest - The watched internal search request object.
   */
  resetRequestOnRefinement: (watchedRequest: WatchedInternalSearchRequest) => void
  /**
   * Cancels / interrupt {@link SearchActions.fetchAndSaveSearchResponse} synchronous promise.
   */
  cancelFetchAndSaveSearchResponse: () => void
  /**
   * Fetches a new search response and stores them in the module state.
   */
  fetchAndSaveSearchResponse: (request: InternalSearchRequest | null) => void
  /**
   * Fetches the search response and returns them.
   *
   * @returns The new search response.
   */
  fetchSearchResponse: (request: SearchRequest) => SearchResponse
  /**
   * Checks if there are more pages of results to load. If there are, then increases the page
   * number in state and set to `true` the {@link SearchState.isAppendResults} flag.
   *
   * @remarks This action is to implement the infinite scroll behaviour. To increase the page
   * for other purposes, please use the {@link SearchMutations.setPage} mutation.
   */
  increasePageAppendingResults: () => void
  /**
   * Checks if the url has params on it and then updates the state with these values.
   *
   * @param urlParams - List of params from the url.
   */
  setUrlParams: (urlParams: UrlParams) => void
  /**
   * Creates a {@link QueryOrigin} and saves it.
   *
   * @param originInit - The object to create the origin with.
   */
  saveOrigin: (originInit: QueryOriginInit) => void
  /**
   * Saves the {@link @empathyco/x-types#SearchResponse}.
   *
   * @param response - The {@link @empathyco/x-types#SearchResponse} to save.
   */
  saveSearchResponse: (response: SearchResponse) => void
}

/**
 * Search type safe store module.
 *
 * @public
 */
export type SearchXStoreModule = XStoreModule<
  SearchState,
  SearchGetters,
  SearchMutations,
  SearchActions
>

/**
 * Alias type for actions context of the {@link SearchXStoreModule}.
 *
 * @public
 */
export type SearchActionContext = XActionContext<
  SearchState,
  SearchGetters,
  SearchMutations,
  SearchActions
>
