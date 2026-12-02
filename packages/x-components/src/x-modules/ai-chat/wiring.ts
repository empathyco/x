import { createWiring, namespacedWireCommit, namespacedWireDispatch } from '../../wiring'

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

/** Sets the origin for the AI chat requests. */
const saveAiChatOriginWire = wireDispatch('saveOrigin', ({ metadata }) => metadata)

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
    setSearchTotalResultsWire,
    saveAiChatOriginWire,
  },
})
