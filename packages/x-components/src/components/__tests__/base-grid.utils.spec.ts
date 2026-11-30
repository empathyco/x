import type { ListItem } from '../../utils/types'
import { describe, expect, it } from 'vitest'
import { getGridIndexForRow, isFullWidthGridItem } from '../base-grid.utils'

const result = (id: string): ListItem => ({ id, modelName: 'Result' })
const results = (count: number, prefix = 'r'): ListItem[] =>
  Array.from({ length: count }, (_, index) => result(`${prefix}${index + 1}`))
const banner = (id = 'b'): ListItem => ({ id, modelName: 'Banner' })
const group = (id = 'g'): ListItem => ({ id, modelName: 'VendorRelatedPromptsGroup' })

/**
 * Places the items like a CSS grid with `grid-auto-flow: dense`: each item takes the first area,
 * from the top-left of the grid, where it fits. Full-width items span all the columns.
 *
 * @param items - The items to place.
 * @param columns - The number of columns of the grid.
 * @returns The 1-based row of each item, indexed by its id.
 */
function placeDense(items: ListItem[], columns: number): Record<string, number> {
  const cells: boolean[][] = []
  const isFree = (row: number, column: number) => !cells[row]?.[column]
  const occupy = (row: number, column: number) => ((cells[row] ??= [])[column] = true)
  const rows: Record<string, number> = {}
  for (const item of items) {
    const span = isFullWidthGridItem(item) ? columns : 1
    for (let row = 1; rows[item.id] === undefined; row++) {
      for (let column = 0; column + span <= columns; column++) {
        const columnsToOccupy = Array.from({ length: span }, (_, offset) => column + offset)
        if (columnsToOccupy.every(columnToOccupy => isFree(row, columnToOccupy))) {
          columnsToOccupy.forEach(columnToOccupy => occupy(row, columnToOccupy))
          rows[item.id] = row
          break
        }
      }
    }
  }
  return rows
}

/**
 * Creates a seeded pseudo-random number generator, so the random tests are reproducible.
 *
 * @param seed - The seed of the generator.
 * @returns A function that returns a number between 0 and 1.
 */
function createRandom(seed: number) {
  let state = seed
  return () => {
    state = (state * 1103515245 + 12345) % 2147483648
    return state / 2147483648
  }
}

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

    it('backfills the incomplete row left by a full-width item, as the dense grid does', () => {
      // Row 1: r1 r2 s1 s2 | Row 2: banner | Row 3: s3 s4
      const items = [...results(2), banner(), ...results(4, 's')]
      expect(getGridIndexForRow(items, 2, 4)).toBe(2)
      expect(getGridIndexForRow(items, 3, 4)).toBe(5)
      expect(getGridIndexForRow(items, 4, 4)).toBe(7)
      expect(getGridIndexForRow(items, 5, 4)).toBe(-1)
    })

    it('places a full-width item in the row after the last occupied one', () => {
      // Row 1: r1..r4 | Row 2: r5 r6 s1 s2 | Row 3: next queries | Row 4: banner | Row 5: t1..t4
      // Row 6: t5..t8
      const items = [
        ...results(6),
        { id: 'nq', modelName: 'NextQueriesGroup' },
        ...results(2, 's'),
        banner(),
        ...results(8, 't'),
      ]
      expect(getGridIndexForRow(items, 3, 4)).toBe(6)
      expect(getGridIndexForRow(items, 4, 4)).toBe(9)
      expect(getGridIndexForRow(items, 5, 4)).toBe(10)
      expect(getGridIndexForRow(items, 6, 4)).toBe(14)
      expect(getGridIndexForRow(items, 7, 4)).toBe(18)
    })

    it('does not start a row while a previous one still has free cells', () => {
      // Row 1: r1 r2 r3 s1 s2 | Row 2: banner | Row 3: s3 s4 s5
      const items = [...results(3), banner(), ...results(5, 's')]
      expect(getGridIndexForRow(items, 3, 5)).toBe(6)
    })

    it('matches the dense placement of the grid for random lists', () => {
      const random = createRandom(2217)
      for (let attempt = 0; attempt < 2000; attempt++) {
        const columns = 1 + Math.floor(random() * 6)
        const items = Array.from({ length: Math.floor(random() * 30) }, (_, index) =>
          random() < 0.15 ? banner(`b${index}`) : result(`r${index}`),
        )
        const row = Math.floor(random() * 12)
        const index = getGridIndexForRow(items, row, columns)
        const marker: ListItem = { id: 'marker', modelName: 'Banner' }
        const placements = placeDense([...items.slice(0, index), marker], columns)
        const expectedRow = Math.max(row, 1)

        if (index === -1) {
          expect(placeDense([...items, marker], columns).marker).toBeLessThan(expectedRow)
        } else {
          const withMarker = placeDense(
            [...items.slice(0, index), marker, ...items.slice(index)],
            columns,
          )
          expect(withMarker.marker).toBe(expectedRow)
          // The marker is inserted as late as possible: the next item can't be placed above it.
          expect(placements.marker).toBe(expectedRow)
          if (index < items.length) {
            expect(withMarker[items[index].id]).toBeGreaterThan(expectedRow)
          }
        }
      }
    })

    it('does not count the ignored items and keeps their order', () => {
      const ignored = ['VendorRelatedPromptsGroup']
      const items = [...results(4), group('g1'), ...results(4, 's')]
      expect(getGridIndexForRow(items, 2, 4, ignored)).toBe(5)
      expect(getGridIndexForRow(items, 3, 4, ignored)).toBe(9)
    })
  })
})
