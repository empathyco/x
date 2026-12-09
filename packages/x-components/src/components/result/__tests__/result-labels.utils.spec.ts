import type { Result } from '@empathyco/x-types'
import type {
  ResultLabel,
  ResultLabelsAsyncSource,
  ResultLabelsSource,
} from '../result-labels.types'
import { isResultLabelsAsyncSource } from '../result-labels.utils'

describe('result labels utils', () => {
  describe('isResultLabelsAsyncSource', () => {
    it('returns true for a source that fetches its labels', () => {
      const source: ResultLabelsAsyncSource = {
        id: 'external',
        fetchLabels: async () => Promise.resolve({}),
      }
      expect(isResultLabelsAsyncSource(source)).toBe(true)
    })

    it('returns false for a source that computes the labels of each result', () => {
      const source: ResultLabelsSource<Result, 'image-top-start' | 'after-title'> = {
        id: 'feed',
        getLabels: () => [{ id: 'new', position: 'after-title', text: 'New' }],
      }
      expect(isResultLabelsAsyncSource(source)).toBe(false)
    })
  })

  describe('positions', () => {
    it('only accepts the positions of the Position generic', () => {
      const defaultLabel: ResultLabel = { id: 'new', position: 'image-top-start', source: 'config' }
      // @ts-expect-error The default position is only `image-top-start`.
      const wrongLabel: ResultLabel = { id: 'new', position: 'after-title', source: 'config' }
      const customLabel: ResultLabel<'after-title'> = {
        id: 'new',
        position: 'after-title',
        source: 'config',
      }
      expect([defaultLabel, wrongLabel, customLabel]).toHaveLength(3)
    })
  })
})
