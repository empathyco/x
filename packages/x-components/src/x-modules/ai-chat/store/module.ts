import type { AiChatFollowup } from '@empathyco/x-types'
import type { Dictionary } from '@empathyco/x-utils'
import type { QueryOrigin, QueryOriginInit } from '../../../types'
import type {
  AiChatActionContext,
  AiChatMessageInput,
  AiChatRunFootprint,
  AiChatState,
  AiChatXStoreModule,
} from './types'
import { XPlugin } from '../../../plugins'
import { mergeConfig, setConfig } from '../../../store/utils/config-store.utils'
import { createOrigin } from '../../../utils/origin'
import { getAiChatController } from './chat.controller'
import { abortAiChatFollowups, requestAiChatFollowups } from './followups.controller'
import {
  applyChatState,
  createAiChatState,
  mergeRunFootprint,
  parseChatMessageInput,
} from './utils'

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
 * {@link XStoreModule} for the ai chat module.
 *
 * This is the Vuex fallback of the module. When the module has a Pinia store (the default), the
 * state is held by Pinia and exposed through Vuex by the coexistence layer, and this module is not
 * registered. See issue #2210.
 *
 * @remarks Unlike the Pinia store, it has no `dispose` hook, so `XPlugin.resetInstance()` does not
 * abort a run in progress nor a follow-ups request in flight. It is only used when the host
 * overrides the module through `__PRIVATE__xModules`, and it will be removed with the migration.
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
    setQuery(state: AiChatState, query: string) {
      state.query = query
    },
    setIsDockOpen(state: AiChatState, isDockOpen: boolean) {
      state.isDockOpen = isDockOpen
    },
    setIsChatOpen(state: AiChatState, isChatOpen: boolean) {
      state.isChatOpen = isChatOpen
    },
    applyChatState,
    setFollowups(state: AiChatState, followups: AiChatFollowup[]) {
      state.followups = followups
    },
    setRunFootprint(state: AiChatState, footprint: Partial<AiChatRunFootprint>) {
      mergeRunFootprint(state, footprint)
    },
  },
  actions: {
    async sendChatMessage(context, input: AiChatMessageInput) {
      const { content, parameters } = parseChatMessageInput(input)
      return chatOf(context).send(content, parameters)
    },
    stopChat(context) {
      chatOf(context).stop()
    },
    resetChat(context) {
      chatOf(context).reset()
    },
    async fetchAndSaveFollowups(context) {
      return requestAiChatFollowups(XPlugin.store, {
        getState: () => context.state,
        setFollowups: followups => context.commit('setFollowups', followups),
      })
    },
    cancelFollowups(context) {
      abortAiChatFollowups(XPlugin.store)
      context.commit('setFollowups', [])
    },
    saveOrigin(context, queryOriginInit: QueryOriginInit) {
      context.commit('setOrigin', createOrigin(queryOriginInit) as QueryOrigin | null)
    },
  },
}
