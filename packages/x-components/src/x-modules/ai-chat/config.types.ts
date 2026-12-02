import type { AgUiCustomEventHandler } from './agui'

/**
 * Configuration options for the {@link AiChatXModule}.
 *
 * @public
 */
export interface AiChatConfig {
  /**
   * Handlers of the AG-UI `CUSTOM` events, by event name. They allow extending the chat with
   * events that are not part of the protocol (for example, an A2UI surface) without touching the
   * store.
   */
  customEventHandlers?: Record<string, AgUiCustomEventHandler>
}
