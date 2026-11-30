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
 * @remarks Regular items take one cell of the grid, and full-width items take a whole row,
 * closing the previous row if it was not complete. The items whose model name is in
 * `ignoredModelNames` are not counted, so the rows refer to the grid without them, and the
 * returned index is always after the ignored items already placed at the start of that row, so
 * they keep their order.
 *
 * @param items - The list items rendered in the grid.
 * @param row - The 1-based grid row to insert the item at.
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
  let currentRow = 1
  let cells = 0

  for (let index = 0; index < items.length; index++) {
    const item = items[index]
    if (ignoredModelNames.includes(item.modelName)) {
      continue
    }
    const isFullWidth = isFullWidthGridItem(item)
    if (isFullWidth && cells > 0) {
      currentRow++
      cells = 0
    }
    if (cells === 0 && currentRow >= targetRow) {
      return index
    }
    if (isFullWidth) {
      currentRow++
    } else if (++cells === columns) {
      currentRow++
      cells = 0
    }
  }

  if (cells > 0) {
    currentRow++
  }
  return currentRow < targetRow ? -1 : items.length
}
