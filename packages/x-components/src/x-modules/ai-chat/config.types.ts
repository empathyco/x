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
  /**
   * The maximum number of follow-up questions to keep after a run ends. The endpoint does not
   * accept a maximum, so it is applied on the client. Set it to `0` to disable the follow-ups:
   * they are not requested.
   *
   * @defaultValue 4
   */
  maxFollowups?: number
}
