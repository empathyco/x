import type { Result } from '@empathyco/x-types'
import type { Dictionary } from '@empathyco/x-utils'
import type { StyleValue } from 'vue'
import type { VueCSSClasses } from '../../utils/types'
import type { SnippetConfig } from '../../x-installer/api/api.types'

/**
 * The premade positions of the result labels drawn over the result image. They are laid out as
 * a 3x3 grid: vertical position (`top`, `middle`, `bottom`) and horizontal position (`start`,
 * `center`, `end`). `start` and `end` are logical, so they are mirrored in right-to-left
 * languages.
 *
 * @public
 */
export const RESULT_LABEL_IMAGE_POSITIONS = [
  'image-top-start',
  'image-top-center',
  'image-top-end',
  'image-middle-start',
  'image-middle-center',
  'image-middle-end',
  'image-bottom-start',
  'image-bottom-center',
  'image-bottom-end',
] as const

/**
 * The premade positions of the result labels rendered in the flow of the result card, before or
 * after its main parts.
 *
 * @public
 */
export const RESULT_LABEL_INLINE_POSITIONS = [
  'before-image',
  'after-image',
  'before-title',
  'after-title',
  'before-price',
  'after-price',
] as const

/**
 * A premade position drawn over the result image.
 *
 * @public
 */
export type ResultLabelImagePosition = (typeof RESULT_LABEL_IMAGE_POSITIONS)[number]

/**
 * A premade position rendered in the flow of the result card.
 *
 * @public
 */
export type ResultLabelInlinePosition = (typeof RESULT_LABEL_INLINE_POSITIONS)[number]

/**
 * Any of the premade positions of the result labels.
 *
 * @public
 */
export type ResultLabelPremadePosition = ResultLabelImagePosition | ResultLabelInlinePosition

/**
 * The position of a result label in the result card. It is one of the premade positions or a
 * custom one: any other string names an area that the project places in its result card.
 *
 * @remarks The premade positions are only a contract between the labels and the result card: the
 * card decides where each of them is rendered.
 *
 * @public
 */
export type ResultLabelPosition = ResultLabelPremadePosition | (string & {})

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
 * @public
 */
export interface ResultLabel {
  /**
   * The id of the label. It must be unique among the labels of a result. It can be used by the
   * project to style the label (e.g. `new`, `black-friday`, `free-shipping`).
   */
  id: string
  /** The position of the label in the result card. */
  position: ResultLabelPosition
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
export type ResultLabelInput = Omit<ResultLabel, 'source'>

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
export interface ResultLabelConfig<SomeResult extends Result = Result> {
  /** The id of the label. It must be unique among the labels of the config. */
  id: string
  /** The position of the label in the result card. */
  position: ResultLabelPosition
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
export interface ResultLabelsSource<SomeResult extends Result = Result> {
  /** The id of the source. It is set as the {@link ResultLabel.source} of its labels. */
  id: string
  /**
   * Returns the labels of a result.
   *
   * @param context - The {@link ResultLabelContext} of the result.
   * @returns The labels of the result, if any.
   */
  getLabels: (context: ResultLabelContext<SomeResult>) => ResultLabelInput[] | undefined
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
export interface ResultLabelsAsyncSource<SomeResult extends Result = Result> {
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
  ) => Promise<Dictionary<ResultLabelInput[]>>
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
 * @public
 */
export interface ResultLabelsConfig<SomeResult extends Result = Result> {
  /** The labels declared by the project. */
  labels?: ResultLabelConfig<SomeResult>[]
  /** The sources that provide labels for the results, in order of precedence. */
  sources?: (ResultLabelsSource<SomeResult> | ResultLabelsAsyncSource<SomeResult>)[]
  /**
   * The maximum number of labels of each position. A number applies to every position, and a
   * dictionary sets it by position. Positions without a limit show all their labels.
   */
  maxPerPosition?: number | Partial<Record<ResultLabelPosition, number>>
}

/**
 * The labels of a result, grouped by position and sorted by priority.
 *
 * @public
 */
export type ResultLabelsByPosition = Partial<Record<ResultLabelPosition, ResultLabel[]>>
