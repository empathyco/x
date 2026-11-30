import type { ListItem } from '../utils/types'

/**
 * Model names of the list items that the `BaseGrid` renders as a full-width row.
 *
 * @remarks `VendorBanner` items are also rendered full width when they have no `position`. Use
 * {@link isFullWidthGridItem} to check an item.
 *
 * @internal
 */
export const FULL_WIDTH_GRID_ITEM_MODEL_NAMES: readonly string[] = [
  'Banner',
  'NextQueriesGroup',
  'RelatedPromptsGroup',
  'VendorRelatedPromptsGroup',
]

/**
 * Checks if a list item is rendered by the `BaseGrid` as a full-width row.
 *
 * @param item - The list item to check.
 * @returns `true` if the item takes a whole grid row.
 *
 * @internal
 */
export function isFullWidthGridItem(item: ListItem): boolean {
  return (
    FULL_WIDTH_GRID_ITEM_MODEL_NAMES.includes(item.modelName) ||
    (item.modelName === 'VendorBanner' && (item as { position?: number }).position == null)
  )
}

/**
 * Returns the index of the list where a full-width item has to be inserted to start the given
 * `BaseGrid` row.
 *
 * @remarks It simulates how the browser places the items in the `BaseGrid`, which uses
 * `grid-auto-flow: dense`:
 * - A regular item takes the first free cell, looking from the top of the grid. So, if a
 * full-width item leaves an incomplete row, the following regular items backfill it.
 * - A full-width item takes the first empty row, which is the one after the last occupied row.
 *
 * The returned index is the one of the first item that would be placed in the given row or after
 * it, so the inserted item is painted at the start of that row, with all the previous rows
 * complete.
 *
 * The items whose model name is in `ignoredModelNames` are not placed, so the rows refer to the
 * grid without them. The returned index is always after the ignored items already inserted at
 * that point, so they keep their order.
 *
 * @param items - The list items rendered in the grid.
 * @param row - The 1-based grid row to insert the item at. Values lower than 1 are treated as 1.
 * @param columns - The number of columns of the grid.
 * @param ignoredModelNames - Model names of the items that are not counted to compute the rows.
 * @returns The index to insert the item at, or `-1` if the row is beyond the given items.
 *
 * @internal
 */
export function getGridIndexForRow(
  items: ListItem[],
  row: number,
  columns: number,
  ignoredModelNames: readonly string[] = [],
): number {
  const targetRow = Math.max(row, 1)
  /** Number of occupied cells of each row, indexed by its 1-based row number. */
  const occupiedCells: number[] = []
  /** The first row that has free cells, where the next regular item is placed. */
  let firstRowWithFreeCells = 1
  /** The last row with any occupied cell, so full-width items go to the next one. */
  let lastOccupiedRow = 0

  for (let index = 0; index < items.length; index++) {
    const item = items[index]
    if (ignoredModelNames.includes(item.modelName)) {
      continue
    }
    const isFullWidth = isFullWidthGridItem(item)
    const itemRow = isFullWidth ? lastOccupiedRow + 1 : firstRowWithFreeCells
    if (itemRow >= targetRow) {
      return index
    }
    occupiedCells[itemRow] = isFullWidth ? columns : (occupiedCells[itemRow] ?? 0) + 1
    lastOccupiedRow = Math.max(lastOccupiedRow, itemRow)
    while ((occupiedCells[firstRowWithFreeCells] ?? 0) >= columns) {
      firstRowWithFreeCells++
    }
  }

  return lastOccupiedRow + 1 >= targetRow ? items.length : -1
}
