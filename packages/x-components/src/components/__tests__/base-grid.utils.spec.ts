import type { ListItem } from '../../utils/types'
import { describe, expect, it } from 'vitest'
import { getGridIndexForRow, isFullWidthGridItem } from '../base-grid.utils'

const result = (id: string): ListItem => ({ id, modelName: 'Result' })
const results = (count: number, prefix = 'r'): ListItem[] =>
  Array.from({ length: count }, (_, index) => result(`${prefix}${index + 1}`))
const banner = (id = 'b'): ListItem => ({ id, modelName: 'Banner' })
const group = (id = 'g'): ListItem => ({ id, modelName: 'VendorRelatedPromptsGroup' })

describe('testing base grid utils', () => {
  describe('isFullWidthGridItem', () => {
    it('returns true for the items rendered as a full row in the grid', () => {
      expect(isFullWidthGridItem(banner())).toBe(true)
      expect(isFullWidthGridItem({ id: 'nq', modelName: 'NextQueriesGroup' })).toBe(true)
      expect(isFullWidthGridItem({ id: 'rp', modelName: 'RelatedPromptsGroup' })).toBe(true)
      expect(isFullWidthGridItem({ id: 'vb', modelName: 'VendorBanner' })).toBe(true)
      expect(isFullWidthGridItem(group())).toBe(true)
    })

    it('returns false for the items rendered in a single cell', () => {
      expect(isFullWidthGridItem(result('1'))).toBe(false)
      expect(isFullWidthGridItem({ id: 'vr', modelName: 'VendorResult' })).toBe(false)
      expect(
        isFullWidthGridItem({ id: 'vb', modelName: 'VendorBanner', position: 2 } as ListItem),
      ).toBe(false)
    })
  })

  describe('getGridIndexForRow', () => {
    it('counts every full-width item as a row when no model names are ignored', () => {
      const items = [...results(4), group('g1'), ...results(4, 's')]
      expect(getGridIndexForRow(items, 3, 4)).toBe(5)
    })

    it('returns 0 for the first row', () => {
      expect(getGridIndexForRow(results(6), 1, 4)).toBe(0)
    })

    it('returns 0 for rows lower than 1', () => {
      expect(getGridIndexForRow(results(6), 0, 4)).toBe(0)
    })

    it('returns the index of the first item of the row', () => {
      expect(getGridIndexForRow(results(12), 2, 4)).toBe(4)
      expect(getGridIndexForRow(results(12), 3, 4)).toBe(8)
      expect(getGridIndexForRow(results(12), 3, 2)).toBe(4)
    })

    it('returns the end of the list when the row starts after an incomplete last row', () => {
      expect(getGridIndexForRow(results(6), 3, 4)).toBe(6)
    })

    it('returns the end of the list when the row starts just after the last item', () => {
      expect(getGridIndexForRow(results(8), 3, 4)).toBe(8)
    })

    it('returns -1 when the row is beyond the items', () => {
      expect(getGridIndexForRow(results(6), 4, 4)).toBe(-1)
      expect(getGridIndexForRow([], 2, 4)).toBe(-1)
    })

    it('counts the full-width items as a whole row', () => {
      const items = [banner(), ...results(5)]
      expect(getGridIndexForRow(items, 2, 4)).toBe(1)
      expect(getGridIndexForRow(items, 3, 4)).toBe(5)
    })

    it('closes an incomplete row before a full-width item', () => {
      const items = [...results(2), banner(), ...results(4, 's')]
      expect(getGridIndexForRow(items, 2, 4)).toBe(2)
      expect(getGridIndexForRow(items, 3, 4)).toBe(3)
    })

    it('does not count the ignored items and keeps their order', () => {
      const ignored = ['VendorRelatedPromptsGroup']
      const items = [...results(4), group('g1'), ...results(4, 's')]
      expect(getGridIndexForRow(items, 2, 4, ignored)).toBe(5)
      expect(getGridIndexForRow(items, 3, 4, ignored)).toBe(9)
    })
  })
})
