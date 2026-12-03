import type { AiChatFollowup } from '@empathyco/x-types'
import type { AiChatState } from '../types'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { XPlugin } from '../../../../plugins'
import {
  abortAiChatFollowups,
  requestAiChatFollowups,
  resetFollowupsWarning,
} from '../followups.controller'
import { createAiChatState } from '../utils'

type Endpoint = (
  request: { conversationId: string; extraParams: unknown },
  options: { properties?: { signal?: AbortSignal } },
) => Promise<{ followups: AiChatFollowup[] } | undefined>

const allFollowups: AiChatFollowup[] = Array.from({ length: 6 }, (_, index) => ({
  label: `label-${index + 1}`,
  prompt: `prompt-${index + 1}`,
}))

/** A promise that is resolved or rejected from the outside, to control when the adapter answers. */
function deferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (reason: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

describe('requestAiChatFollowups', () => {
  let owner: object
  let state: AiChatState
  let saved: AiChatFollowup[][]
  let endpoint: ReturnType<typeof vi.fn<Endpoint>>
  let warn: ReturnType<typeof vi.spyOn>

  function setEndpoint(value: Endpoint | undefined) {
    vi.spyOn(XPlugin, 'adapter', 'get').mockReturnValue({ aiChatFollowups: value } as never)
  }

  async function request() {
    return requestAiChatFollowups(owner, {
      getState: () => state,
      setFollowups: followups => saved.push(followups),
    })
  }

  beforeEach(() => {
    owner = {}
    saved = []
    resetFollowupsWarning()
    state = {
      ...createAiChatState(),
      threadId: 'thread-1',
      runId: 'run-1',
      status: 'finished',
      params: { instance: 'instance-1' },
      messages: [{ id: 'user-1', role: 'user', content: 'query-1' }],
    }
    endpoint = vi.fn<Endpoint>(async () => ({ followups: allFollowups }))
    setEndpoint(endpoint)
    warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  })

  afterEach(() => {
    abortAiChatFollowups(owner)
    vi.restoreAllMocks()
  })

  it('sends the thread id and the extra params, with a signal', async () => {
    await request()

    expect(endpoint).toHaveBeenCalledTimes(1)
    const [requestArg, options] = endpoint.mock.calls[0]
    expect(requestArg).toStrictEqual({
      conversationId: 'thread-1',
      extraParams: { instance: 'instance-1' },
    })
    expect(options.properties?.signal).toBeInstanceOf(AbortSignal)
  })

  it('saves at most `maxFollowups`', async () => {
    await request()
    expect(saved).toStrictEqual([allFollowups.slice(0, 4)])

    saved = []
    state.config = { maxFollowups: 2 }
    await request()
    expect(saved).toStrictEqual([allFollowups.slice(0, 2)])
  })

  it.each([0, -1, Number.NaN])('does not request anything when `maxFollowups` is %s', async max => {
    state.config = { maxFollowups: max }

    await request()

    expect(endpoint).not.toHaveBeenCalled()
    expect(saved).toStrictEqual([])
  })

  it('saves no follow-ups when the response has none or is not a list', async () => {
    endpoint.mockResolvedValueOnce(undefined)
    await request()
    endpoint.mockResolvedValueOnce({ followups: undefined } as never)
    await request()

    expect(saved).toStrictEqual([[], []])
  })

  it.each(['idle', 'running', 'stopped', 'error'] as const)(
    'does not request anything when the status is %s',
    async status => {
      state.status = status

      await request()

      expect(endpoint).not.toHaveBeenCalled()
    },
  )

  it.each(['interrupt', 'cancelled'] as const)(
    'does not request anything when the outcome is %s',
    async outcome => {
      state.outcome = outcome

      await request()

      expect(endpoint).not.toHaveBeenCalled()
    },
  )

  it('requests when the outcome is `success`', async () => {
    state.outcome = 'success'

    await request()

    expect(endpoint).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['the number of messages', () => (state.messages = [...state.messages, ...state.messages])],
    ['the run id', () => (state.runId = 'run-2')],
    ['the thread id', () => (state.threadId = 'thread-2')],
    ['the status', () => (state.status = 'running')],
  ])('does not save the response when %s changes before it arrives', async (_name, change) => {
    const response = deferred<{ followups: AiChatFollowup[] }>()
    endpoint.mockReturnValueOnce(response.promise)

    const pending = request()
    change()
    response.resolve({ followups: allFollowups })
    await pending

    expect(saved).toStrictEqual([])
  })

  it('does not save the response of an aborted request, even if the adapter ignores the signal', async () => {
    const response = deferred<{ followups: AiChatFollowup[] }>()
    endpoint.mockReturnValueOnce(response.promise)

    const pending = request()
    abortAiChatFollowups(owner)
    response.resolve({ followups: allFollowups })
    await pending

    expect(saved).toStrictEqual([])
  })

  it('aborts the previous request when a new one starts', async () => {
    const first = deferred<{ followups: AiChatFollowup[] }>()
    endpoint.mockReturnValueOnce(first.promise)

    const firstRequest = request()
    const firstSignal = endpoint.mock.calls[0][1].properties?.signal
    expect(firstSignal?.aborted).toBe(false)
    const secondRequest = request()
    expect(firstSignal?.aborted).toBe(true)

    first.resolve({ followups: allFollowups })
    await Promise.all([firstRequest, secondRequest])

    expect(saved).toStrictEqual([allFollowups.slice(0, 4)])
  })

  it('saves no follow-ups and warns when the adapter rejects', async () => {
    endpoint.mockRejectedValueOnce(new Error('error-1'))

    await request()

    expect(saved).toStrictEqual([[]])
    expect(warn).toHaveBeenCalledTimes(1)
  })

  it('does not throw, and warns only once, when the adapter has no endpoint', async () => {
    setEndpoint(undefined)

    await request()
    await request()

    expect(saved).toStrictEqual([])
    expect(warn).toHaveBeenCalledTimes(1)
  })

  it('does not warn about the missing endpoint when the follow-ups are disabled', async () => {
    setEndpoint(undefined)
    state.config = { maxFollowups: 0 }

    await request()

    expect(warn).not.toHaveBeenCalled()
  })
})
