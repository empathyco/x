import type { RequestOptions } from '@empathyco/x-adapter'
import type { AiChatRequest, XComponentsAdapter } from '@empathyco/x-types'
import type { MockAgUiEvent } from './fixtures'
import { getMockScenario, mockFollowups } from './fixtures'

/** Options of the mock AG-UI agent. */
export interface MockAiChatAgentOptions {
  /** Milliseconds between two events of the stream. */
  delayMs?: number
}

/**
 * Gets the text of the last user message of the request: the question of the run.
 *
 * @param request - The request of the AI chat.
 * @returns The question.
 */
function getQuestion(request: AiChatRequest): string {
  const lastUserMessage = [...request.messages].reverse().find(message => message.role === 'user')
  const content = lastUserMessage?.content
  return typeof content === 'string' ? content : ''
}

/**
 * Creates a `text/event-stream` response that sends the events one by one, waiting `delayMs`
 * between them, as the agent does. The stream fails with an `AbortError` when the signal aborts.
 *
 * @param events - The AG-UI events.
 * @param delayMs - Milliseconds between two events.
 * @param signal - The signal of the request.
 * @returns The response.
 */
function createSseResponse(
  events: MockAgUiEvent[],
  delayMs: number,
  signal?: AbortSignal,
): Response {
  const encoder = new TextEncoder()
  let index = 0
  let timeout: ReturnType<typeof setTimeout> | undefined
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      signal?.addEventListener('abort', () => {
        clearTimeout(timeout)
        controller.error(new DOMException('The operation was aborted.', 'AbortError'))
      })
    },
    async pull(controller) {
      if (index >= events.length) {
        controller.close()
        return
      }
      await new Promise(resolve => {
        timeout = setTimeout(resolve, delayMs)
      })
      if (!signal?.aborted) {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(events[index++])}\n\n`))
      }
    },
  })
  return new Response(stream, { status: 200, headers: { 'Content-Type': 'text/event-stream' } })
}

/**
 * Creates the `aiChat` and `aiChatFollowups` endpoints of a mock AG-UI agent, which answers with
 * the deterministic fixtures of `fixtures.ts` without any network request, so the AI chat of the
 * demo works offline.
 *
 * @param options - The options of the mock agent.
 * @returns The endpoints, to replace the ones of the adapter.
 */
export function createMockAiChatAdapter({ delayMs = 40 }: MockAiChatAgentOptions = {}): Required<
  Pick<XComponentsAdapter, 'aiChat' | 'aiChatFollowups'>
> {
  return {
    aiChat: async (request: AiChatRequest, options?: RequestOptions) => {
      const signal = options?.properties?.signal as AbortSignal | undefined
      const scenario = getMockScenario(getQuestion(request))
      const events = scenario.events({
        threadId: request.threadId,
        runId: request.runId,
        question: getQuestion(request),
      })
      return Promise.resolve(createSseResponse(events, delayMs, signal))
    },
    aiChatFollowups: async () => Promise.resolve({ followups: mockFollowups }),
  }
}
