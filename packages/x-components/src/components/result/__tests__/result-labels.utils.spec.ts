import type { ResultLabelsAsyncSource, ResultLabelsSource } from '../result-labels.types'
import { RESULT_LABEL_IMAGE_POSITIONS, RESULT_LABEL_INLINE_POSITIONS } from '../result-labels.types'
import { isResultLabelPremadePosition, isResultLabelsAsyncSource } from '../result-labels.utils'

describe('result labels utils', () => {
  describe('isResultLabelPremadePosition', () => {
    it('returns true for every premade position', () => {
      ;[...RESULT_LABEL_IMAGE_POSITIONS, ...RESULT_LABEL_INLINE_POSITIONS].forEach(position => {
        expect(isResultLabelPremadePosition(position)).toBe(true)
      })
    })

    it('returns false for custom positions', () => {
      expect(isResultLabelPremadePosition('after-description')).toBe(false)
      expect(isResultLabelPremadePosition('')).toBe(false)
    })
  })

  describe('isResultLabelsAsyncSource', () => {
    it('returns true for a source that fetches its labels', () => {
      const source: ResultLabelsAsyncSource = {
        id: 'external',
        fetchLabels: async () => Promise.resolve({}),
      }
      expect(isResultLabelsAsyncSource(source)).toBe(true)
    })

    it('returns false for a source that computes the labels of each result', () => {
      const source: ResultLabelsSource = {
        id: 'feed',
        getLabels: () => [],
      }
      expect(isResultLabelsAsyncSource(source)).toBe(false)
    })
  })
})
