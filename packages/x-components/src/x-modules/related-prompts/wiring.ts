import type { AnyWire } from '../../wiring/wiring.types'
import type { QueryPreviewInfo } from '../queries-preview/store/types'
import {
  namespacedWireCommit,
  namespacedWireCommitWithoutPayload,
  namespacedWireDispatch,
  namespacedWireDispatchWithoutPayload,
} from '../../wiring/namespaced-wires.factory'
import { filter } from '../../wiring/wires.operators'
import { createWiring } from '../../wiring/wiring.utils'

/** `relatedPrompts` XModule name. */
const moduleName = 'relatedPrompts'
/** WireCommit for RelatedPromptsXModule. */
const wireCommit = namespacedWireCommit(moduleName)
/** WireCommitWithoutPayload for RelatedPromptsXModule. */
const wireCommitWithoutPayload = namespacedWireCommitWithoutPayload(moduleName)
/** WireDispatch for RelatedPromptsXModule.*/
const wireDispatch = namespacedWireDispatch(moduleName)
/** WireDispatchWithoutPayload for RelatedPromptsXModule. */
const wireDispatchWithoutPayload = namespacedWireDispatchWithoutPayload(moduleName)

/** Sets the related prompts state from URL data. */
const setUrlParams = wireDispatch('setUrlParams')
/** Sets the related prompts state `params`. */
const setExtraParams = wireCommit('setParams')

/** Sets the related prompts state `query`. */
const setRelatedPromptsQuery = wireCommit('setQuery')
/** Sets the related prompts state `query` to a empty string. */
const resetRelatedPromptsQuery = wireCommit('setQuery', '')
/** Sets the related prompts state `query` from the payload. */
const setRelatedPromptsQueryFromPreview = wireCommit(
  'setQuery',
  ({ eventPayload: { query } }) => query,
)
/** Sets the related prompts state `selectedQuery`. */
const setRelatedPromptQuery = wireCommit('setSelectedQuery')
/** Sets the related prompts state `selectedPrompt`. */
const setRelatedPrompt = wireCommit('setSelectedPrompt')
/** Sets the related prompts state `relatedTags`.*/
const setRelatedPromptsRelatedTags = wireCommit('setRelatedPromptsRelatedTags')
/** Sets whether the `RelatedPromptsTagList` component is visible in the viewport or not. */
const setRelatedPromptsIsVisible = wireCommit('setIsVisible')
/**
 * Sets the `RelatedPromptsTagList` component as not visible, so the related prompts of a new query
 * or related tags are not requested until it is visible after the search response.
 */
const resetRelatedPromptsIsVisible = wireCommit('setIsVisible', false)
/** Fetches and saves the related prompts response. */
const fetchAndSaveRelatedPrompts = wireDispatch('fetchAndSaveRelatedPrompts')
/** Fetches the same request and saves the related prompts response. */
const reloadRelatedPromptsRequestWire = wireDispatch(
  'fetchAndSaveRelatedPrompts',
  ({ getters }) => getters.request,
)
/** Cancels the fetch and save related prompts response. */
const cancelFetchAndSaveRelatedPrompts = wireDispatchWithoutPayload(
  'cancelFetchAndSaveRelatedPrompts',
)

/** Resets the related prompts state. */
const resetRelatedPromptsState = wireCommitWithoutPayload('resetRelatedPromptsState')
/** Resets the selected related prompt number. */
const resetRelatedPrompt = wireCommitWithoutPayload('resetSelectedPrompt')

/**
 * Makes a wire run only when `requestOnlyWhenVisible` is enabled and the accepted query is
 * different from the query of the last related prompts request.
 *
 * @remarks
 * When `requestOnlyWhenVisible` is enabled, the related prompts of a new query are not requested
 * until the `RelatedPromptsTagList` is visible, so the ones in the state would belong to the
 * previous query meanwhile. Comparing with `lastRequest` keeps the related prompts when the same
 * query is accepted again, as they would not be requested again, and doesn't depend on the order
 * of the wire that sets the query.
 *
 * @param wire - The wire to filter.
 * @param getQuery - Retrieves the accepted query from the event payload.
 * @returns The filtered wire.
 */
