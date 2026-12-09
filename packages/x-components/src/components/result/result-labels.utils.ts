import type { Result } from '@empathyco/x-types'
import type { ResultLabelsAsyncSource, ResultLabelsSource } from './result-labels.types'

/**
 * Checks if a result labels source fetches its labels asynchronously.
 *
 * @param source - The source to check.
 * @returns `true` if it is a {@link ResultLabelsAsyncSource}, `false` if it is a
 * {@link ResultLabelsSource}.
 *
 * @public
 */
export function isResultLabelsAsyncSource<SomeResult extends Result, Position extends string>(
  source: ResultLabelsSource<SomeResult, Position> | ResultLabelsAsyncSource<SomeResult, Position>,
): source is ResultLabelsAsyncSource<SomeResult, Position> {
  return 'fetchLabels' in source
}
