/**
 * Configuration options for the {@link QueriesPreviewXModule}.
 *
 * @public
 */
export interface QueriesPreviewConfig {
  /**
   * Maximum number of items to request.
   */
  maxItemsToRequest: number
  /**
   * Filters sent in every query preview that has no filter of their facet: the default filter id
   * of each facet, by facet id (`{ gender: 'gender:women' }`), as the search `defaultFilters`, so
   * the previews show the results the search will show.
   */
  defaultFilters?: Record<string, string>
}
