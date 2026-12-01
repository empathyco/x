import type { AgentSubscriber, Message, RunAgentInput } from '@ag-ui/client'
import type {
  AgUiChat,
  AgUiChatOptions,
  AgUiChatState,
  AgUiRunError,
  AgUiRunParameters,
} from './types'
import { HttpAgent, randomUUID } from '@ag-ui/client'

/**
 * Error code of the `RUN_ERROR` event that the AG-UI client emits when the request is aborted.
 */
const ABORT_ERROR_CODE = 'abort'

/**
 * Creates a conversation with an AG-UI agent.
 *
 * @remarks The official AG-UI client (`@ag-ui/client`) does the transport (SSE parsing,
 * validation and verification of the events) and builds the messages of the conversation
 * (`defaultApplyEvents`). This function only adds what X needs on top of it:
 * - The status of the run, including the `stopped` one, which is not an error.
 * - Immutable snapshots of the state, ready to be stored in a reactive store.
 * - Handlers for the `CUSTOM` events by name.
 *
 * @param options - Options of the chat.
 * @returns The chat.
 * @internal
 */
export function createAgUiChat(options: AgUiChatOptions = {}): AgUiChat {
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
  /** Completion of the run in progress. It never rejects. */
  let activeRun: Promise<void> | undefined
  /** Whether the user stopped the run in progress. */
  let stopRequested = false

  const update = (patch: Partial<AgUiChatState>): void => {
    state = { ...state, ...patch }
    options.onStateChange?.(state)
  }

  const isActiveRun = (input?: RunAgentInput): boolean =>
    activeRunId !== undefined && input?.runId === activeRunId

  const endWithError = (error: AgUiRunError): void => {
    if (state.status !== 'running') {
      return
    }
    if (stopRequested || error.code === ABORT_ERROR_CODE) {
      update({ status: 'stopped', error: undefined })
    } else {
      update({ status: 'error', error })
    }
  }

  const subscriber: AgentSubscriber = {
    onMessagesChanged({ messages, input }) {
      // Changes without input come from local updates (`addMessage`, `setMessages`).
      if (input === undefined || isActiveRun(input)) {
        update({ messages: [...messages] as Message[] })
      }
    },
    onRunStartedEvent({ event, input }) {
      if (isActiveRun(input)) {
        update({ runId: event.runId })
      }
    },
    onRunFinishedEvent({ input }) {
      if (isActiveRun(input) && state.status === 'running') {
        update({ status: 'finished' })
      }
    },
    onRunErrorEvent({ event, input }) {
      if (isActiveRun(input)) {
        endWithError({ message: event.message, code: event.code })
      }
    },
    onRunFailed({ error, input }) {
      if (isActiveRun(input)) {
        endWithError({
          message: error.message,
          code: error.name === 'AbortError' ? ABORT_ERROR_CODE : undefined,
        })
      }
    },
    onCustomEvent({ event, input }) {
      if (isActiveRun(input)) {
        options.customEventHandlers?.[event.name]?.(event, state)
      }
    },
  }
  agent.subscribe(subscriber)
  options.subscribers?.forEach(extraSubscriber => agent.subscribe(extraSubscriber))

  const stop = (): void => {
    if (state.status !== 'running') {
      return
    }
    stopRequested = true
    agent.abortRun()
    update({ status: 'stopped', error: undefined })
  }

  const send = async (content: string, parameters: AgUiRunParameters = {}): Promise<void> => {
    if (activeRun) {
      stop()
      await activeRun
    }
    const runId = randomUUID()
    activeRunId = runId
    stopRequested = false
    update({ status: 'running', error: undefined, runId: undefined })
    agent.addMessage({ id: randomUUID(), role: 'user', content })

    const run = agent.runAgent({ ...parameters, runId }).then(
      () => {
        // The stream ended without `RUN_FINISHED` nor `RUN_ERROR`.
        if (activeRunId === runId && state.status === 'running') {
          update({ status: 'finished' })
        }
      },
      (error: unknown) => {
        if (activeRunId === runId) {
          endWithError({ message: error instanceof Error ? error.message : String(error) })
        }
      },
    )
    activeRun = run
    await run
    if (activeRun === run) {
      activeRun = undefined
    }
  }

  const reset = (): void => {
    stop()
    activeRunId = undefined
    const clearMessages = (): void => agent.setMessages([])
    clearMessages()
    // The aborted run can still apply buffered events to the agent before it ends.
    if (activeRun) {
      activeRun = activeRun.then(clearMessages)
    }
    agent.threadId = randomUUID()
    state = { threadId: agent.threadId, status: 'idle', messages: [] }
    options.onStateChange?.(state)
  }

  return {
    get state() {
      return state
    },
    send,
    stop,
    reset,
  }
}
