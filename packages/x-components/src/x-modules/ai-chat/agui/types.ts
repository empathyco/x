import type {
  AbstractAgent,
  AgentSubscriber,
  CustomEvent as AgUiCustomEvent,
  HttpAgentFetchFn,
  Interrupt,
  Message,
  RunAgentParameters,
  RunFinishedOutcome,
} from '@ag-ui/client'

/**
 * Status of the last run of the agent.
 *
 * - `idle`: no run has been started yet in the current conversation.
 * - `running`: a run is in progress.
 * - `finished`: the last run ended with `RUN_FINISHED`. See {@link AgUiChatState.outcome}.
 * - `stopped`: the last run was stopped by the user. It is not an error.
 * - `error`: the last run ended with `RUN_ERROR`, with a network failure, or with a stream that
 * was cut before `RUN_FINISHED`.
 *
 * @internal
 */
export type AgUiRunStatus = 'idle' | 'running' | 'finished' | 'stopped' | 'error'

/**
 * Error of a failed run.
 *
 * @internal
 */
export interface AgUiRunError {
  /** Human readable description of the error. */
  message: string
  /**
   * Error code: the one of the `RUN_ERROR` event, the name of the network error, or
   * `incomplete` when the stream ended before `RUN_FINISHED`.
   */
  code?: string
}

/**
 * Snapshot of an AG-UI conversation.
 *
 * @remarks The messages are the ones built by the official AG-UI client (`@ag-ui/client`), so
 * they follow the protocol as it evolves: text messages, tool calls, tool results, activity
 * (A2UI) messages, reasoning messages... Each snapshot is a new object, and a message that
 * changed is a new object too, so the snapshot can be stored as it is in a reactive store.
 *
 * @internal
 */
export interface AgUiChatState {
  /** Id of the conversation (AG-UI thread). */
  threadId: string
  /** Id of the last run, once the agent has sent `RUN_STARTED`. */
  runId?: string
  /** Status of the last run. */
  status: AgUiRunStatus
  /** Error of the last run, when its status is `error`. */
  error?: AgUiRunError
  /**
   * Outcome of the last run, when its status is `finished` and the agent sent one: `success`,
   * `interrupt` (the agent waits for the user) or `cancelled`.
   */
  outcome?: RunFinishedOutcome['type']
  /**
   * Interrupts of the last run, when its outcome is `interrupt`: the agent waits for the user.
   * Answer them with the `resume` parameter of the next `send`. The ones not answered are
   * cancelled.
   */
  interrupts: readonly Interrupt[]
  /** Messages of the conversation, in AG-UI format. */
  messages: readonly Message[]
}

/**
 * Handler of the AG-UI `CUSTOM` events with a given name.
 *
 * @param event - The `CUSTOM` event.
 * @param state - The state of the conversation when the event arrives.
 *
 * @internal
 */
export type AgUiCustomEventHandler = (event: AgUiCustomEvent, state: AgUiChatState) => void

/**
 * Options to create an AG-UI chat.
 *
 * @internal
 */
export interface AgUiChatOptions {
  /**
   * URL of the AG-UI agent endpoint. Ignored when `agent` is provided. An `url`, a `fetch` or an
   * `agent` is required.
   */
  url?: string
  /** Extra headers of the agent request. Ignored when `agent` is provided. */
  headers?: Record<string, string>
  /**
   * Function that performs the HTTP request, with the `fetch` signature. Allows sending the
   * request through the adapter. Defaults to the global `fetch`. Ignored when `agent` is
   * provided.
   */
  fetch?: HttpAgentFetchFn
  /** Id of the conversation. A random one is generated if it is not provided. */
  threadId?: string
  /**
   * Handlers of the `CUSTOM` events, by event name. They allow extending the chat with events
   * that are not part of the protocol (for example, a temporary transport) without touching the
   * core. They are only called while the run is in progress.
   */
  customEventHandlers?: Record<string, AgUiCustomEventHandler>
  /** Extra AG-UI subscribers, to listen to any event or lifecycle hook of the client. */
  subscribers?: AgentSubscriber[]
  /** Called with a new snapshot every time the state of the conversation changes. */
  onStateChange?: (state: AgUiChatState) => void
  /** AG-UI agent to use instead of the default `HttpAgent`. Mainly for testing. */
  agent?: AbstractAgent
}

/**
 * Parameters of a run, besides the user message.
 *
 * @internal
 */
export type AgUiRunParameters = Pick<
  RunAgentParameters,
  'forwardedProps' | 'context' | 'tools' | 'resume'
>

/**
 * AG-UI chat: a conversation with an AG-UI agent.
 *
 * @internal
 */
export interface AgUiChat {
  /** Current state of the conversation. */
  readonly state: AgUiChatState
  /**
   * Adds a user message to the conversation and runs the agent. If a run is in progress, it is
   * stopped first. Pending interrupts not answered in `parameters.resume` are cancelled. The
   * returned promise never rejects: failures end the run with the `error` status. After
   * `destroy`, it does nothing.
   *
   * @param content - The text of the user message.
   * @param parameters - Extra parameters of the run, such as the `forwardedProps`.
   * @returns A promise that resolves when the run ends.
   */
  send: (content: string, parameters?: AgUiRunParameters) => Promise<void>
  /** Stops the run in progress, if any. The run ends with the `stopped` status. */
  stop: () => void
  /**
   * Stops the run in progress, if any, and starts a new conversation. Messages waiting to be
   * sent are discarded.
   */
  reset: () => void
  /**
   * Resets the chat and stops listening to the agent. Afterwards, every method does nothing.
   */
  destroy: () => void
}
