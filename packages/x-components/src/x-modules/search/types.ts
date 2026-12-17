import type { SearchRequest, SearchResponse } from '@empathyco/x-types'
import type { Dictionary } from '@empathyco/x-utils'
import type { RequestStatus } from '../../store/utils/status-store.utils'

/**
 * An internal search request containing the page used to calculate the start and rows properties of
 * a {@link @empathyco/x-types#SearchRequest}.
 *
 * @public
 */
export interface InternalSearchRequest extends SearchRequest {
  /** The page number. */
  page: number
}

/**
 * A representation of a watched {@link InternalSearchRequest} object, wrapping its new and old
 * values.
 *
 * @public
 */
export interface WatchedInternalSearchRequest {
  newRequest: InternalSearchRequest
  oldRequest: InternalSearchRequest
}

/**
 * An internal search response containing the {@link InternalSearchRequest} performed to get a
 * {@link @empathyco/x-types#SearchResponse} and its {@link RequestStatus}.
 *
 * @public
 */
export interface InternalSearchResponse extends SearchResponse {
  /** The search request. */
  request: InternalSearchRequest
  /** The response status. */
  status: RequestStatus
}

/**
 * A segment of the search: one of the options a user picks to narrow the search, shown for
 * example as tabs or as a dropdown. Selecting it applies its `params` and `filters` to the
 * requests. A segment without `params` nor `filters` does not narrow the search (an "All" option).
 *
 * @public
 */
export interface Segment {
  /** Unique id of the segment. */
  id: string
  /** Text to show for the segment. */
  label?: string
  /**
   * Extra params sent while the segment is selected. They are sent in the search request and,
   * through the extra params module, in the requests of the rest of the modules.
   */
  params?: Dictionary<unknown>
  /**
   * Ids of the filters applied to the search request while the segment is selected. They are
   * sent as raw filters, so they do not need to be in the facets of the response, and a segment
   * can apply several of them.
   */
  filters?: string[]
}

/**
 * Payload of the `SegmentsProvided` event.
 *
 * @remarks It is an object, instead of the list of segments, so more settings of the segments can
 * be provided in the future without a breaking change.
 *
 * @public
 */
export interface SegmentsProvidedPayload {
  /** The segments to choose from. */
  items: Segment[]
}
