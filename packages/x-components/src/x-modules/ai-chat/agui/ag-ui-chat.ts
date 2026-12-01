import type { AgentSubscriber, RunAgentInput } from '@ag-ui/client'
import type {
  AgUiChat,
  AgUiChatOptions,
  AgUiChatState,
  AgUiRunError,
  AgUiRunParameters,
} from './types'
import { getRunOutcome, HttpAgent, randomUUID } from '@ag-ui/client'

/** Error code of a run whose stream ended without `RUN_FINISHED` nor `RUN_ERROR`. */
export const AG_UI_INCOMPLETE_RUN_CODE = 'incomplete'

/**
 * Creates a conversation with an AG-UI agent.
 *
 * @remarks The official AG-UI client (`@ag-ui/client`) does the transport (SSE parsing,
 * validation and verification of the events) and builds the messages of the conversation
 * (`defaultApplyEvents`). This function only adds what X needs on top of it:
 * - The status of the run, including the `stopped` one, which is not an error.
 * - Immutable snapshots of the state, ready to be stored in a reactive store.
 * - Handlers for the `CUSTOM` events by name.
 * - One run at a time: a new message or a reset stops the run in progress first.
 *
 * @param options - Options of the chat.
 * @returns The chat.
 * @internal
 */
export function createAgUiChat(options: AgUiChatOptions): AgUiChat {
  if (!options.agent && !options.url && !options.fetch) {
    throw new Error('createAgUiChat needs an `url`, a `fetch` or an `agent`.')
  }
  const agent =
    options.agent ??
    new HttpAgent({
      url: options.url ?? '',
      headers: options.headers,
      fetch: options.fetch,
      threadId: options.threadId,
    })
  if (options.agent && options.threadId) {
    agent.threadId = options.threadId
  }

  let state: AgUiChatState = {
    threadId: agent.threadId,
    status: 'idle',
    messages: [...agent.messages],
  }
  /** Id of the run in progress. Callbacks of other runs are ignored. */
  let activeRunId: string | undefined
  /** Completion of the run in progress (and of its cleanup). It never rejects. */
  let activeRun: Promise<void> | undefined
  /** Incremented on every reset, to cancel the messages waiting to be sent. */
  let conversation = 0

  const update = (patch: Partial<AgUiChatState>): void => {
    state = { ...state, ...patch }
    try {
      options.onStateChange?.(state)
    } catch (error) {
      console.error('[ai-chat] Error in onStateChange:', error)
    }
  }

  /** Keeps `promise` as the active run until it settles, unless another one replaces it. */
  const track = async (promise: Promise<void>): Promise<void> => {
    const tracked: Promise<void> = promise.then(() => {
      if (activeRun === tracked) {
        activeRun = undefined
      }
    })
    activeRun = tracked
    return tracked
  }

  const isActiveRun = (input?: RunAgentInput): boolean =>
    activeRunId !== undefined && input?.runId === activeRunId

  /**
   * Ends the active run with an error. Runs stopped or reset by the user already left the
   * `running` status, so their abort errors are ignored.
   */
  const endWithError = (error: AgUiRunError): void => {
    if (state.status === 'running') {
      update({ status: 'error', error })
    }
  }

  const subscriber: AgentSubscriber = {
    onMessagesChanged({ messages, input }) {
      // Changes without input come from local updates (`addMessage`, `setMessages`).
      if (input === undefined || isActiveRun(input)) {
        update({ messages: [...messages] })
      }
    },
    onRunStartedEvent({ event, input }) {
      if (isActiveRun(input)) {
        update({ runId: event.runId })
      }
    },
    onRunFinishedEvent({ event, input }) {
      if (isActiveRun(input) && state.status === 'running') {
        update({ status: 'finished', outcome: getRunOutcome(event)?.type })
      }
    },
    onRunErrorEvent({ event, input }) {
      if (isActiveRun(input)) {
        endWithError({ message: event.message, code: event.code })
      }
    },
    onRunFailed({ error, input }) {
      if (isActiveRun(input)) {
        endWithError({ message: error.message, code: error.name })
      }
    },
    onCustomEvent({ event, input }) {
      if (isActiveRun(input) && state.status === 'running') {
        options.customEventHandlers?.[event.name]?.(event, state)
      }
    },
  }
  const subscriptions = [subscriber, ...(options.subscribers ?? [])].map(item =>
    agent.subscribe(item),
  )

  const stop = (): void => {
    if (state.status === 'running') {
      update({ status: 'stopped', error: undefined })
      agent.abortRun()
    }
  }

  const send = async (content: string, parameters: AgUiRunParameters = {}): Promise<void> => {
    const sendConversation = conversation
    // Loop: another `send` may start a run while this one waits.
    for (let pending = activeRun; pending; pending = activeRun) {
      stop()
      await pending
    }
    if (sendConversation !== conversation) {
      // The conversation was reset while this message was waiting.
      return
    }
    const runId = randomUUID()
    activeRunId = runId
    update({ status: 'running', error: undefined, runId: undefined, outcome: undefined })
    agent.addMessage({ id: randomUUID(), role: 'user', content })

    const run = agent.runAgent({ ...parameters, runId }).then(
      () => {
        if (activeRunId === runId) {
          // The stream ended without `RUN_FINISHED` nor `RUN_ERROR`: it was cut.
          endWithError({
            message: 'The agent stream ended before the run finished.',
            code: AG_UI_INCOMPLETE_RUN_CODE,
          })
        }
      },
      (error: unknown) => {
        if (activeRunId === runId) {
          endWithError({ message: error instanceof Error ? error.message : String(error) })
        }
      },
    )
    await track(run)
  }

  const reset = (): void => {
    conversation++
    activeRunId = undefined
    if (state.status === 'running') {
      agent.abortRun()
    }
    const clearConversation = (): void => {
      agent.setMessages([])
      agent.setState({})
      agent.pendingInterrupts = []
    }
    agent.threadId = randomUUID()
    state = { threadId: agent.threadId, status: 'idle', messages: [] }
    clearConversation()
    // The aborted run can still apply buffered events to the agent before it ends.
    if (activeRun) {
      void track(activeRun.then(clearConversation))
    }
    update({})
  }

  const destroy = (): void => {
    reset()
    subscriptions.forEach(subscription => subscription.unsubscribe())
  }

  return {
    get state() {
      return state
    },
    send,
    stop,
    reset,
    destroy,
  }
}