function whenAcceptedQueryIsOutdated<Payload>(
  wire: AnyWire,
  getQuery: (payload: Payload) => string,
) {
  return filter<Payload>(wire, ({ eventPayload, store }) => {
    const { config, lastRequest } = store.state.x.relatedPrompts
    return config.requestOnlyWhenVisible && getQuery(eventPayload).trim() !== lastRequest?.query
  })
}

/**
 * Makes a wire run only when `requestOnlyWhenVisible` is enabled and the search module is
 * registered.
 *
 * @remarks
 * Projects usually render the `RelatedPromptsTagList` depending on the search response (e.g. only
 * when there are few results). When a new query is accepted or the related tags change, the
 * component may still be visible with the results of the previous search, so the related prompts
 * would be requested before knowing if they are going to be displayed. Setting it as not visible
 * waits for the component to confirm it is still visible once the search response is rendered.
 * Without the search module there is no search response to wait for, so the related prompts are
 * requested as soon as the component is visible.
 *
 * @param wire - The wire to filter.
 * @returns The filtered wire.
 */
function whenVisibilityDependsOnSearch<Payload>(wire: AnyWire) {
  return filter<Payload>(
    wire,
    ({ store }) =>
      store.state.x.relatedPrompts.config.requestOnlyWhenVisible && !!store.state.x.search,
  )
}

/**
 * Wiring configuration for the {@link RelatedPromptsXModule | related prompts module}.
 *
 * @internal
 */
export const relatedPromptsWiring = createWiring({
  ParamsLoadedFromUrl: {
    setUrlParams,
  },
  ExtraParamsChanged: {
    setExtraParams,
  },
  UserAcceptedAQuery: {
    cancelFetchAndSaveRelatedPrompts: whenAcceptedQueryIsOutdated(
      cancelFetchAndSaveRelatedPrompts,
      (query: string) => query,
    ),
    resetRelatedPromptsState: whenAcceptedQueryIsOutdated(
      resetRelatedPromptsState,
      (query: string) => query,
    ),
    resetRelatedPromptsIsVisible: whenAcceptedQueryIsOutdated(
      whenVisibilityDependsOnSearch(resetRelatedPromptsIsVisible),
      (query: string) => query,
    ),
    setRelatedPromptsQuery,
    resetRelatedPrompt,
  },
  UserAcceptedAQueryPreview: {
    cancelFetchAndSaveRelatedPrompts: whenAcceptedQueryIsOutdated(
      cancelFetchAndSaveRelatedPrompts,
      ({ query }: QueryPreviewInfo) => query,
    ),
    resetRelatedPromptsState: whenAcceptedQueryIsOutdated(
      resetRelatedPromptsState,
      ({ query }: QueryPreviewInfo) => query,
    ),
    resetRelatedPromptsIsVisible: whenAcceptedQueryIsOutdated(
      whenVisibilityDependsOnSearch(resetRelatedPromptsIsVisible),
      ({ query }: QueryPreviewInfo) => query,
    ),
    setRelatedPromptsQueryFromPreview,
    resetRelatedPrompt,
  },
  UserClearedQuery: {
    cancelFetchAndSaveRelatedPrompts,
    resetRelatedPromptsState,
    setRelatedPromptsQuery,
  },
  UserBrowsedToCategory: {
    cancelFetchAndSaveRelatedPrompts,
    resetRelatedPromptsState,
    resetRelatedPromptsQuery,
  },
  RelatedPromptsRequestUpdated: {
    fetchAndSaveRelatedPrompts,
  },
  RelatedPromptsVisibilityChanged: {
    setRelatedPromptsIsVisible,
  },
  UserSelectedARelatedPrompt: {
    setRelatedPrompt,
  },
  UserSelectedARelatedPromptQuery: {
    setRelatedPromptQuery,
  },
  SearchRequestChanged: {
    resetRelatedPrompt: filter(
      resetRelatedPrompt,
      // Avoid reset selected prompt just after restored from URL with ParamsLoadedFromUrl event
      ({ store }) => store.state.x.search.origin !== 'url:external',
    ),
  },
  SelectedRelatedTagsChanged: {
    resetRelatedPromptsIsVisible: whenVisibilityDependsOnSearch(resetRelatedPromptsIsVisible),
    setRelatedPromptsRelatedTags,
  },
  ReloadRelatedPromptsRequested: {
    resetRelatedPromptsState,
    reloadRelatedPromptsRequestWire,
  },
})
