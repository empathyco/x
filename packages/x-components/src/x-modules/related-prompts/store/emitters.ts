import type { RelatedPromptsState } from './types'
import { deepEqual } from '@empathyco/x-utils'
import { createStoreEmitters } from '../../../store'
import { relatedPromptsXStoreModule } from './module'

/**
 * Whether the related prompts can be requested. When `requestOnlyWhenVisible` is enabled, they are
 * only requested while the `RelatedPromptsTagList` is visible, or while there is a selected
 * related prompt (e.g. restored from the URL), which needs the related prompts to be displayed.
 *
 * @remarks
 * The state is not destructured, so `isVisible` and `selectedPrompt` are only read (and watched by
 * the emitter) when `requestOnlyWhenVisible` is enabled.
 *
 * @param state - The related prompts module state.
 * @returns `true` if the related prompts can be requested.
 */
const shouldRequest = (state: RelatedPromptsState): boolean =>
  !state.config.requestOnlyWhenVisible || state.isVisible || state.selectedPrompt !== -1

/**
 * {@link StoreEmitters} For the related-prompts module.
 *
 * @internal
 */
export const relatedPromptsStoreEmitters = createStoreEmitters(relatedPromptsXStoreModule, {
  RelatedPromptsRequestUpdated: {
    selector: (state, getters) => (shouldRequest(state) ? getters.request : null),
    // The `request` getter may return a new object with the same content every time the selector
    // runs, so the request is only emitted when its content changes.
    filter: (newValue, oldValue, state) =>
      state.config.requestOnlyWhenVisible
        ? shouldRequest(state) &&
          newValue !== state.lastRequest &&
          (!newValue || !state.lastRequest || !deepEqual(newValue, state.lastRequest))
        : true,
  },
  SelectedRelatedPromptChanged: state => state.selectedPrompt,
  RelatedPromptsResponseChanged: state => state.relatedPrompts,
})
