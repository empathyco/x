import type { Result } from '@empathyco/x-types'
import type {
  ResultLabelPosition,
  ResultLabelPremadePosition,
  ResultLabelsAsyncSource,
  ResultLabelsSource,
} from './result-labels.types'
import { RESULT_LABEL_IMAGE_POSITIONS, RESULT_LABEL_INLINE_POSITIONS } from './result-labels.types'

/** The premade positions, to check if a position is one of them. */
const premadePositions = new Set<string>([
  ...RESULT_LABEL_IMAGE_POSITIONS,
  ...RESULT_LABEL_INLINE_POSITIONS,
])

/**
 * Checks if a result label position is one of the premade ones.
 *
 * @param position - The position to check.
 * @returns `true` if it is a premade position, `false` if it is a custom one.
 *
 * @public
 */
export function isResultLabelPremadePosition(
  position: ResultLabelPosition,
): position is ResultLabelPremadePosition {
  return premadePositions.has(position)
}

/**
 * Checks if a result labels source fetches its labels asynchronously.
 *
 * @param source - The source to check.
 * @returns `true` if it is a {@link ResultLabelsAsyncSource}, `false` if it is a
 * {@link ResultLabelsSource}.
 *
 * @public
 */
export function isResultLabelsAsyncSource<SomeResult extends Result>(
  source: ResultLabelsSource<SomeResult> | ResultLabelsAsyncSource<SomeResult>,
): source is ResultLabelsAsyncSource<SomeResult> {
  return 'fetchLabels' in source
}
