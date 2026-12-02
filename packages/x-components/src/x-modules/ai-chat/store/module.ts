import type { Dictionary } from '@empathyco/x-utils'
import type { QueryOrigin, QueryOriginInit } from '../../../types'
import type { AgUiChatState, AgUiRunParameters } from '../agui'
import type {
  AiChatActionContext,
  AiChatMessageInput,
  AiChatState,
  AiChatXStoreModule,
} from './types'
import { randomUUID } from '@ag-ui/client'
import { XPlugin } from '../../../plugins'
import { mergeConfig, setConfig } from '../../../store/utils/config-store.utils'
import { createOrigin } from '../../../utils/origin'
import { getAiChatController } from './chat.controller'

/**
 * Creates the initial state of the AI chat module.
 *
 * @returns The initial state.
 * @internal
 */
export function createAiChatState(): AiChatState {
  return {
    config: {},
    params: {},
    origin: null,
    searchTotalResults: 0,
    threadId: randomUUID(),
    runId: undefined,
    status: 'idle',
    error: undefined,
    outcome: undefined,
    interrupts: [],
    messages: [],
  }
}

/**
 * Gets the AG-UI chat that backs the module, exposing it through the Vuex store.
 *
 * @param context - The context of the module actions.
 * @returns The AG-UI chat.
 * @internal
 */
function chatOf(context: AiChatActionContext) {
  return getAiChatController(XPlugin.store, {
    getParams: () => context.state.params,
    getThreadId: () => context.state.threadId,
    getCustomEventHandlers: () => context.state.config.customEventHandlers,
    onStateChange: snapshot => context.commit('applyChatState', snapshot),
  })
}

/**
 * Applies a snapshot of the AG-UI conversation to the state.
 *
 * @param state - The state of the module.
 * @param snapshot - The snapshot to apply.
 * @internal
 */
export function applyChatState(state: AiChatState, snapshot: AgUiChatState): void {
  state.threadId = snapshot.threadId
  state.runId = snapshot.runId
  state.status = snapshot.status
  state.error = snapshot.error
  state.outcome = snapshot.outcome
  state.interrupts = snapshot.interrupts
  state.messages = snapshot.messages
}

/**
 * {@link XStoreModule} for the ai chat module.
 *
 * This is the Vuex fallback of the module. When the module has a Pinia store (the default), the
 * state is held by Pinia and exposed through Vuex by the coexistence layer, and this module is not
 * registered. See issue #2210.
 *
 * @internal
 */
export const aiChatXStoreModule: AiChatXStoreModule = {
  state: createAiChatState,
  getters: {},
  mutations: {
    setConfig,
    mergeConfig,
    setParams(state: AiChatState, params: Dictionary<unknown>) {
      state.params = params
    },
    setOrigin(state: AiChatState, origin: QueryOrigin | null) {
      state.origin = origin
    },
    setSearchTotalResults(state: AiChatState, totalResults: number) {
      state.searchTotalResults = totalResults
    },
    applyChatState,
  },
  actions: {
    async sendChatMessage(context, input: AiChatMessageInput) {
      const { content, parameters }: { content: string; parameters?: AgUiRunParameters } =
        typeof input === 'string' ? { content: input } : input
      return chatOf(context).send(content, parameters)
    },
    stopChat(context) {
      chatOf(context).stop()
    },
    resetChat(context) {
      chatOf(context).reset()
    },
    saveOrigin(context, queryOriginInit: QueryOriginInit) {
      context.commit('setOrigin', createOrigin(queryOriginInit) as QueryOrigin | null)
    },
  },
}
