import type { Message } from '@ag-ui/client'
import type { RequestOptions } from '@empathyco/x-adapter'
import type { AiChatRequest } from '@empathyco/x-types'

const encoder = new TextEncoder()

/**
 * Encodes a value as one Server-Sent Events message, the format the real `aiChat` endpoint
 * streams its AG-UI events in, and `@ag-ui/client` parses.
 *
 * @param data - The AG-UI event to encode.
 * @returns The SSE message, ready to be enqueued in the response stream.
 * @internal
 */
function sseEvent(data: unknown): Uint8Array {
  return encoder.encode(`data: ${JSON.stringify(data)}\n\n`)
}

/**
 * Gets the text of the last message the user sent, to build an answer around it.
 *
 * @param messages - The messages of the request.
 * @returns The text of the last user message, or a fallback when there is none.
 * @internal
 */
function getLastUserQuestion(messages: readonly Message[]): string {
  const lastUserMessage = [...messages].reverse().find(message => message.role === 'user')
  const content = lastUserMessage?.content
  return typeof content === 'string' && content.length > 0 ? content : 'your question'
}

/**
 * Builds the canned Markdown answer of the mocked agent, for the given question.
 *
 * @param question - The question the user sent.
 * @returns The Markdown of the answer.
 * @internal
 */
function buildAnswer(question: string): string {
  return (
    `You asked: **${question}**\n\n` +
    'This is a mocked answer, streamed from the `x-components` demo so the `AiChat` ' +
    'component can be tried without a real agent. It supports *Markdown*, for example ' +
    'a [link to the repo](https://github.com/empathyco/x), or a list:\n\n' +
    '- Auto-scroll follows the stream.\n- The answer is announced as it grows.\n' +
    '- Every part of the chat can be customized.\n\n' +
    'Send another message, or click **Stop** while this one is still streaming.'
  )
}

/**
 * Splits a text into small chunks, to simulate the agent streaming its answer one piece at a
 * time instead of sending it all at once.
 *
 * @param text - The text to split.
 * @param size - The length of every chunk, except possibly the last one.
 * @returns The chunks of the text, in order.
 * @internal
 */
function splitIntoChunks(text: string, size: number): string[] {
  const chunks: string[] = []
  for (let index = 0; index < text.length; index += size) {
    chunks.push(text.slice(index, index + size))
  }
  return chunks
}

/**
 * Resolves after `ms` milliseconds, or rejects as soon as `signal` aborts.
 *
 * @param ms - The milliseconds to wait.
 * @param signal - The signal that cancels the wait, when the run is stopped.
 * @returns A promise of the wait.
 * @internal
 */
async function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'))
      return
    }
    const timeout = setTimeout(resolve, ms)
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timeout)
        reject(new DOMException('Aborted', 'AbortError'))
      },
      { once: true },
    )
  })
}

/**
 * Mocked `aiChat` adapter for the `x-components` demo. It has the same contract as the real one
 * (`EndpointAdapter<AiChatRequest, Response>`, see {@link https://github.com/empathyco/x/blob/main/packages/x-adapter-platform/src/endpoint-adapters/ai/chat.endpoint-adapter.ts | aiChatEndpointAdapter}),
 * so `AiChatXModule` drives it exactly as it would a real agent: it streams a canned Markdown
 * answer, in AG-UI protocol events over `text/event-stream`, and aborts when the run is stopped.
 *
 * @param request - The AG-UI run input, with the module's `extraParams`.
 * @param options - The request options; `properties.signal` aborts the run on stop.
 * @returns The streamed `Response`.
 * @public
 */
export async function mockAiChatAdapter(
  request: AiChatRequest,
  options?: RequestOptions,
): Promise<Response> {
  const { threadId, runId, messages } = request
  const signal = options?.properties?.signal ?? undefined
  const messageId = `mock-${runId}`
  const chunks = splitIntoChunks(buildAnswer(getLastUserQuestion(messages)), 5)

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        controller.enqueue(sseEvent({ type: 'RUN_STARTED', threadId, runId }))
        await wait(300, signal)
        controller.enqueue(sseEvent({ type: 'TEXT_MESSAGE_START', messageId, role: 'assistant' }))
        for (const chunk of chunks) {
          await wait(30, signal)
          controller.enqueue(sseEvent({ type: 'TEXT_MESSAGE_CONTENT', messageId, delta: chunk }))
        }
        controller.enqueue(sseEvent({ type: 'TEXT_MESSAGE_END', messageId }))
        controller.enqueue(sseEvent({ type: 'RUN_FINISHED', threadId, runId }))
      } catch (error) {
        if (!(error instanceof DOMException && error.name === 'AbortError')) {
          controller.enqueue(
            sseEvent({
              type: 'RUN_ERROR',
              message: error instanceof Error ? error.message : String(error),
            }),
          )
        }
      } finally {
        controller.close()
      }
    },
  })

  return new Response(stream, {
    status: 200,
    headers: { 'Content-Type': 'text/event-stream' },
  })
}
