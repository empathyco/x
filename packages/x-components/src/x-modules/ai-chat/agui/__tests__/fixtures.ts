import type { BaseEvent } from '@ag-ui/client'
import { EventType } from '@ag-ui/client'

/** Thread id of the fixtures. */
export const THREAD_ID = 'thread-1'

/**
 * Agent stream of a question about products: one search tool call, an A2UI surface, a `CUSTOM`
 * event of the temporary transport, an answer in three chunks and an event unknown to the
 * protocol.
 */
export function getAgentStream(runId: string): Array<BaseEvent | Record<string, unknown>> {
  return [
    { type: EventType.RUN_STARTED, threadId: THREAD_ID, runId },
    { type: EventType.CUSTOM, name: 'route', value: 'products' },
    {
      type: EventType.TOOL_CALL_START,
      toolCallId: 'tool-1',
      toolCallName: 'search_products',
      parentMessageId: 'assistant-1',
    },
    { type: EventType.TOOL_CALL_ARGS, toolCallId: 'tool-1', delta: '{"query":' },
    { type: EventType.TOOL_CALL_ARGS, toolCallId: 'tool-1', delta: '"running shoes"}' },
    { type: EventType.TOOL_CALL_END, toolCallId: 'tool-1' },
    {
      type: EventType.TOOL_CALL_RESULT,
      messageId: 'tool-result-1',
      toolCallId: 'tool-1',
      content: '12 products found',
      role: 'tool',
    },
    {
      type: EventType.ACTIVITY_SNAPSHOT,
      messageId: 'surface-1',
      activityType: 'a2ui-surface',
      content: { surfaceId: 'products', components: [] },
    },
    {
      type: EventType.ACTIVITY_DELTA,
      messageId: 'surface-1',
      activityType: 'a2ui-surface',
      patch: [{ op: 'add', path: '/components/-', value: { id: 'result-1', component: 'Result' } }],
    },
    { type: 'SOME_FUTURE_EVENT', payload: 'ignored' },
    { type: EventType.TEXT_MESSAGE_START, messageId: 'assistant-1', role: 'assistant' },
    { type: EventType.TEXT_MESSAGE_CONTENT, messageId: 'assistant-1', delta: 'These are ' },
    { type: EventType.TEXT_MESSAGE_CONTENT, messageId: 'assistant-1', delta: 'the best ' },
    { type: EventType.TEXT_MESSAGE_CONTENT, messageId: 'assistant-1', delta: 'running shoes.' },
    { type: EventType.TEXT_MESSAGE_END, messageId: 'assistant-1' },
    { type: EventType.CUSTOM, name: 'metadata', value: { products: ['sku-1'] } },
    { type: EventType.RUN_FINISHED, threadId: THREAD_ID, runId },
  ]
}

/**
 * Encodes the events as SSE `data:` frames.
 *
 * @param events - The events to encode.
 * @returns The SSE text.
 */
export function toSse(events: unknown[]): string {
  return events.map(event => `data: ${JSON.stringify(event)}\n\n`).join('')
}

/**
 * Creates an SSE response that sends the given text in chunks of the given size, so frames are
 * split across chunks as they are in the network.
 *
 * @param text - The SSE text.
 * @param options - Options of the stream.
 * @param options.chunkSize - Size of the chunks.
 * @param options.hang - If true, the stream does not end after the text. It only ends when the
 * request is aborted.
 * @param options.signal - Signal of the request.
 * @param options.failWith - If provided, the stream fails with this error after the text.
 * @returns The response.
 */
export function createSseResponse(
  text: string,
  {
    chunkSize = 7,
    hang = false,
    signal,
    failWith,
  }: { chunkSize?: number; hang?: boolean; signal?: AbortSignal; failWith?: Error } = {},
): Response {
  const bytes = new TextEncoder().encode(text)
  let offset = 0
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      signal?.addEventListener('abort', () => {
        controller.error(new DOMException('The operation was aborted.', 'AbortError'))
      })
    },
    // One chunk per read, so an error only arrives after all the text has been read.
    pull(controller) {
      if (offset < bytes.length) {
        controller.enqueue(bytes.slice(offset, offset + chunkSize))
        offset += chunkSize
      } else if (failWith) {
        controller.error(failWith)
      } else if (!hang) {
        controller.close()
      }
    },
  })
  return new Response(stream, {
    status: 200,
    headers: { 'Content-Type': 'text/event-stream' },
  })
}
