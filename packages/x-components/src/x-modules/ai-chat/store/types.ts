import type { Interrupt, Message, RunFinishedOutcome } from '@ag-ui/client'
import type { AiChatFollowup } from '@empathyco/x-types'
import type { Dictionary } from '@empathyco/x-utils'
import type { ConfigMutations, XActionContext, XStoreModule } from '../../../store'
import type { QueryOrigin, QueryOriginInit } from '../../../types'
import type {
  AgUiChatState,
  AgUiRun,
  AgUiRunError,
  AgUiRunParameters,
  AgUiRunStatus,
} from '../agui'
import type { AiChatConfig } from '../config.types'

/**
 * The input of a sent chat message: the content of the message, or the content with the extra
 * parameters of the run.
 *
 * @public
 */
export type AiChatMessageInput = string | { content: string; parameters?: AgUiRunParameters }

/**
 * The footprint of a run of the agent: the route it took, how long it lasted and the tokens it
 * used. Every field is optional, as each one is only known when the agent sends it (or, for the
 * duration, when the run finishes).
 *
 * @public
 */
export interface AiChatRunFootprint {
  /** The route the agent took to answer (for example `fast` or `agent`). */
  route?: string
  /** How long the run lasted, in milliseconds. */
  durationMs?: number
  /** The tokens the run used. */
  tokens?: number
}

/**
 * The state of the {@link AiChatXModule}. It holds the module configuration and request data,
 * and a snapshot of the AG-UI conversation managed by the store actions.
 *
 * @public
 */
export interface AiChatState {
  /** The config of the `AI chat` module. */
  config: AiChatConfig
  /** The extra params of the module, used to build the agent URL. */
  params: Dictionary<unknown>
  /** The origin of the request, for the tagging. */
  origin: QueryOrigin | null
  /** The query of the current search, shown by the dock and the modal. */
  query: string
  /** The total results of the current search, to pivot the agent on. */
  searchTotalResults: number
  /** Whether the dock (`AiChatDock`) is open. It is only shown while the chat is closed. */
  isDockOpen: boolean
  /** Whether the fullscreen chat (`AiChatModal`) is open. */
  isChatOpen: boolean
  /** Id of the conversation (AG-UI thread). */
  threadId: string
  /** Id of the last run, once the agent has sent `RUN_STARTED`. */
  runId: string | undefined
  /** Status of the last run. */
  status: AgUiRunStatus
  /** Error of the last run, when its status is `error`. */
  error: AgUiRunError | undefined
  /**
   * Outcome of the last run, when its status is `finished` and the agent sent one: `success`,
   * `interrupt` or `cancelled`.
   */
  outcome: RunFinishedOutcome['type'] | undefined
  /** Interrupts of the last run, when its outcome is `interrupt`. */
  interrupts: readonly Interrupt[]
  /** Messages of the conversation, in AG-UI format. */
  messages: readonly Message[]
  /**
   * The follow-up questions the user can pick to continue the conversation. They are only kept
   * while the last run is `finished`: they are emptied when a run starts, stops, fails, or the
   * conversation changes.
   */
  followups: AiChatFollowup[]
  /**
   * The footprints of the runs of the conversation, by run id (the id of the user message that
   * started the run, see {@link AgUiRun}). The duration of a finished run is measured by the
   * store when the agent does not send it, and the rest of the fields are set with the
   * `setRunFootprint` mutation.
   */
  footprints: Record<string, AiChatRunFootprint>
  /** When the run in progress started, as a timestamp in milliseconds, to measure its duration. */
  runStartedAt: number | undefined
}

/**
 * The getters of the {@link AiChatXModule}.
 *
 * @public
 */
export interface AiChatGetters {}

/**
 * The mutations of the {@link AiChatXModule}.
 *
 * @public
 */
export interface AiChatMutations extends ConfigMutations<AiChatState> {
  /**
   * Sets the extra params of the module.
   * @param params - The new extra params.
   */
  setParams: (params: Dictionary<unknown>) => void
  /**
   * Sets the origin of the request.
   * @param origin - The new origin, or `null`.
   */
  setOrigin: (origin: QueryOrigin | null) => void
  /**
   * Sets the total results of the current search.
   * @param totalResults - The new total results.
   */
  setSearchTotalResults: (totalResults: number) => void
  /**
   * Sets the query of the current search.
   * @param query - The new query.
   */
  setQuery: (query: string) => void
  /**
   * Sets whether the dock is open.
   * @param isDockOpen - The new value.
   */
  setIsDockOpen: (isDockOpen: boolean) => void
  /**
   * Sets whether the fullscreen chat is open.
   * @param isChatOpen - The new value.
   */
  setIsChatOpen: (isChatOpen: boolean) => void
  /**
   * Applies a snapshot of the AG-UI conversation to the state.
   * @param snapshot - The snapshot to apply.
   */
  applyChatState: (snapshot: AgUiChatState) => void
  /**
   * Sets the follow-up questions.
   * @param followups - The new follow-ups.
   */
  setFollowups: (followups: AiChatFollowup[]) => void
  /**
   * Merges the given fields into the footprint of the last run of the conversation (the one in
   * progress, or the last one that ended). For example, a `CUSTOM` event handler can set the route
   * and the tokens the agent sends. It does nothing when the conversation has no user message yet.
   * @param footprint - The fields of the footprint to set.
   */
  setRunFootprint: (footprint: Partial<AiChatRunFootprint>) => void
}

/**
 * The actions of the {@link AiChatXModule}.
 *
 * @public
 */
export interface AiChatActions {
  /**
   * Adds a user message to the conversation and runs the agent.
   * @param input - The content of the message, or the content with the extra parameters of the run.
   * @returns A promise that resolves when the run ends.
   */
  sendChatMessage: (input: AiChatMessageInput) => Promise<void>
  /**
   * Stops the run in progress, if any. The run ends with the `stopped` status.
   */
  stopChat: () => void
  /**
   * Stops the run in progress, if any, and starts a new conversation.
   */
  resetChat: () => void
  /**
   * Sets the origin of the request from the event metadata.
   * @param queryOriginInit - The metadata to create the {@link QueryOrigin} with.
   */
  saveOrigin: (queryOriginInit: QueryOriginInit) => void
  /**
   * Requests the follow-up questions of the conversation and saves them, when the last run has
   * finished. It does nothing in any other case, and a request still in flight is discarded.
   * @returns A promise that resolves when the request ends.
   */
  fetchAndSaveFollowups: () => Promise<void>
  /**
   * Cancels the follow-ups request in flight, if any, and empties the follow-ups.
   */
  cancelFollowups: () => void
}

/**
 * {@link XStoreModule} of the {@link AiChatXModule}.
 *
 * @public
 */
export type AiChatXStoreModule = XStoreModule<
  AiChatState,
  AiChatGetters,
  AiChatMutations,
  AiChatActions
>

/**
 * The {@link XActionContext} of the {@link AiChatXModule} actions.
 *
 * @public
 */
export type AiChatActionContext = XActionContext<
  AiChatState,
  AiChatGetters,
  AiChatMutations,
  AiChatActions
>
