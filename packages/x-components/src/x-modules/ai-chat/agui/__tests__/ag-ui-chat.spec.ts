import type { HttpAgentFetchFn, RunAgentInput } from '@ag-ui/client'
import type { AgUiChatOptions, AgUiChatState } from '../types'
import { EventType, HttpAgent } from '@ag-ui/client'
import { describe, expect, it, vi } from 'vitest'
import { AG_UI_INCOMPLETE_RUN_CODE, createAgUiChat } from '../ag-ui-chat'
import { getActivities, getSteps } from '../selectors'
import { createSseResponse, getAgentStream, THREAD_ID, toSse } from './fixtures'

const AGENT_URL = 'https://agent.empathy.co/ag-ui'

function getInput(requestInit: RequestInit): RunAgentInput {
  return JSON.parse(requestInit.body as string) as RunAgentInput
}

/** Fetch that answers every run with the events built by `getEvents`. */
function mockFetch(
  getEvents: (input: RunAgentInput) => unknown[] = input => getAgentStream(input.runId),
  options: { hang?: boolean } = {},
) {
  return vi.fn<HttpAgentFetchFn>(async (_url, requestInit) =>
    Promise.resolve(
      createSseResponse(toSse(getEvents(getInput(requestInit))), {
        ...options,
        signal: requestInit.signal ?? undefined,
      }),
    ),
  )
}

function createChat(fetch: HttpAgentFetchFn, options: AgUiChatOptions = {}) {
  const states: AgUiChatState[] = []
  const chat = createAgUiChat({
    url: AGENT_URL,
    threadId: THREAD_ID,
    fetch,
    onStateChange: state => states.push(state),
    ...options,
  })
  return { chat, states }
}

