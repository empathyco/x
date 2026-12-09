import type { Result } from '@empathyco/x-types'
import type { Dictionary } from '@empathyco/x-utils'
import type { SnippetConfig } from '../../x-installer/api/api.types'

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
 * Where a result label comes from:
 * - `result`: a label declared in {@link ResultLabelsConfig.labels}, computed from the data of
 * the result. Label data from the feed or the index is mapped into the result by the adapter.
 * - `vendor`: a label sent by a vendor through the `vendor` x-module.
 *
 * @public
 */
export type ResultLabelSource = 'result' | 'vendor'

/**
 * The look of a result label. It is a closed set of options, simple enough to be set by a vendor
 * or a client without writing CSS. Every value is optional and is a CSS value. The rest of the look
 * comes from the styles of the project.
 *
 * @example
 * ```ts
 * const style: ResultLabelStyle = {
 *   color: '#ffffff',
 *   background: '#d90612',
 *   padding: '2px 8px',
 *   border: '1px solid #a0040d',
 * }
 * ```
 *
 * @public
 */
export interface ResultLabelStyle {
  /** The color of the text (e.g. `#ffffff`). */
  color?: string
  /** The background color (e.g. `#d90612`). */
  background?: string
  /** The space around the text (e.g. `2px 8px`). */
  padding?: string
  /** The border (e.g. `1px solid #a0040d`). */
  border?: string
}

/**
 * A result label resolved for a result and ready to be rendered.
 *
 * @example
 * ```ts
 * type MyPositions = 'image-top-start' | 'after-title'
 * const label: ResultLabel<MyPositions> = {
 *   id: 'new',
 *   position: 'after-title',
 *   source: 'result',
 *   text: 'New',
 * }
 * ```
 *
 * @public
 */
export interface ResultLabel<Position extends string = ResultLabelDefaultPosition> {
  /**
   * The id of the label. It must be unique among the labels of a result. The project can use it
   * to style the label beyond {@link ResultLabelStyle} (e.g. `new`, `black-friday`).
   */
  id: string
  /** The position of the label in the result card. */
  position: Position
  /** Where the label comes from. */
  source: ResultLabelSource
  /** The text of the label. */
  text?: string
  /** The URL of an image or icon of the label. */
  image?: string
  /** The alternative text of the image, when the label has no text. */
  alt?: string
  /** The priority of the label inside its position. Higher first. Defaults to `0`. */
  priority?: number
  /** The look of the label. */
  style?: ResultLabelStyle
  /** Free data of the label (e.g. a campaign id). */
  metadata?: Dictionary<unknown>
}

/**
 * The data available to compute and to show or hide a result label.
 *
 * @public
 */
export interface ResultLabelContext<SomeResult extends Result = Result> {
  /** The result of the label. */
  result: SomeResult
  /** The current date, to show seasonal labels only while the campaign is on. */
  now: Date
  /** The current query, if any. */
  query?: string
  /** The snippet config of the project, if any. */
  snippetConfig?: SnippetConfig
}

/**
 * A value of a result label: fixed, or computed from the {@link ResultLabelContext}. A computed
 * value can return `undefined` to leave it empty.
 *
 * @public
 */
export type ResultLabelValue<Value, SomeResult extends Result = Result> =
  | Value
  | ((context: ResultLabelContext<SomeResult>) => Value | undefined)

/**
 * A result label declared by the project. The labels declared once are resolved for every
 * result, with `result` as their {@link ResultLabelSource}. Label data that comes from the feed
 * or the index must be mapped into the result by the adapter, and read here from the result.
 *
 * @example
 * ```ts
 * const blackFriday: ResultLabelConfig = {
 *   id: 'black-friday',
 *   position: 'image-top-start',
 *   text: 'Black Friday',
 *   visibilityFn: ({ result, now }) =>
 *     !!result.price?.hasDiscount && now >= BLACK_FRIDAY_START && now < BLACK_FRIDAY_END,
 * }
 * ```
 *
 * @public
 */
export interface ResultLabelConfig<
  SomeResult extends Result = Result,
  Position extends string = ResultLabelDefaultPosition,
> {
  /** The id of the label. It must be unique among the labels of the config. */
  id: string
  /** The position of the label in the result card. */
  position: Position
  /** The text of the label, fixed or computed from the result (e.g. the discount). */
  text?: ResultLabelValue<string, SomeResult>
  /** The URL of an image or icon of the label, fixed or computed from the result. */
  image?: ResultLabelValue<string, SomeResult>
  /** The alternative text of the image, when the label has no text. */
  alt?: ResultLabelValue<string, SomeResult>
  /** The priority of the label inside its position. Higher first. Defaults to `0`. */
  priority?: number
  /** The look of the label. */
  style?: ResultLabelStyle
  /**
   * Decides if the label is shown for a result: from the data of the result (e.g. it is new),
   * the date (seasonal labels), the query or the snippet config. If it is not provided, the label
   * is shown when it has a text or an image.
   */
  visibilityFn?: (context: ResultLabelContext<SomeResult>) => boolean
  /** Free data of the label (e.g. a campaign id). */
  metadata?: Dictionary<unknown>
}

/**
 * The configuration of the result labels of a project. It is declared once and used for every
 * result.
 *
 * @remarks Labels come only from two places: the labels declared here, computed from the
 * result, and the labels sent by a vendor through the `vendor` x-module. The labels of a result
 * are grouped by position and sorted by priority, higher first. Labels with the same priority
 * keep the order of {@link ResultLabelsConfig.labels}.
 * {@link ResultLabelsConfig.maxPerPosition} drops the labels over the limit of each position.
 *
 * @example
 * ```ts
 * type ChedrauiResultLabelPositions = 'image-top-start' | 'after-price'
 * const config: ResultLabelsConfig<ChedrauiResult, ChedrauiResultLabelPositions> = {
 *   labels: [{ id: 'new', position: 'after-price', text: 'New', visibilityFn: isNew }],
 *   maxPerPosition: { 'image-top-start': 2 },
 * }
 * ```
 *
 * @public
 */
export interface ResultLabelsConfig<
  SomeResult extends Result = Result,
  Position extends string = ResultLabelDefaultPosition,
> {
  /** The labels declared by the project. */
  labels?: ResultLabelConfig<SomeResult, Position>[]
  /**
   * The maximum number of labels of each position. A number applies to every position, and a
   * dictionary sets it by position. Positions without a limit show all their labels.
   */
  maxPerPosition?: number | Partial<Record<Position, number>>
}

/**
 * The labels of a result, grouped by position and sorted by priority.
 *
 * @public
 */
export type ResultLabelsByPosition<Position extends string = ResultLabelDefaultPosition> = Partial<
  Record<Position, ResultLabel<Position>[]>
>
