import type { Identifiable } from '../identifiable.model'
import type { NamedModel } from '../named-model.model'
import type { Taggable } from '../tagging.model'
import type { ResultIdentifier } from './result-identifier.model'
import type { ResultLabel, ResultLabelPosition } from './result-label.model'
import type { ResultPrice } from './result-price.model'
import type { ResultRating } from './result-rating.model'

/**
 * A search result.
 *
 * @public
 */
export interface Result extends NamedModel<'Result' | 'VendorResult'>, Identifiable, Taggable {
  /** The type of the result: product, article, pack, etc... */
  type?: string
  /** Images of the result. It should be the URLs. */
  images?: string[]
  /** Result name. */
  name?: string
  /** {@link ResultPrice | Result price}.  */
  price?: ResultPrice
  /** {@link ResultRating | Result rating}.  */
  rating?: ResultRating
  /** {@link ResultIdentifier | Result identifier}.  */
  identifier?: ResultIdentifier
  /** Result URL to redirect to PDP.  */
  url?: string
  /** Flag if the results has been added to the wishlist or not. */
  isWishlisted?: boolean
  /** {@link ResultVariant | Variants of the result}.  */
  variants?: ResultVariant[]
  /**
   * {@link ResultLabel | Labels of the result} (badges, ribbons…), mapped by the adapter from the
   * feed or the index, most important first: they are rendered in this order. Their positions
   * are usually the {@link ResultLabelPosition | shared ones}; a project with its own positions
   * can narrow them in its own result type (e.g. `labels?: ResultLabel<MyPositions>[]`).
   * A {@link ResultVariant | variant} has its own labels: they replace the ones of the result
   * instead of being merged with them.
   */
  labels?: ResultLabel<string>[]
}

/**
 * A result variant.
 *
 * @public
 */
export interface ResultVariant extends Omit<Result, 'id' | 'modelName' | 'tagging'> {}
