import type {
  Result,
  ResultLabel,
  ResultLabelDefaultPosition,
  ResultLabelStyle,
} from '@empathyco/x-types'
import type { Dictionary } from '@empathyco/x-utils'
import type { SnippetConfig } from '../../x-installer/api/api.types'

/**
 * Where a result label comes from:
 * - `result`: a label of the result itself, either mapped by the adapter into
 * {@link @empathyco/x-types#Result.labels} from the feed or the index, or declared in
 * {@link ResultLabelsConfig.labels} and computed from the data of the result.
 * - `vendor`: a label sent by a vendor through the `vendor` x-module.
 *
 * @public
 */
export type ResultLabelSource = 'result' | 'vendor'

/**
 * A {@link @empathyco/x-types#ResultLabel} resolved for a result and ready to be rendered, with
 * the source it comes from.
 *
 * @public
 */
export interface ResolvedResultLabel<
  Position extends string = ResultLabelDefaultPosition,
> extends ResultLabel<Position> {
  /** Where the label comes from. */
  source: ResultLabelSource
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
 * result, with `result` as their {@link ResultLabelSource}. Use them for labels driven by the data
 * of the result (e.g. it is new, it has a discount) or by the date (seasonal labels). Lists of
 * labels of the feed or the index are mapped by the adapter into
 * {@link @empathyco/x-types#Result.labels} instead.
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
 * @remarks The labels of a result come from:
 * - The result: its {@link @empathyco/x-types#Result.labels}, mapped by the adapter, and the
 * labels declared here, computed from the result. If both have a label with the same id, the
 * declared one is kept.
 * - A vendor, through the `vendor` x-module.
 *
 * They are grouped by position and sorted by priority, higher first. Labels with the same
 * priority keep this order: the labels of the result, then the declared ones in the order of
 * {@link ResultLabelsConfig.labels}. {@link ResultLabelsConfig.maxPerPosition} drops the labels
 * over the limit of each position.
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
  Record<Position, ResolvedResultLabel<Position>[]>
>
