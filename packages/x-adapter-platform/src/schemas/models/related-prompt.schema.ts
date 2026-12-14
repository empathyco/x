import type { RelatedPrompt } from '@empathyco/x-types'
import type { PlatformRelatedPromptSource } from '../source.types'
import { createTransformSchema } from '@empathyco/x-adapter'
import { defined } from '../utils'

/**
 * Default implementation for the RelatedPromptSchema.
 *
 * @public
 */
export const relatedPromptSchema = createTransformSchema<
  PlatformRelatedPromptSource,
  RelatedPrompt
>({
  transform: (source): RelatedPrompt => ({
    modelName: 'RelatedPrompt',
    ...defined<
      Pick<RelatedPrompt, 'nextQueries' | 'suggestionText' | 'suggestionImageUrl' | 'type'>
    >({
      nextQueries: source.nextQueries,
      suggestionText: source.suggestionText,
      suggestionImageUrl: source.suggestionImageUrl,
      type: source.type,
    }),
  }),
})
