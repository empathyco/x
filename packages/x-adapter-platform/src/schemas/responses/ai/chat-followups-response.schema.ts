import type { AiChatFollowup, AiChatFollowupsResponse } from '@empathyco/x-types'
import type { PlatformAiChatFollowupsResponse } from '../../../types'
import { createTransformSchema } from '@empathyco/x-adapter'
import { isObject } from '@empathyco/x-utils'

/**
 * A prompt that matches any of these asks for a document, which the chat cannot provide. "Word",
 * "excel" and "download" are common words too, so they only count when a file is clearly requested.
 */
const DOCUMENT_REQUESTS: RegExp[] = [
  // Terms that always refer to a document.
  /\b(?:pdfs?|docx|xlsx|spreadsheets?|hojas? de c[aá]lculo)\b/i,
  // Word and Excel files, as in "word document", "excel sheet" or "archivo de excel".
  /\b(?:word|excel) (?:files?|documents?|docs?|format)\b/i,
  /\bexcel (?:sheets?|workbooks?)\b/i,
  /\b(?:archivos?|ficheros?|documentos?|formato|hojas?) (?:de )?(?:word|excel)\b/i,
  // Conversions to them, as in "export this list to Excel" or "exportar a Excel".
  /\bexport(?:s|ed|ing)?(?: (?!to )[\p{L}\p{N}-]+){0,4}? (?:to|as|into|in) (?:an? )?(?:word|excel)\b(?! (?:at|in)\b)/iu,
  /\bconvert(?:s|ed|ing)?(?: (?:it|them|this|that|these|those|the|my|your)(?: [\p{L}\p{N}-]+){0,2}?)? (?:to|into) (?:an? )?(?:word|excel)\b/iu,
  /\b(?:download|save)(?:s|d|ed|ing)?(?: [\p{L}\p{N}-]+){0,3}? (?:as|into) (?:an? )?(?:word|excel)\b/iu,
  /\b(?:exporta|desc[aá]rg|convertir|convi[eé]rt)\p{L}*(?: [\p{L}\p{N}-]+){0,4}? (?:a|en|como) (?:un )?(?:word|excel)\b/iu,
  // Downloads of a file, as in "download the data sheet" or "descargar la ficha".
  /\bdownload(?:s|ed|ing)?(?: (?:it|them) as| as)? (?:the|an?|this|that|these|those|its|my|your) (?:[\p{L}\p{N}'-]+ ){0,2}?(?:files?|documents?|data ?sheets?|brochures?|manuals?|catalog(?:ue)?s?|excel)\b/iu,
  /\bdesc[aá]rg\p{L}* (?:la|el|las|los|una?|unas|unos|es[ae]|est[aeo]|estas|estos|su|tu|mi) (?:[\p{L}\p{N}-]+ ){0,2}?(?:fichas?|archivos?|ficheros?|documentos?|folletos?|manual(?:es)?|cat[aá]logos?|excel)\b/iu,
]

/**
 * Default implementation for the aiChatFollowupsResponseSchema.
 *
 * @remarks The `label` and the `prompt` are trimmed, and a missing one is filled with the other
 * one. The suggestions without any of them are dropped, as well as the ones whose prompt asks for a
 * document: the ones that mention a PDF, DOCX, XLSX or spreadsheet, and the ones that clearly ask
 * for a Word or Excel file, or to download a file. All the remaining ones are returned. To change
 * these rules, replace the mapping with `aiChatFollowupsResponseSchema.$replace(...)`, override the
 * `followups` with `aiChatFollowupsResponseSchema.$override(...)`, or extend the endpoint adapter
 * with another `responseMapper`.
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
  const label = typeof source.label === 'string' ? source.label.trim() : ''
  const prompt = typeof source.prompt === 'string' ? source.prompt.trim() : ''
  const followup = { label: label || prompt, prompt: prompt || label }
  const isDropped =
    !followup.prompt || DOCUMENT_REQUESTS.some(request => request.test(followup.prompt))

  return isDropped ? [] : [followup]
}
