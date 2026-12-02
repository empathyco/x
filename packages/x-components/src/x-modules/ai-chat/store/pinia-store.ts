import type { Dictionary } from '@empathyco/x-utils'
import type { QueryOrigin, QueryOriginInit } from '../../../types'
import type { AgUiChatState } from '../agui'
import type { AiChatConfig } from '../config.types'
import type { AiChatMessageInput, AiChatState } from './types'
import { defineXStore } from '../../../store/pinia/define-x-store'
import { createOrigin } from '../../../utils/origin'
import { disposeAiChatController, getAiChatController } from './chat.controller'
import { applyChatState, createAiChatState } from './module'

/**
 * Gets the AG-UI chat that backs the Pinia store. It is not part of the state, as it is not
 * serializable: the chat controller keeps it, keyed by the store.
 *
 * @param store - The Pinia store.
 * @returns The AG-UI chat.
 * @internal
 */
function chatOf(store: AiChatState & { applyChatState: (snapshot: AgUiChatState) => void }) {
  return getAiChatController(store, {
    getParams: () => store.params,
    getThreadId: () => store.threadId,
    getCustomEventHandlers: () => store.config.customEventHandlers,
    onStateChange: snapshot => {
      store.applyChatState(snapshot)
    },
  })
}

/**
 * The Pinia store of the AI chat module. It mirrors the Vuex {@link aiChatXStoreModule}.
 *
 * The state is exposed through the Vuex store by the coexistence layer, so the public Vuex API
 * keeps working. See issue #2210.
 *
 * @internal
 */
export const aiChatXStore = defineXStore('aiChat', {
  state: createAiChatState,
  actions: {
    setConfig(config: AiChatConfig) {
      this.config = config
    },
    mergeConfig(config: Partial<AiChatConfig>) {
      Object.assign(this.config, config)
    },
    setParams(params: Dictionary<unknown>) {
      this.params = params
    },
    setOrigin(origin: QueryOrigin | null) {
      this.origin = origin
    },
    setSearchTotalResults(totalResults: number) {
      this.searchTotalResults = totalResults
    },
    applyChatState(snapshot: AgUiChatState) {
      this.$patch(state => {
        applyChatState(state, snapshot)
      })
    },
    saveOrigin(queryOriginInit: QueryOriginInit) {
      this.origin = createOrigin(queryOriginInit) as QueryOrigin | null
    },
    async sendChatMessage(input: AiChatMessageInput): Promise<void> {
      const { content, parameters } = typeof input === 'string' ? { content: input } : input
      return chatOf(this).send(content, parameters)
    },
    stopChat() {
      chatOf(this).stop()
    },
    resetChat() {
      chatOf(this).reset()
    },
  },
  bridge: {
    mutations: [
      'setParams',
      'setOrigin',
      'setSearchTotalResults',
      'setConfig',
      'mergeConfig',
      'applyChatState',
    ],
    actions: ['sendChatMessage', 'stopChat', 'resetChat', 'saveOrigin'],
  },
  dispose: store => {
    disposeAiChatController(store)
  },
})
