/**
 * Configuration options for the {@link RelatedPromptsXModule}.
 *
 * @public
 */
export interface RelatedPromptsConfig {
  /**
   * Requests the related prompts only while the `RelatedPromptsTagList` component is visible in
   * the viewport. When it becomes visible again, the request is only made if it is different from
   * the last one.
   *
   * @remarks
   * The visibility is only tracked by the `RelatedPromptsTagList` component. If it is not used,
   * related prompts will never be requested automatically when this option is enabled.
   */
  requestOnlyWhenVisible: boolean
}
