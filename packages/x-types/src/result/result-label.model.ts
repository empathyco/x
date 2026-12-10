/**
 * The default position of the result labels: over the result image, at its top start corner.
 * It is the position of the labels without a `position`.
 *
 * @public
 */
export type ResultLabelDefaultPosition = 'image-top-start'

/**
 * The positions of the result labels shared by all the projects:
 *
 * - `image-top-start`, `image-top-end`, `image-bottom-start` and `image-bottom-end`: over the
 *   result image, at one of its corners. `start` and `end` are logical, so they are mirrored in
 *   right-to-left languages.
 * - `before-title` and `after-title`: in the flow of the result card, before or after its title.
 *
 * @remarks It is the default of the `Position` generic of the result labels types, so most
 * projects don't need to declare their own positions. A project with a layout that doesn't fit
 * them can still pass its own (e.g. `ResultLabel<ResultLabelPosition | 'middle-center'>`). The
 * result card decides where each position is rendered.
 *
 * @public
 */
export type ResultLabelPosition =
  | ResultLabelDefaultPosition
  | 'image-top-end'
  | 'image-bottom-start'
  | 'image-bottom-end'
  | 'before-title'
  | 'after-title'

/**
 * The fields shared by all the {@link ResultLabel | result labels}.
 *
 * @public
 */
export interface ResultLabelBase<
  Position extends string = ResultLabelPosition,
  Metadata extends Record<string, unknown> = Record<string, unknown>,
> {
  /**
   * The id of the label. It must be unique among the labels of a result, and it must be CSS-safe
   * (letters, digits, `-` and `_`), as it is used as the key of the label, in its CSS class
   * (`x-result-label--{id}`) and to look for its translated text (e.g. `new`, `black-friday`).
   * To show the same label in several positions, use a different id for each one.
   */
  id: string
  /**
   * The position of the label in the result card. When it is not provided, the label is rendered
   * in the {@link ResultLabelDefaultPosition | default position}.
   */
  position?: Position
  /**
   * Free data of the label, for the projects that need more than the fields above (e.g. the size
   * of a badge or a campaign id). Projects can type it with the `Metadata` generic.
   */
  metadata?: Metadata
}

/**
 * A label of a result, such as a badge or a ribbon ("New", "-20%", "Free shipping"…).
 *
 * @remarks The adapter is the single place where the labels of a result are built, from the
 * feed or the index (lists of badges, flags such as `isNew`, discounts, seasonal labels…), into
 * {@link Result.labels}, most important first: the labels are rendered in the order of the
 * list, a `max` cut keeps the first ones, and a project can still reorder them visually with the
 * CSS `order`. The position is one of the {@link ResultLabelPosition | shared positions}, or a
 * project position passed as the `Position` generic.
 *
 * A label can have a `text`, an `image`, or both. A label with an `image` and no `text` also
 * needs an `alt`, so it is accessible. A `text` is already translated (e.g. a text of the
 * feed). A label with neither only has an `id` (e.g. `new`): the project shows a translated
 * text by that `id`, as the adapter has no i18n. A label needs a `text`, an `image` or a text by
 * `id` to be rendered, so a label that is only styled in CSS (e.g. a colored dot) is not
 * rendered.
 *
 * @example
 * ```ts
 * const textLabel: ResultLabel = {
 *   id: 'new',
 *   position: 'after-title',
 *   text: 'New',
 * }
 * const imageLabel: ResultLabel = {
 *   id: 'eco',
 *   image: 'https://my-cdn.com/eco.svg',
 *   alt: 'Eco-friendly',
 * }
 * ```
 *
 * @public
 */
export type ResultLabel<
  Position extends string = ResultLabelPosition,
  Metadata extends Record<string, unknown> = Record<string, unknown>,
> = ResultLabelBase<Position, Metadata> &
  (
    | {
        /** The text of the label, already translated (e.g. a text of the feed). */
        text: string
        /** The URL of an image or icon of the label. */
        image?: string
        /** The alternative text of the image. */
        alt?: string
      }
    | {
        text?: undefined
        /** The URL of an image or icon of the label. */
        image: string
        /** The alternative text of the image. It is required when the label has no text. */
        alt: string
      }
    | {
        /** An id-only label: its text is provided by the project from the `id`. */
        text?: undefined
        image?: undefined
        alt?: undefined
      }
  )
