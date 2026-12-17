import type { SearchXStoreModule } from '../types'

/**
 * Default implementation for the {@link SearchGetters.selectedSegment} getter.
 *
 * @param state - Current {@link https://vuex.vuejs.org/guide/state.html | state} of the search
 * module.
 * @returns The selected segment, or `null` when none is selected or the selected id is not in the
 * provided segments.
 * @public
 */
export const selectedSegment: SearchXStoreModule['getters']['selectedSegment'] = ({
  segments,
  selectedSegmentId,
}) =>
  selectedSegmentId === undefined
    ? null
    : (segments.find(segment => segment.id === selectedSegmentId) ?? null)
