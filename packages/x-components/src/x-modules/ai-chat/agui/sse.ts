import type { HttpAgentFetchFn } from '@ag-ui/client'

const CR = '\r'.charCodeAt(0)
const LF = '\n'.charCodeAt(0)

/**
 * Creates a stream that turns the `\r\n` and `\r` line endings of an SSE stream into `\n`.
 *
 * @remarks SSE allows the three line endings, but the official AG-UI client only splits the
 * frames on `\n\n`. A `\r` byte never appears inside a multi-byte UTF-8 character, so the bytes
 * can be changed without decoding them. A `\r` at the end of a chunk is resolved with the first
 * byte of the next one.
 *
 * @returns The transform stream.
 * @internal
 */
export function createSseLineEndingsNormalizer(): TransformStream<Uint8Array, Uint8Array> {
  let previousWasCr = false
  return new TransformStream({
    transform(chunk, controller) {
      const output = new Uint8Array(chunk.length)
      let length = 0
      for (const byte of chunk) {
        if (byte === LF && previousWasCr) {
          // Second byte of a `\r\n`: its `\n` was already written.
          previousWasCr = false
          continue
        }
        previousWasCr = byte === CR
        output[length++] = previousWasCr ? LF : byte
      }
      if (length > 0) {
        controller.enqueue(output.subarray(0, length))
      }
    },
  })
}

/**
 * Wraps a `fetch` function, so the line endings of its SSE responses are always `\n`.
 *
 * @param fetchFn - The `fetch` function to wrap.
 * @returns The wrapped function.
 * @internal
 */
export function withNormalizedSseLineEndings(fetchFn: HttpAgentFetchFn): HttpAgentFetchFn {
  return async (url, requestInit) => {
    const response = await fetchFn(url, requestInit)
    const isSse = response.headers.get('content-type')?.includes('text/event-stream') ?? false
    if (!isSse || !response.body) {
      return response
    }
    return new Response(response.body.pipeThrough(createSseLineEndingsNormalizer()), {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    })
  }
}
