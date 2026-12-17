import type { Filter } from '@empathyco/x-types'
import type { Dictionary } from '@empathyco/x-utils'
import type { Segment } from '../../types'
import type { SearchXStoreModule } from '../types'
import { createRawFilters } from '../../../../utils/filters'
import { UNKNOWN_FACET_KEY } from '../../../facets/store/constants'
import { omitSegmentParams } from '../../segments.utils'

/**
 * Default implementation for the {@link SearchGetters.request} getter.
 *
 * @param state - Current {@link https://vuex.vuejs.org/guide/state.html | state} of the search
 * module.
 * @param getters - Current {@link https://vuex.vuejs.org/guide/getters.html | getters} of the
 * search module.
 * @param rootState - Current root state of the store, used to read the `catalogSection` extra
 * param provided by the instance, which is not broadcasted through the `ExtraParamsChanged` event.
 * @returns The search request to fetch data from the API.
 * @public
 */
export const request: SearchXStoreModule['getters']['request'] = (
  { catalogSection, config, page, params, segments, selectedFilters, sort },
  { query, selectedSegment },
  rootState,
) => {
  if (!query) {
    return null
  }
  const catalogSectionParamKey =
    rootState.x?.extraParams?.catalogSectionParamKey ?? 'catalogSection'
  const extraParams = rootState.x?.extraParams?.params
  const providedCatalogSection =
    extraParams && catalogSectionParamKey in extraParams
      ? extraParams[catalogSectionParamKey]
      : params[catalogSectionParamKey]
  const selectedCatalogSection = catalogSection ?? providedCatalogSection

  return {
    query,
    sort: config?.priceSortField ? sort?.replace('price', config.priceSortField) : sort,
    page,
    filters: addSegmentFilters(selectedFilters, selectedSegment),
    extraParams: addSegmentParams(
      selectedCatalogSection !== undefined || config.defaultCatalogSection
        ? {
            ...params,
            [catalogSectionParamKey]: selectedCatalogSection || config.defaultCatalogSection,
          }
        : params,
      segments,
      selectedSegment,
    ),
  }
}

/**
 * Applies the params of the selected segment to the given extra params.
 *
 * @remarks The params of every provided segment are removed first, so only the ones of the
 * selected segment are sent, even if the extra params provided to the module have a value for
 * them.
 *
 * @param params - The extra params of the request.
 * @param segments - The provided segments.
 * @param selectedSegment - The selected segment, if any.
 * @returns The extra params with the params of the selected segment.
 * @internal
 */
function addSegmentParams(
  params: Dictionary<unknown>,
  segments: Segment[],
  selectedSegment: Segment | null,
): Dictionary<unknown> {
  return segments.length
    ? { ...omitSegmentParams(params, segments), ...selectedSegment?.params }
    : params
}

/**
 * Adds the filters of the selected segment to the selected filters, as raw filters, skipping the
 * ones that are already selected.
 *
 * @param selectedFilters - The selected filters grouped by facet.
 * @param selectedSegment - The selected segment, if any.
 * @returns The selected filters with the ones of the segment.
 * @internal
 */
function addSegmentFilters(
  selectedFilters: Dictionary<Filter[]>,
  selectedSegment: Segment | null,
): Dictionary<Filter[]> {
  const selectedIds = new Set(
    Object.values(selectedFilters).flatMap(filters => filters.map(filter => filter.id)),
  )
  const segmentFilters = createRawFilters(
    (selectedSegment?.filters ?? []).filter(filterId => !selectedIds.has(filterId)),
  )
  return segmentFilters.length
    ? {
        ...selectedFilters,
        [UNKNOWN_FACET_KEY]: [...(selectedFilters[UNKNOWN_FACET_KEY] ?? []), ...segmentFilters],
      }
    : selectedFilters
}