describe('createAgUiChat', () => {
  it('starts idle and empty', () => {
    const { chat } = createChat(mockFetch())

    expect(chat.state).toEqual({
      threadId: THREAD_ID,
      status: 'idle',
      messages: [],
      interrupts: [],
    })
  })

  it('sends the conversation to the agent as an AG-UI run', async () => {
    const fetch = mockFetch()
    const { chat } = createChat(fetch, { headers: { 'x-instance': 'empathy' } })

    await chat.send('Running shoes?', { forwardedProps: { lang: 'en' } })

    expect(fetch).toHaveBeenCalledTimes(1)
    const [url, requestInit] = fetch.mock.calls[0]
    expect(url).toBe(AGENT_URL)
    expect(requestInit.method).toBe('POST')
    expect(requestInit.headers).toMatchObject({
      Accept: 'text/event-stream',
      'x-instance': 'empathy',
    })
    expect(getInput(requestInit)).toMatchObject({
      threadId: THREAD_ID,
      forwardedProps: { lang: 'en' },
      messages: [{ role: 'user', content: 'Running shoes?' }],
    })
  })

  it('builds the messages, steps, activities and run status of a recorded stream', async () => {
    const fetch = mockFetch()
    const { chat, states } = createChat(fetch)

    await chat.send('Running shoes?')

    const { state } = chat
    expect(state.status).toBe('finished')
    expect(state.error).toBeUndefined()
    expect(state.runId).toBe(getInput(fetch.mock.calls[0][1]).runId)
    expect(state.messages.map(({ role }) => role)).toEqual([
      'user',
      'assistant',
      'tool',
      'activity',
    ])
    expect(state.messages[1]).toMatchObject({
      id: 'assistant-1',
      role: 'assistant',
      content: 'These are the best running shoes.',
    })
    expect(getSteps(state.messages)).toEqual([
      {
        id: 'tool-1',
        messageId: 'assistant-1',
        name: 'search_products',
        rawArgs: '{"query":"running shoes"}',
        args: { query: 'running shoes' },
        done: true,
        result: '12 products found',
        error: undefined,
      },
    ])
    expect(getActivities(state.messages, 'a2ui-surface')).toEqual([
      expect.objectContaining({
        id: 'surface-1',
        content: {
          surfaceId: 'products',
          components: [{ id: 'result-1', component: 'Result' }],
        },
      }),
    ])
    // Streaming: the answer is notified chunk by chunk, always with new snapshots.
    expect(states.map(({ status }) => status)).toContain('running')
    expect(new Set(states).size).toBe(states.length)
    expect(
      states.map(({ messages }) => messages.find(({ id }) => id === 'assistant-1')?.content),
    ).toEqual(expect.arrayContaining(['These are ', 'These are the best ']))
  })

  it('ignores the events unknown to the protocol', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { chat } = createChat(mockFetch())

    await chat.send('Running shoes?')

    expect(chat.state.status).toBe('finished')
    expect(chat.state.error).toBeUndefined()
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("'SOME_FUTURE_EVENT'"))
    warn.mockRestore()
  })

  it('passes the CUSTOM events to the handler of their name', async () => {
    const route = vi.fn()
    const metadata = vi.fn()
    const { chat } = createChat(mockFetch(), { customEventHandlers: { route, metadata } })

    await chat.send('Running shoes?')

    expect(route).toHaveBeenCalledTimes(1)
    expect(route).toHaveBeenCalledWith(
      expect.objectContaining({ type: EventType.CUSTOM, name: 'route', value: 'products' }),
      expect.objectContaining({ status: 'running' }),
    )
    expect(metadata).toHaveBeenCalledWith(
      expect.objectContaining({ value: { products: ['sku-1'] } }),
      expect.objectContaining({
        messages: expect.arrayContaining([expect.objectContaining({ id: 'assistant-1' })]),
      }),
    )
  })

  it('does not break the run when a CUSTOM event handler throws', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const route = vi.fn(() => {
      throw new Error('handler failed')
    })
    const metadata = vi.fn()
    const { chat } = createChat(mockFetch(), { customEventHandlers: { route, metadata } })

    await chat.send('Running shoes?')

    expect(chat.state.status).toBe('finished')
    expect(metadata).toHaveBeenCalledTimes(1)
    expect(error).toHaveBeenCalledWith(expect.stringContaining('"route"'), expect.any(Error))
    error.mockRestore()
  })

  it('only calls the own handlers for the name of a CUSTOM event', async () => {
    const fetch = mockFetch(({ runId }) => [
      { type: EventType.RUN_STARTED, threadId: THREAD_ID, runId },
      { type: EventType.CUSTOM, name: 'constructor', value: 1 },
      { type: EventType.CUSTOM, name: '__proto__', value: 2 },
      { type: EventType.CUSTOM, name: 'toString', value: 3 },
      { type: EventType.RUN_FINISHED, threadId: THREAD_ID, runId },
    ])
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const route = vi.fn()
    const { chat } = createChat(fetch, { customEventHandlers: { route } })

    await chat.send('Running shoes?')

    expect(chat.state.status).toBe('finished')
    expect(route).not.toHaveBeenCalled()
    expect(error).not.toHaveBeenCalled()
    error.mockRestore()
  })

  it('keeps the history of the conversation between runs', async () => {
    let answer = 0
    const fetch = mockFetch(({ runId }) => [
      { type: EventType.RUN_STARTED, threadId: THREAD_ID, runId },
      { type: EventType.TEXT_MESSAGE_START, messageId: `answer-${++answer}`, role: 'assistant' },
      { type: EventType.TEXT_MESSAGE_CONTENT, messageId: `answer-${answer}`, delta: 'Answer' },
      { type: EventType.TEXT_MESSAGE_END, messageId: `answer-${answer}` },
      { type: EventType.RUN_FINISHED, threadId: THREAD_ID, runId },
    ])
    const { chat } = createChat(fetch)

    await chat.send('First question')
    await chat.send('Second question')

    expect(getInput(fetch.mock.calls[1][1]).messages.map(({ role }) => role)).toEqual([
      'user',
      'assistant',
      'user',
    ])
    expect(chat.state.messages).toHaveLength(4)
    expect(chat.state.status).toBe('finished')
  })

  it('stops the run without error when the user stops it', async () => {
    const fetch = mockFetch(
      ({ runId }) => [
        { type: EventType.RUN_STARTED, threadId: THREAD_ID, runId },
        { type: EventType.TEXT_MESSAGE_START, messageId: 'assistant-1', role: 'assistant' },
        { type: EventType.TEXT_MESSAGE_CONTENT, messageId: 'assistant-1', delta: 'Partial' },
      ],
      { hang: true },
    )
    const { chat } = createChat(fetch)

    const run = chat.send('Running shoes?')
    await vi.waitFor(() => expect(chat.state.messages[1]?.content).toBe('Partial'))
    chat.stop()
    await run

    expect(fetch.mock.calls[0][1].signal?.aborted).toBe(true)
    expect(chat.state.status).toBe('stopped')
    expect(chat.state.error).toBeUndefined()
    expect(chat.state.messages[1]).toMatchObject({ content: 'Partial' })
  })

  it('stops the run without error when it is stopped before the response arrives', async () => {
    const fetch = vi.fn<HttpAgentFetchFn>(
      async (_url, { signal }) =>
        new Promise((_resolve, reject) =>
          signal?.addEventListener('abort', () =>
            reject(new DOMException('The operation was aborted.', 'AbortError')),
          ),
        ),
    )
    const { chat } = createChat(fetch)

    const run = chat.send('Running shoes?')
    await vi.waitFor(() => expect(fetch).toHaveBeenCalled())
    chat.stop()
    await run

    expect(chat.state.status).toBe('stopped')
    expect(chat.state.error).toBeUndefined()
  })

  it('ends the run with an error when the agent sends RUN_ERROR', async () => {
    const { chat } = createChat(
      mockFetch(({ runId }) => [
        { type: EventType.RUN_STARTED, threadId: THREAD_ID, runId },
        { type: EventType.RUN_ERROR, message: 'Agent overloaded', code: 'overloaded' },
      ]),
    )

    await chat.send('Running shoes?')

    expect(chat.state.status).toBe('error')
    expect(chat.state.error).toEqual({ message: 'Agent overloaded', code: 'overloaded' })
  })

  it('ends the run with an error when the network fails', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const fetch = vi.fn<HttpAgentFetchFn>(async () =>
      Promise.reject(new TypeError('Failed to fetch')),
    )
    const { chat } = createChat(fetch)

    await chat.send('Running shoes?')

    expect(chat.state.status).toBe('error')
    expect(chat.state.error).toEqual({ message: 'Failed to fetch', code: 'TypeError' })
    error.mockRestore()
  })

  it('ends the run with an error when the agent answers with an HTTP error', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const fetch = vi.fn<HttpAgentFetchFn>(async () =>
      Promise.resolve(new Response('Internal error', { status: 500 })),
    )
    const { chat } = createChat(fetch)

    await chat.send('Running shoes?')

    expect(chat.state.status).toBe('error')
    expect(chat.state.error?.message).toContain('500')
    error.mockRestore()
  })

  it('ends the run with an error when the stream breaks the protocol', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const { chat } = createChat(
      mockFetch(({ runId }) => [
        { type: EventType.RUN_STARTED, threadId: THREAD_ID, runId },
        { type: EventType.TEXT_MESSAGE_CONTENT, messageId: 'never-started', delta: 'Oops' },
      ]),
    )

    await chat.send('Running shoes?')

    expect(chat.state.status).toBe('error')
    expect(chat.state.error?.message).toContain('TEXT_MESSAGE_CONTENT')
    error.mockRestore()
  })

  it('starts a new conversation on reset', async () => {
    const fetch = mockFetch()
    const { chat } = createChat(fetch)
    await chat.send('Running shoes?')

    chat.reset()

    expect(chat.state).toEqual({
      threadId: expect.any(String),
      status: 'idle',
      messages: [],
      interrupts: [],
    })
    expect(chat.state.threadId).not.toBe(THREAD_ID)

    await chat.send('Hiking boots?')
    expect(getInput(fetch.mock.calls[1][1])).toMatchObject({
      threadId: chat.state.threadId,
      messages: [{ role: 'user', content: 'Hiking boots?' }],
    })
  })

  it('stops the run in progress on reset', async () => {
    const fetch = mockFetch(
      ({ runId }) => [
        { type: EventType.RUN_STARTED, threadId: THREAD_ID, runId },
        { type: EventType.TEXT_MESSAGE_START, messageId: 'assistant-1', role: 'assistant' },
        { type: EventType.TEXT_MESSAGE_CONTENT, messageId: 'assistant-1', delta: 'Partial' },
      ],
      { hang: true },
    )
    const { chat } = createChat(fetch)

    const run = chat.send('Running shoes?')
    await vi.waitFor(() => expect(chat.state.messages).toHaveLength(2))
    chat.reset()
    await run

    expect(fetch.mock.calls[0][1].signal?.aborted).toBe(true)
    expect(chat.state.status).toBe('idle')
    expect(chat.state.messages).toEqual([])
  })

  it('stops the run in progress when a new message is sent', async () => {
    let calls = 0
    const fetch = vi.fn<HttpAgentFetchFn>(async (_url, requestInit) => {
      const { runId } = getInput(requestInit)
      const first = calls++ === 0
      const events = first
        ? [{ type: EventType.RUN_STARTED, threadId: THREAD_ID, runId }]
        : getAgentStream(runId)
      return Promise.resolve(
        createSseResponse(toSse(events), { hang: first, signal: requestInit.signal ?? undefined }),
      )
    })
    const { chat } = createChat(fetch)

    const firstRun = chat.send('First question')
    await vi.waitFor(() => expect(chat.state.runId).toBeDefined())
    await chat.send('Second question')
    await firstRun

    expect(fetch.mock.calls[0][1].signal?.aborted).toBe(true)
    expect(chat.state.status).toBe('finished')
    expect(chat.state.messages.filter(({ role }) => role === 'user')).toHaveLength(2)
  })

  it('needs an url, a fetch or an agent', () => {
    expect(() => createAgUiChat({})).toThrow(/url/)
  })

  it('keeps the outcome of the run', async () => {
    const { chat } = createChat(
      mockFetch(({ runId }) => [
        { type: EventType.RUN_STARTED, threadId: THREAD_ID, runId },
        { type: EventType.RUN_FINISHED, threadId: THREAD_ID, runId, outcome: { type: 'success' } },
      ]),
    )

    await chat.send('Running shoes?')

    expect(chat.state).toMatchObject({ status: 'finished', outcome: 'success' })
  })

  it('ends the run with an error when the stream is cut before RUN_FINISHED', async () => {
    const { chat } = createChat(
      mockFetch(({ runId }) => [
        { type: EventType.RUN_STARTED, threadId: THREAD_ID, runId },
        { type: EventType.TEXT_MESSAGE_START, messageId: 'assistant-1', role: 'assistant' },
        { type: EventType.TEXT_MESSAGE_CONTENT, messageId: 'assistant-1', delta: 'Partial' },
      ]),
    )

    await chat.send('Running shoes?')

    expect(chat.state.status).toBe('error')
    expect(chat.state.error?.code).toBe(AG_UI_INCOMPLETE_RUN_CODE)
    expect(chat.state.messages[1]).toMatchObject({ content: 'Partial' })
  })

  it('ends the run with an error when the network fails in the middle of the stream', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const fetch = vi.fn<HttpAgentFetchFn>(async (_url, requestInit) => {
      const { runId } = getInput(requestInit)
      const events = [
        { type: EventType.RUN_STARTED, threadId: THREAD_ID, runId },
        { type: EventType.TEXT_MESSAGE_START, messageId: 'assistant-1', role: 'assistant' },
        { type: EventType.TEXT_MESSAGE_CONTENT, messageId: 'assistant-1', delta: 'Partial' },
      ]
      return Promise.resolve(
        createSseResponse(toSse(events), { failWith: new TypeError('terminated') }),
      )
    })
    const { chat } = createChat(fetch)

    await chat.send('Running shoes?')

    expect(chat.state.status).toBe('error')
    expect(chat.state.error?.message).toBe('terminated')
    expect(chat.state.messages[1]).toMatchObject({ content: 'Partial' })
    error.mockRestore()
  })

  it('ends the run with an error when the request is aborted by someone else', async () => {
    const fetch = vi.fn<HttpAgentFetchFn>(async () =>
      Promise.reject(new DOMException('The operation was aborted.', 'AbortError')),
    )
    const { chat } = createChat(fetch)

    await chat.send('Running shoes?')

    expect(chat.state.status).toBe('error')
    expect(chat.state.error?.code).toBe('AbortError')
  })

  it('runs only the last message when several are sent while a run is in progress', async () => {
    const fetch = vi.fn<HttpAgentFetchFn>(async (_url, requestInit) => {
      const { runId, messages } = getInput(requestInit)
      const last = messages[messages.length - 1]
      const hang = last.content === 'First question'
      const events = hang
        ? [{ type: EventType.RUN_STARTED, threadId: THREAD_ID, runId }]
        : getAgentStream(runId)
      return Promise.resolve(
        createSseResponse(toSse(events), { hang, signal: requestInit.signal ?? undefined }),
      )
    })
    const { chat } = createChat(fetch)

    const first = chat.send('First question')
    await vi.waitFor(() => expect(chat.state.runId).toBeDefined())
    const second = chat.send('Second question')
    const third = chat.send('Third question')
    await Promise.all([first, second, third])

    const runs = fetch.mock.calls.map(([, requestInit]) => getInput(requestInit))
    // The runs never overlap: each one starts with the history left by the previous one.
    expect(
      runs.map(({ messages }) => messages.filter(({ role }) => role === 'user').length),
    ).toEqual(runs.map((_run, index) => index + 1))
    expect(fetch.mock.calls[0][1].signal?.aborted).toBe(true)
    expect(chat.state.status).toBe('finished')
    expect(chat.state.messages.filter(({ role }) => role === 'user').at(-1)).toMatchObject({
      content: 'Third question',
    })
  })

  it('discards the messages waiting to be sent on reset', async () => {
    const fetch = mockFetch(
      ({ runId }) => [{ type: EventType.RUN_STARTED, threadId: THREAD_ID, runId }],
      { hang: true },
    )
    const { chat } = createChat(fetch)

    const first = chat.send('First question')
    await vi.waitFor(() => expect(chat.state.runId).toBeDefined())
    const waiting = chat.send('Second question')
    chat.reset()
    await Promise.all([first, waiting])

    expect(fetch).toHaveBeenCalledTimes(1)
    expect(chat.state).toMatchObject({ status: 'idle', messages: [] })
  })

  it('does not notify a stopped state on reset', async () => {
    const { chat, states } = createChat(
      mockFetch(({ runId }) => [{ type: EventType.RUN_STARTED, threadId: THREAD_ID, runId }], {
        hang: true,
      }),
    )
    const run = chat.send('Running shoes?')
    await vi.waitFor(() => expect(chat.state.runId).toBeDefined())

    chat.reset()
    await run

    expect(states.map(({ status }) => status)).not.toContain('stopped')
    expect(chat.state.status).toBe('idle')
  })

  it('does nothing when stopping without a run in progress', () => {
    const { chat, states } = createChat(mockFetch())

    chat.stop()

    expect(chat.state.status).toBe('idle')
    expect(states).toHaveLength(0)
  })

  it('keeps working when onStateChange throws', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const chat = createAgUiChat({
      url: AGENT_URL,
      fetch: mockFetch(),
      onStateChange: () => {
        throw new Error('Store error')
      },
    })

    await chat.send('Running shoes?')

    expect(chat.state.status).toBe('finished')
    expect(error).toHaveBeenCalled()
    error.mockRestore()
  })

  it('notifies the extra subscribers', async () => {
    const onRunStartedEvent = vi.fn()
    const { chat } = createChat(mockFetch(), { subscribers: [{ onRunStartedEvent }] })

    await chat.send('Running shoes?')

    expect(onRunStartedEvent).toHaveBeenCalledTimes(1)
  })

  it('stops the run and listening to the agent on destroy', async () => {
    const fetch = mockFetch(
      ({ runId }) => [{ type: EventType.RUN_STARTED, threadId: THREAD_ID, runId }],
      { hang: true },
    )
    const agent = new HttpAgent({ url: AGENT_URL, fetch })
    const { chat } = createChat(fetch, { agent, subscribers: [{}] })
    expect(agent.subscribers).toHaveLength(2)
    const run = chat.send('Running shoes?')
    await vi.waitFor(() => expect(chat.state.runId).toBeDefined())

    chat.destroy()
    await run

    expect(fetch.mock.calls[0][1].signal?.aborted).toBe(true)
    expect(chat.state.status).toBe('idle')
    expect(agent.subscribers).toHaveLength(0)
  })

  it('uses the given agent and thread id', async () => {
    const fetch = mockFetch()
    const agent = new HttpAgent({ url: AGENT_URL, fetch })
    const { chat } = createChat(fetch, { agent, threadId: 'given-thread' })

    await chat.send('Running shoes?')

    expect(chat.state.threadId).toBe('given-thread')
    expect(getInput(fetch.mock.calls[0][1]).threadId).toBe('given-thread')
  })

  describe('interrupts', () => {
    const interruptStream = (runId: string, expiresAt?: string) => [
      { type: EventType.RUN_STARTED, threadId: THREAD_ID, runId },
      {
        type: EventType.RUN_FINISHED,
        threadId: THREAD_ID,
        runId,
        outcome: { type: 'interrupt', interrupts: [{ id: 'i1', reason: 'confirm', expiresAt }] },
      },
    ]
    const finishedStream = (runId: string) => [
      { type: EventType.RUN_STARTED, threadId: THREAD_ID, runId },
      { type: EventType.RUN_FINISHED, threadId: THREAD_ID, runId },
    ]

    it('exposes the interrupts of the run', async () => {
      const { chat } = createChat(mockFetch(({ runId }) => interruptStream(runId)))

      await chat.send('Buy it')

      expect(chat.state).toMatchObject({
        status: 'finished',
        outcome: 'interrupt',
        interrupts: [{ id: 'i1', reason: 'confirm' }],
      })
    })

    it('cancels the pending interrupts when a new message is sent', async () => {
      let calls = 0
      const fetch = mockFetch(({ runId }) =>
        calls++ === 0 ? interruptStream(runId) : finishedStream(runId),
      )
      const { chat } = createChat(fetch)
      await chat.send('Buy it')

      await chat.send('Actually, show me other options')

      expect(fetch).toHaveBeenCalledTimes(2)
      expect(getInput(fetch.mock.calls[1][1]).resume).toEqual([
        { interruptId: 'i1', status: 'cancelled' },
      ])
      expect(chat.state).toMatchObject({ status: 'finished', interrupts: [] })
    })

    it('sends the answers of the interrupts given in resume', async () => {
      let calls = 0
      const fetch = mockFetch(({ runId }) =>
        calls++ === 0 ? interruptStream(runId) : finishedStream(runId),
      )
      const { chat } = createChat(fetch)
      await chat.send('Buy it')

      await chat.send('Yes', {
        resume: [{ interruptId: 'i1', status: 'resolved', payload: { confirmed: true } }],
      })

      expect(getInput(fetch.mock.calls[1][1]).resume).toEqual([
        { interruptId: 'i1', status: 'resolved', payload: { confirmed: true } },
      ])
      expect(chat.state.status).toBe('finished')
    })

    it('removes the user message of a run the client refuses to send', async () => {
      let calls = 0
      const fetch = mockFetch(({ runId }) =>
        calls++ === 0 ? interruptStream(runId, '2000-01-01T00:00:00Z') : finishedStream(runId),
      )
      const { chat } = createChat(fetch)
      await chat.send('Buy it')
      const messages = chat.state.messages

      // An expired interrupt can only be cancelled: answering it is refused before the request.
      await chat.send('Yes', { resume: [{ interruptId: 'i1', status: 'resolved' }] })

      expect(fetch).toHaveBeenCalledTimes(1)
      expect(chat.state.status).toBe('error')
      expect(chat.state.error?.message).toContain('expired')
      expect(chat.state.messages).toEqual(messages)
    })
  })

  describe('history repair', () => {
    const toolCallStream = (runId: string) => [
      { type: EventType.RUN_STARTED, threadId: THREAD_ID, runId },
      { type: EventType.TEXT_MESSAGE_START, messageId: 'assistant-1', role: 'assistant' },
      { type: EventType.TEXT_MESSAGE_CONTENT, messageId: 'assistant-1', delta: 'Searching' },
      { type: EventType.TEXT_MESSAGE_END, messageId: 'assistant-1' },
      {
        type: EventType.TOOL_CALL_START,
        toolCallId: 'tool-1',
        toolCallName: 'search_products',
        parentMessageId: 'assistant-1',
      },
      { type: EventType.TOOL_CALL_ARGS, toolCallId: 'tool-1', delta: '{"q":' },
    ]

    function getSecondRunAssistant(fetch: ReturnType<typeof mockFetch>) {
      return getInput(fetch.mock.calls[1][1]).messages.find(({ id }) => id === 'assistant-1')
    }

    it('removes the tool calls without result of a stopped run before the next one', async () => {
      let calls = 0
      const fetch = vi.fn<HttpAgentFetchFn>(async (_url, requestInit) => {
        const { runId } = getInput(requestInit)
        const first = calls++ === 0
        const events = first ? toolCallStream(runId) : getAgentStream(runId)
        return Promise.resolve(
          createSseResponse(toSse(events), {
            hang: first,
            signal: requestInit.signal ?? undefined,
          }),
        )
      })
      const { chat } = createChat(fetch)
      const run = chat.send('Running shoes?')
      await vi.waitFor(() => expect(getSteps(chat.state.messages)).toHaveLength(1))
      chat.stop()
      await run

      await chat.send('Hiking boots?')

      expect(getSecondRunAssistant(fetch)).toEqual({
        id: 'assistant-1',
        role: 'assistant',
        content: 'Searching',
      })
      expect(chat.state.status).toBe('finished')
    })

    it('removes the tool calls without result of a failed run before the next one', async () => {
      let calls = 0
      const fetch = mockFetch(({ runId }) =>
        calls++ === 0
          ? [...toolCallStream(runId), { type: EventType.RUN_ERROR, message: 'Tool crashed' }]
          : getAgentStream(runId),
      )
      const { chat } = createChat(fetch)
      await chat.send('Running shoes?')
      expect(chat.state.status).toBe('error')

      await chat.send('Hiking boots?')

      expect(getSecondRunAssistant(fetch)).not.toHaveProperty('toolCalls')
    })

    it('keeps the tool calls of finished runs', async () => {
      const fetch = mockFetch()
      const { chat } = createChat(fetch)
      await chat.send('Running shoes?')

      await chat.send('Hiking boots?')

      expect(getSecondRunAssistant(fetch)).toMatchObject({
        toolCalls: [expect.objectContaining({ id: 'tool-1' })],
      })
    })
  })

  it('does nothing once destroyed', async () => {
    const fetch = mockFetch()
    const { chat, states } = createChat(fetch)
    chat.destroy()
    const notified = states.length

    await chat.send('Running shoes?')
    chat.stop()
    chat.reset()

    expect(fetch).not.toHaveBeenCalled()
    expect(states).toHaveLength(notified)
  })
})
