import type { InternalSearchRequest, InternalSearchResponse } from '../search/index'
import {
  createWiring,
  filter,
  filterTruthyPayload,
  namespacedWireCommit,
  namespacedWireDispatch,
  namespacedWireDispatchWithoutPayload,
} from '../../wiring'

/** AI chat XModule name. */
const moduleName = 'aiChat'
/** WireCommit for AiChatXModule. */
const wireCommit = namespacedWireCommit(moduleName)
/** WireDispatch for AiChatXModule. */
const wireDispatch = namespacedWireDispatch(moduleName)

/** Sets the AI chat state `params`. */
const setExtraParamsWire = wireCommit('setParams')

/** Sets the AI chat state `searchTotalResults`. */
const setSearchTotalResultsWire = wireCommit(
  'setSearchTotalResults',
  ({ eventPayload }: { eventPayload: { totalResults: number } }) => eventPayload.totalResults,
)

/** Resets the AI chat state `searchTotalResults`. */
const resetSearchTotalResultsWire = wireCommit('setSearchTotalResults', 0)

/** Sets the AI chat state `query`. */
const setQueryWire = wireCommit(
  'setQuery',
  ({ eventPayload: { request } }: { eventPayload: InternalSearchResponse }) => request.query,
)

/** Resets the AI chat state `query`. */
const resetQueryWire = wireCommit('setQuery', '')

/** Resets the AI chat state `query` when there is no search request, as the query is empty. */
const resetQueryIfNoRequestWire = filterTruthyPayload<InternalSearchRequest | null>(resetQueryWire)

/** Resets the AI chat state `searchTotalResults` when there is no search request. */
const resetSearchTotalResultsIfNoRequestWire = filterTruthyPayload<InternalSearchRequest | null>(
  resetSearchTotalResultsWire,
)

/** Opens the dock. */
const openDockWire = wireCommit('setIsDockOpen', true)

/** Closes the dock. */
const closeDockWire = wireCommit('setIsDockOpen', false)

/** Opens the fullscreen chat. */
const openChatWire = wireCommit('setIsChatOpen', true)

/** Closes the fullscreen chat. */
const closeChatWire = wireCommit('setIsChatOpen', false)

/** Sets the origin for the AI chat requests. */
const saveAiChatOriginWire = wireDispatch('saveOrigin', ({ metadata }) => metadata)

/** Sends the message the user typed in the `AiChatPrompt` component. */
const sendChatMessageWire = wireDispatch('sendChatMessage')

/** Stops the run in progress when the user clicks the stop button of the `AiChatPrompt`. */
const stopChatWire = wireDispatch('stopChat')

/** WireDispatchWithoutPayload for AiChatXModule. */
const wireDispatchWithoutPayload = namespacedWireDispatchWithoutPayload(moduleName)

/** Cancels the follow-ups request in flight and empties the follow-ups, unless the run finished. */
const cancelFollowupsWire = filter(
  wireDispatchWithoutPayload('cancelFollowups'),
  ({ eventPayload }) => eventPayload !== 'finished',
)

/** Requests the follow-ups when the run finishes. */
const fetchAndSaveFollowupsWire = filter(
  wireDispatchWithoutPayload('fetchAndSaveFollowups'),
  ({ eventPayload }) => eventPayload === 'finished',
)

/** Cancels the follow-ups request in flight and empties the follow-ups, in a new conversation. */
const cancelFollowupsOnThreadChangeWire = wireDispatchWithoutPayload('cancelFollowups')

/**
 * Wiring configuration for the {@link AiChatXModule | AI chat module}.
 *
 * The order of the keys matters when the module is registered lazily: each event replays its last
 * value in this order, and the bus does not keep the order between different events. The resets of
 * the user events go first, the search response overrides them, and the search request, whose last
 * value is the current one, resets the query only if there is no search now.
 *
 * @internal
 */
export const aiChatWiring = createWiring({
  ExtraParamsChanged: {
    setExtraParamsWire,
  },
  UserClearedQuery: {
    resetQueryWire,
    resetSearchTotalResultsWire,
  },
  UserBrowsedToCategory: {
    resetQueryWire,
    resetSearchTotalResultsWire,
  },
  SearchResponseChanged: {
    setQueryWire,
    setSearchTotalResultsWire,
    saveAiChatOriginWire,
  },
  SearchRequestUpdated: {
    resetQueryIfNoRequestWire,
    resetSearchTotalResultsIfNoRequestWire,
  },
  AiChatRunStatusChanged: {
    cancelFollowupsWire,
    fetchAndSaveFollowupsWire,
  },
  AiChatThreadChanged: {
    cancelFollowupsOnThreadChangeWire,
  },
  UserSentAChatMessage: {
    sendChatMessageWire,
  },
  UserClickedStopAiChat: {
    stopChatWire,
  },
  UserOpenedAiChatDock: {
    openDockWire,
  },
  UserClosedAiChatDock: {
    closeDockWire,
  },
  UserOpenedAiChat: {
    openChatWire,
    closeDockWire,
  },
  UserClosedAiChat: {
    closeChatWire,
    openDockWire,
  },
})
