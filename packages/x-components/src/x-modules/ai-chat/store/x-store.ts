import type { AiChatFollowup } from '@empathyco/x-types'
import type { Dictionary } from '@empathyco/x-utils'
import type { XStoreGetters, XStoreThis } from '../../../store/pinia/define-x-store'
import type { QueryOrigin, QueryOriginInit } from '../../../types'
import type { AgUiChatState } from '../agui'
import type { AiChatConfig } from '../config.types'
import type { AiChatMessageInput, AiChatMutations, AiChatRunFootprint, AiChatState } from './types'
import { defineXStore } from '../../../store/pinia/define-x-store'
import { createOrigin } from '../../../utils/origin'
import { disposeAiChatController, getAiChatController } from './chat.controller'
import { abortAiChatFollowups, requestAiChatFollowups } from './followups.controller'
import {
  applyChatState,
  createAiChatState,
  mergeRunFootprint,
  parseChatMessageInput,
} from './utils'

/**
 * The Pinia store of the module, as the actions receive it. The `applyChatState` action is typed
 * from the public mutations, so it cannot drift.
 *
 * @internal
 */
type AiChatStore = XStoreThis<
  AiChatState,
  XStoreGetters<AiChatState>,
  Pick<AiChatMutations, 'applyChatState'>
>

/**
 * Gets the AG-UI chat that backs the Pinia store. It is not part of the state, as it is not
 * serializable: the chat controller keeps it, keyed by the store.
 *
 * @param store - The Pinia store.
 * @returns The AG-UI chat.
 * @internal
 */
function chatOf(store: AiChatStore) {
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
 * The Pinia store of the AI chat module. It mirrors the Vuex {@link aiChatXStoreModule}, sharing the helpers of `utils.ts`.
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
    setQuery(query: string) {
      this.query = query
    },
    setIsDockOpen(isDockOpen: boolean) {
      this.isDockOpen = isDockOpen
    },
    setIsChatOpen(isChatOpen: boolean) {
      this.isChatOpen = isChatOpen
    },
    applyChatState(snapshot: AgUiChatState) {
      this.$patch(state => {
        applyChatState(state, snapshot)
      })
    },
    setFollowups(followups: AiChatFollowup[]) {
      this.followups = followups
    },
    setRunFootprint(footprint: Partial<AiChatRunFootprint>) {
      this.$patch(state => {
        mergeRunFootprint(state, footprint)
      })
    },
    saveOrigin(queryOriginInit: QueryOriginInit) {
      this.origin = createOrigin(queryOriginInit) as QueryOrigin | null
    },
    async sendChatMessage(input: AiChatMessageInput): Promise<void> {
      const { content, parameters } = parseChatMessageInput(input)
      return chatOf(this).send(content, parameters)
    },
    stopChat() {
      chatOf(this).stop()
    },
    resetChat() {
      chatOf(this).reset()
    },
    async fetchAndSaveFollowups(): Promise<void> {
      return requestAiChatFollowups(this, {
        getState: () => this.$state,
        setFollowups: followups => {
          this.setFollowups(followups)
        },
      })
    },
    cancelFollowups() {
      abortAiChatFollowups(this)
      this.setFollowups([])
    },
  },
  bridge: {
    mutations: [
      'setParams',
      'setOrigin',
      'setSearchTotalResults',
      'setQuery',
      'setIsDockOpen',
      'setIsChatOpen',
      'setConfig',
      'setFollowups',
      'mergeConfig',
      // An action in Pinia, but a mutation of the Vuex contract (`AiChatMutations`): keep it here.
      'applyChatState',
      'setRunFootprint',
    ],
    actions: [
      'sendChatMessage',
      'stopChat',
      'resetChat',
      'saveOrigin',
      'fetchAndSaveFollowups',
      'cancelFollowups',
    ],
  },
  dispose: store => {
    disposeAiChatController(store)
    abortAiChatFollowups(store)
  },
})
