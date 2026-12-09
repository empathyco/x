import type { Result } from '@empathyco/x-types'
import type { Dictionary } from '@empathyco/x-utils'
import type { StyleValue } from 'vue'
import type { VueCSSClasses } from '../../utils/types'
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
 * The tagging URLs of a result label, for labels that are tracked (e.g. vendor labels).
 *
 * @public
 */
export interface ResultLabelTagging {
  /** URL to call when the label is inserted in the DOM. */
  mountedUrl?: string
  /** URL to call when the user views the label. */
  viewUrl?: string
  /** URL to call when the user clicks the label. */
  clickUrl?: string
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
 *   source: 'config',
 *   text: 'New',
 * }
 * ```
 *
 * @public
 */
export interface ResultLabel<Position extends string = ResultLabelDefaultPosition> {
  /**
   * The id of the label. It must be unique among the labels of a result. It can be used by the
   * project to style the label (e.g. `new`, `black-friday`, `free-shipping`).
   */
  id: string
  /** The position of the label in the result card. */
  position: Position
  /**
   * Where the label comes from: `config` for the labels declared in
   * {@link ResultLabelsConfig.labels}, or the id of the {@link ResultLabelsSource} or
   * {@link ResultLabelsAsyncSource} that provided it.
   */
  source: string
  /** The text of the label. */
  text?: string
  /** The URL of an image or icon of the label. */
  image?: string
  /** The alternative text of the image, when the label has no text. */
  alt?: string
  /**
   * Markup of the label, for trusted sources that send labels as HTML.
   *
   * @remarks It is rendered as it is, without sanitizing it. Use it only with trusted sources.
   */
  html?: string
  /** The priority of the label inside its position. Higher first. Defaults to `0`. */
  priority?: number
  /** CSS classes added to the label. */
  cssClass?: VueCSSClasses
  /** Inline styles added to the label. */
  style?: StyleValue
  /** The tagging URLs of the label, if it is tracked. */
  tagging?: ResultLabelTagging
  /** Free data of the label (e.g. a campaign id). */
  metadata?: Dictionary<unknown>
}

/**
 * A result label as provided by a source. The `source` field is assigned under the hood with
 * the id of the source.
 *
 * @public
 */
export type ResultLabelInput<Position extends string = ResultLabelDefaultPosition> = Omit<
  ResultLabel<Position>,
  'source'
>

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
 * result.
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
  /** CSS classes added to the label. */
  cssClass?: VueCSSClasses
  /** Inline styles added to the label. */
  style?: StyleValue
  /**
   * Decides if the label is shown for a result: from the data of the result (e.g. it is new),
   * the date (seasonal labels), the query or the snippet config. If it is not provided, the label
   * is shown when it has a text, an image or HTML.
   */
  visibilityFn?: (context: ResultLabelContext<SomeResult>) => boolean
  /** Free data of the label (e.g. a campaign id). */
  metadata?: Dictionary<unknown>
}

/**
 * A source of labels computed from the data of each result, such as feed fields mapped by the
 * adapter (e.g. a `badges` or `ribbons` list).
 *
 * @example
 * ```ts
 * const ribbonsSource: ResultLabelsSource<MyResult> = {
 *   id: 'ribbons',
 *   getLabels: ({ result }) =>
 *     result.ribbons?.map(ribbon => ({ id: ribbon, text: ribbon, position: 'image-top-start' })),
 * }
 * ```
 *
 * @public
 */
export interface ResultLabelsSource<
  SomeResult extends Result = Result,
  Position extends string = ResultLabelDefaultPosition,
> {
  /** The id of the source. It is set as the {@link ResultLabel.source} of its labels. */
  id: string
  /**
   * Returns the labels of a result.
   *
   * @param context - The {@link ResultLabelContext} of the result.
   * @returns The labels of the result, if any.
   */
  getLabels: (context: ResultLabelContext<SomeResult>) => ResultLabelInput<Position>[] | undefined
}

/**
 * The data available to an async source to fetch the labels of several results.
 *
 * @public
 */
export type ResultLabelsFetchContext = Omit<ResultLabelContext, 'result'>

/**
 * A source of labels that fetches them for several results at once, such as an external
 * endpoint of the client. It is called with the results of a page, so a single request covers
 * them all.
 *
 * @public
 */
export interface ResultLabelsAsyncSource<
  SomeResult extends Result = Result,
  Position extends string = ResultLabelDefaultPosition,
> {
  /** The id of the source. It is set as the {@link ResultLabel.source} of its labels. */
  id: string
  /**
   * Fetches the labels of several results.
   *
   * @param results - The results to fetch the labels of.
   * @param context - The {@link ResultLabelsFetchContext}.
   * @returns A promise of the labels of the results, by result id. Results without labels can be
   * left out.
   */
  fetchLabels: (
    results: SomeResult[],
    context: ResultLabelsFetchContext,
  ) => Promise<Dictionary<ResultLabelInput<Position>[]>>
}

/**
 * The configuration of the result labels of a project. It is declared once and used for every
 * result.
 *
 * @remarks How the labels of a result are combined:
 * - The labels of {@link ResultLabelsConfig.labels} and of every source are put together.
 * - If two labels have the same id, the one with the highest priority is kept. On a tie, the
 * first one wins, in this order: the declared labels, then the sources in the order of
 * {@link ResultLabelsConfig.sources}.
 * - The labels are grouped by position and sorted by priority, higher first. Labels with the same
 * priority keep the order above.
 * - {@link ResultLabelsConfig.maxPerPosition} drops the labels over the limit of each position.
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
  /** The sources that provide labels for the results, in order of precedence. */
  sources?: (
    | ResultLabelsSource<SomeResult, Position>
    | ResultLabelsAsyncSource<SomeResult, Position>
  )[]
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
