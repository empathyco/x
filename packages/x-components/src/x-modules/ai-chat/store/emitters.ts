import type { AiChatState } from './types'
import { createStoreEmitters } from '../../../store'
import { aiChatXStoreModule } from './module'

/**
 * {@link StoreEmitters} for the ai chat module.
 *
 * @internal
 */
export const aiChatEmitters = createStoreEmitters(aiChatXStoreModule, {
  AiChatMessagesChanged: (state: AiChatState) => state.messages,
  AiChatRunStatusChanged: (state: AiChatState) => state.status,
  AiChatInterruptsChanged: (state: AiChatState) => state.interrupts,
  AiChatThreadChanged: (state: AiChatState) => state.threadId,
  AiChatDockOpenChanged: (state: AiChatState) => state.isDockOpen,
  AiChatOpenChanged: (state: AiChatState) => state.isChatOpen,
})
