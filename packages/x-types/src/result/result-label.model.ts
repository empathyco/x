/**
 * The default position of the result labels: over the result image, at its top start corner.
 * `start` is logical, so it is mirrored in right-to-left languages.
 *
 * @remarks Projects that need more positions declare their own and pass them as the `Position`
 * generic of the result labels types (e.g. `ResultLabel<'image-top-start' | 'after-title'>`).
 * The result card decides where each position is rendered.
 *
 * @public
 */
export type ResultLabelDefaultPosition = 'image-top-start'

/**
 * A label of a result, such as a badge or a ribbon ("New", "-20%", "Free shipping"…).
 *
 * @remarks The adapter is the single place where the labels of a result are built, from the
 * feed or the index (lists of badges, flags such as `isNew`, discounts, seasonal labels…), into
 * {@link Result.labels}. The position is a generic, so each project declares its own positions.
 *
 * @example
 * ```ts
 * type MyPositions = 'image-top-start' | 'after-title'
 * const label: ResultLabel<MyPositions> = {
 *   id: 'new',
 *   position: 'after-title',
 *   text: 'New',
 * }
 * ```
 *
 * @public
 */
export interface ResultLabel<Position extends string = ResultLabelDefaultPosition> {
  /**
   * The id of the label. It must be unique among the labels of a result. The project styles the
   * label by its id (e.g. `new`, `black-friday`).
   */
  id: string
  /** The position of the label in the result card. */
  position: Position
  /**
   * The text of the label, already translated (e.g. a text of the feed). If it is not provided,
   * the project can show a translated text by the `id` (e.g. `new` → "New").
   */
  text?: string
  /** The URL of an image or icon of the label. */
  image?: string
  /** The alternative text of the image, when the label has no text. */
  alt?: string
  /** The priority of the label inside its position. Higher first. Defaults to `0`. */
  priority?: number
  /**
   * Free data of the label, for the projects that need more than the fields above (e.g. the size
   * of a badge or a campaign id).
   */
  metadata?: Record<string, unknown>
}
