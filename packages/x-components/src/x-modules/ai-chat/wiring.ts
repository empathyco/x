import type { InternalSearchResponse } from '../search/index'
import {
  createWiring,
  filter,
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
 * @internal
 */
export const aiChatWiring = createWiring({
  ExtraParamsChanged: {
    setExtraParamsWire,
  },
  SearchResponseChanged: {
    setQueryWire,
    setSearchTotalResultsWire,
    saveAiChatOriginWire,
  },
  AiChatRunStatusChanged: {
    cancelFollowupsWire,
    fetchAndSaveFollowupsWire,
  },
  AiChatThreadChanged: {
    cancelFollowupsOnThreadChangeWire,
  },
  UserClearedQuery: {
    resetQueryWire,
    resetSearchTotalResultsWire,
  },
  UserBrowsedToCategory: {
    resetQueryWire,
    resetSearchTotalResultsWire,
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
