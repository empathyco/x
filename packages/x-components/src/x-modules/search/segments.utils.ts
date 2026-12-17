import type { Dictionary } from '@empathyco/x-utils'
import type { Segment } from './types'

/**
 * Removes from the given extra params the params of every segment.
 *
 * @param params - The extra params.
 * @param segments - The provided segments.
 * @returns The extra params without the params of the segments. The same object if no segment
 * has params.
 * @internal
 */
export function omitSegmentParams(
  params: Dictionary<unknown>,
  segments: Segment[],
): Dictionary<unknown> {
  const segmentParamKeys = segments.flatMap(segment => Object.keys(segment.params ?? {}))
  if (!segmentParamKeys.length) {
    return params
  }
  const paramsWithoutSegments = { ...params }
  segmentParamKeys.forEach(key => delete paramsWithoutSegments[key])
  return paramsWithoutSegments
}
