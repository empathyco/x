import type { AiChatFollowup, AiChatFollowupsResponse } from '@empathyco/x-types'
import type { PlatformAiChatFollowupsResponse } from '../../../types'
import { createTransformSchema } from '@empathyco/x-adapter'
import { isObject } from '@empathyco/x-utils'

/** Matches the prompts that ask for documents or downloads, which the chat cannot provide. */
const DOCUMENT_CENTRIC_PROMPT =
  /\b(?:pdfs?|excel|word|docx|xlsx|spreadsheets?|hojas? de c[aá]lculo|download\w*|descarg\w*)\b/i

/**
 * Default implementation for the aiChatFollowupsResponseSchema.
 *
 * @remarks A missing `label` or `prompt` is filled with the other one, and the suggestions without
 * any of them are dropped, as well as the ones whose prompt asks for a document or a download. All
 * the remaining ones are returned. To change these rules, replace the mapping with
 * `aiChatFollowupsResponseSchema.$replace(...)`, override the `followups` with
 * `aiChatFollowupsResponseSchema.$override(...)`, or extend the endpoint adapter with another
 * `responseMapper`.
 * @public
 */
export const aiChatFollowupsResponseSchema = createTransformSchema<
  PlatformAiChatFollowupsResponse,
  AiChatFollowupsResponse
>({
  transform: ({ suggestions }) => ({
    followups: Array.isArray(suggestions) ? suggestions.flatMap(mapFollowup) : [],
  }),
})

/**
 * Maps a suggestion of the response.
 *
 * @param suggestion - The suggestion that the API returns, which may have any shape.
 * @returns A list with the follow-up, or an empty list if the suggestion has to be dropped.
 */
function mapFollowup(suggestion: unknown): AiChatFollowup[] {
  const source = isObject(suggestion) ? suggestion : {}
  const label = typeof source.label === 'string' ? source.label : ''
  const prompt = typeof source.prompt === 'string' ? source.prompt : ''
  const followup = { label: label || prompt, prompt: prompt || label }

  return followup.prompt && !DOCUMENT_CENTRIC_PROMPT.test(followup.prompt) ? [followup] : []
}
