/**
 * Configuration options for the {@link NextQueriesXModule}.
 *
 * @public
 */
export interface NextQueriesConfig {
  /**
   * Number of next queries that will be requested.
   */
  maxItemsToRequest: number
  /**
   * Hides the next queries if it has been already searched during the session.
   *
   * @example
   * When set to true:
   * ```
   * query = 'shorts';
   * query = 'trousers';
   * suggestions = ['t-shirt', 'shorts', 'dress']
   * // Suggests ['t-shirt', 'dress']
   * ```
   *
   * @example
   * When set to false:
   * ```
   * query = 'shorts';
   * query = 'trousers';
   * suggestions = ['t-shirt', 'shorts', 'dress']
   * // Suggests ['t-shirt', 'shorts', 'dress']
   * ```
   */
  hideSessionQueries: boolean
  /**
   * Loads the next queries with the last searched query.
   */
  loadOnInit: boolean
  /**
   * Number of results that will be requested to preview the next queries.
   */
  maxPreviewItemsToRequest: number
  /**
   * Requests the results preview of each next query (the search request made by the
   * `NextQueryPreview` component) only when its `NextQueryPreview` component becomes visible in
   * the viewport, instead of when it is mounted. Each preview is only requested once.
   *
   * @remarks
   * The next queries are not requested when a query is accepted either, but when the placeholder
   * group of the `NextQueriesList` becomes visible or when the user interacts with the search box.
   * Meanwhile, the module `query` and its `nextQueries` are not changed, so they still belong to
   * each other, although the `query` may differ from the search query. To know whether the next
   * queries belong to the search query, compare it with the module `query`, as the
   * `NextQueriesList` does. When the selected related tags change, the module `query` and its
   * `nextQueries` are reset, as the `query` may belong to a previous search, and they are
   * requested again with the new related tags when the placeholder group is visible.
   */
  requestOnlyWhenVisible: boolean
}
