import type { WirePayload } from '../../wiring'
import type { Segment } from '../search/types'
import { namespacedWireCommit } from '../../wiring'
import { createWiring } from '../../wiring/wiring.utils'

/**
 * WireCommit for {@link ExtraParamsXModule}.
 *
 * @internal
 */
const wireCommit = namespacedWireCommit('extraParams')

/**
 * Sets the extra params of the {@link ExtraParamsXModule}.
 *
 * @public
 */
export const setExtraParams = wireCommit('setParams')

/**
 * Replaces the extra params of the selected segment with the ones of the new selected segment.
 *
 * @public
 */
export const setSegmentParams = wireCommit(
  'setSegmentParams',
  ({ eventPayload }: WirePayload<Segment | null>) => eventPayload?.params ?? {},
)

/**
 * Wiring configuration for the {@link ExtraParamsXModule | extraParams module}.
 *
 * @internal
 */
export const extraParamsWiring = createWiring({
  UserChangedExtraParams: {
    setExtraParams,
  },
  ExtraParamsProvided: {
    setExtraParams,
  },
  NoResultsFallbackExtraParamsProvided: {
    setExtraParams,
  },
  ExtraParamsLoadedFromUrl: {
    setExtraParams,
  },
  SelectedSegmentChanged: {
    setSegmentParams,
  },
})
