import type { Dictionary } from '@empathyco/x-utils'
import type { QueryOrigin, QueryOriginInit } from '../../../types'
import type { AgUiChatState } from '../agui'
import type { AiChatConfig } from '../config.types'
import type { AiChatMessageInput, AiChatState } from './types'
import { randomUUID } from '@ag-ui/client'
import { defineXStore } from '../../../store/pinia/define-x-store'
import { createOrigin } from '../../../utils/origin'
import { getAiChatController } from './chat.controller'

/**
 * The state of the AI chat module, as a slice of a Pinia store.
 *
 * @internal
 */
interface AiChatStoreApi extends AiChatState {
  applyChatState: (snapshot: AgUiChatState) => void
}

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
 * Gets the AG-UI chat that backs the store of `self`.
 *
 * @param self - The store that owns the chat.
 * @returns The AG-UI chat.
 * @internal
 */
function chatOf(self: AiChatStoreApi) {
  return getAiChatController(self, {
    getParams: () => self.params,
    getThreadId: () => self.threadId,
    getCustomEventHandlers: () => self.config.customEventHandlers,
    onStateChange: snapshot => self.applyChatState(snapshot),
  })
}

/**
 * The Pinia store of the AI chat module.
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
      ;(this as unknown as AiChatState).config = config
    },
    mergeConfig(config: Partial<AiChatConfig>) {
      Object.assign((this as unknown as AiChatState).config, config)
    },
    setParams(params: Dictionary<unknown>) {
      ;(this as unknown as AiChatState).params = params
    },
    setOrigin(origin: QueryOrigin | null) {
      ;(this as unknown as AiChatState).origin = origin
    },
    setSearchTotalResults(totalResults: number) {
      ;(this as unknown as AiChatState).searchTotalResults = totalResults
    },
    applyChatState(snapshot: AgUiChatState) {
      const state = this as unknown as AiChatState
      state.threadId = snapshot.threadId
      state.runId = snapshot.runId
      state.status = snapshot.status
      state.error = snapshot.error
      state.outcome = snapshot.outcome
      state.interrupts = snapshot.interrupts
      state.messages = snapshot.messages
    },
    saveOrigin(queryOriginInit: QueryOriginInit) {
      ;(this as unknown as AiChatState).origin = createOrigin(queryOriginInit) as QueryOrigin | null
    },
    async sendChatMessage(input: AiChatMessageInput) {
      const { content, parameters } = typeof input === 'string' ? { content: input } : input
      return chatOf(this as unknown as AiChatStoreApi).send(content, parameters)
    },
    stopChat() {
      chatOf(this as unknown as AiChatStoreApi).stop()
    },
    resetChat() {
      chatOf(this as unknown as AiChatStoreApi).reset()
    },
  },
  bridge: {
    mutations: ['setParams', 'setOrigin', 'setSearchTotalResults', 'setConfig', 'mergeConfig'],
    actions: ['sendChatMessage', 'stopChat', 'resetChat', 'saveOrigin'],
  },
})
