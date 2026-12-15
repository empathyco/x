import type { Filter, RawFilter } from '@empathyco/x-types'
import { isFacetFilter } from '@empathyco/x-types'

/**
 * Compares if two lists contains the same filters.
 *
 * @param someFilters - A list of filters to compare.
 * @param anotherFilters - Another list of filters to compare.
 *
 * @returns True if the two lists of filters are equal, which means that they have the same
 * filters. The position of the filter does not matter for this check.
 *
 * @public
 */
export function areFiltersDifferent(someFilters: Filter[], anotherFilters: Filter[]): boolean {
  return (
    someFilters.length !== anotherFilters.length ||
    someFilters.some(filter => !anotherFilters.find(otherFilter => otherFilter.id === filter.id))
  )
}

/**
 * Helper method which creates the filter entity from the filter ir of the url.
 *
 * @param filterIds - List of filter ids from the url.
 *
 * @returns A list of  filters.
 *
 * @public
 */
export function createRawFilters(filterIds: Array<Filter['id']>): RawFilter[] {
  return filterIds.map(filterId => {
    return {
      id: filterId as string,
      modelName: 'RawFilter',
      selected: true,
    }
  })
}

/**
 * Checks if a filter belongs to a facet. The raw filters (from the URL, a query preview or a history
 * query) have no facet: their id is expected to be `{facetId}:{value}`, as the query previews do.
 *
 * @param filter - The filter to check.
 * @param facetId - The id of the facet.
 *
 * @returns True if the filter belongs to the facet.
 *
 * @public
 */
export function isFilterOfFacet(filter: Filter, facetId: string): boolean {
  return isFacetFilter(filter)
    ? filter.facetId === facetId
    : String(filter.id).startsWith(`${facetId}:`)
}

/**
 * Adds the default filters of the facets that have no filter in the list, as raw filters.
 *
 * @param filters - The selected filters.
 * @param defaultFilters - The default filter id of each facet, by facet id.
 *
 * @returns The filters with the default ones of the facets without filters.
 *
 * @public
 */
export function addDefaultFilters(
  filters: Filter[],
  defaultFilters: Record<string, string> = {},
): Filter[] {
  const defaultFilterIds = Object.entries(defaultFilters)
    .filter(([facetId]) => !filters.some(filter => isFilterOfFacet(filter, facetId)))
    .map(([, filterId]) => filterId)
  return defaultFilterIds.length ? [...filters, ...createRawFilters(defaultFilterIds)] : filters
}
