import type { RunAgentInput } from '@ag-ui/client'
import type { AiChatRequest } from '@empathyco/x-types'
import type { Dictionary } from '@empathyco/x-utils'
import type { AgUiChat, AgUiChatState, AgUiCustomEventHandler } from '../agui'
import { XPlugin } from '../../../plugins'
import { createAgUiChat } from '../agui'

/**
 * Options to create an AI chat controller.
 *
 * @internal
 */
export interface AiChatControllerOptions {
  /** Gets the extra params of the request, to build the agent URL. */
  getParams: () => Dictionary<unknown>
  /** Gets the id of the conversation, so the agent starts with the one of the store. */
  getThreadId?: () => string
  /** Gets the custom AG-UI event handlers of the config. */
  getCustomEventHandlers?: () => Record<string, AgUiCustomEventHandler> | undefined
  /** Called with a new snapshot every time the state of the conversation changes. */
  onStateChange: (state: AgUiChatState) => void
}

/**
 * The AG-UI chats, by the object that owns them (the store).
 *
 * @internal
 */
const chatsByOwner = new WeakMap<object, AgUiChat>()

/**
 * Gets (creating if needed) the AG-UI chat of the given owner, sending the requests through the
 * {@link XPlugin.adapter.aiChat | aiChat adapter}.
 *
 * @remarks The adapter is only accessed when a request is made, so this module can be imported
 * before the plugin is installed.
 *
 * @param owner - The object that owns the chat (the store). It must be stable across calls.
 * @param options - The options of the chat.
 * @returns The AG-UI chat of the owner.
 * @internal
 */
export function getAiChatController(owner: object, options: AiChatControllerOptions): AgUiChat {
  let chat = chatsByOwner.get(owner)
  if (!chat) {
    chat = createAgUiChat({
      threadId: options.getThreadId?.(),
      fetch: async (_url, init) => {
        // `fetch` is the extension point of the official `HttpAgent` to change the transport. The
        // agent has already validated the run input (`enforceOutgoingInput`) and serialized it in
        // the body, so it is parsed back to send it through the adapter, which builds the URL and
        // the body of the request. Overriding `HttpAgent.run` instead would skip that validation.
        // The `extraParams` are the ones of the store at request time.
        const runInput = JSON.parse(String(init.body)) as RunAgentInput
        const request: AiChatRequest = { ...runInput, extraParams: options.getParams() }
        // With a `signal`, the adapter does not cancel the request by id: the agent aborts it on
        // stop, new message or new conversation.
        return XPlugin.adapter.aiChat!(request, { properties: { signal: init.signal } })
      },
      // A getter, so the handlers of the config are read when each event arrives.
      get customEventHandlers() {
        return options.getCustomEventHandlers?.()
      },
      onStateChange: options.onStateChange,
    })
    chatsByOwner.set(owner, chat)
  }
  return chat
}

/**
 * Disposes the AG-UI chat of the given owner, if any.
 *
 * @param owner - The owner of the chat to dispose.
 * @internal
 */
export function disposeAiChatController(owner: object): void {
  const chat = chatsByOwner.get(owner)
  if (chat) {
    chat.destroy()
    chatsByOwner.delete(owner)
  }
}
