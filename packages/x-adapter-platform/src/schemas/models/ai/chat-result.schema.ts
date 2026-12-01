import type { Result } from '@empathyco/x-types'
import type { PlatformResultSource } from '../../source.types'
import { createTransformSchema } from '@empathyco/x-adapter'
import { getTaggingInfoFromUrl } from '../../../mappers/url.utils'
import { resultSchema } from '../result.schema'

/**
 * Default implementation for the result of the AI chat.
 *
 * @remarks It maps the result with the `resultSchema`, including its overrides, but the only
 * tagging of the result is `promptClick` and `promptAdd2Cart`. The `tagging` of the source is not
 * passed to the `resultSchema`, and the one that its overrides may add is discarded.
 * @public
 */
export const aiChatResultSchema = createTransformSchema<PlatformResultSource, Result>({
  transform: (source, context): Result => {
    const { tagging, ...sourceWithoutTagging } = source
    // The shared schema is used when parsing, so the overrides applied after the import also count.
    const { tagging: _discardedTagging, ...result } = resultSchema.parse(
      sourceWithoutTagging,
      context,
    )

    return {
      ...result,
      ...(tagging && {
        tagging: {
          promptClick: getTaggingInfoFromUrl(tagging.promptClick as string),
          promptAdd2Cart: getTaggingInfoFromUrl(tagging.promptAdd2Cart as string),
        },
      }),
    }
  },
})
