/**
 * Related prompt model for the `platform` API.
 *
 * @public
 */
export interface PlatformRelatedPrompt {
  nextQueries: string[]
  suggestionText: string
  suggestionImageUrl: string
  type: 'SYNTHETIC' | 'CURATED'
}
