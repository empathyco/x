import { describe, expect, it } from 'vitest'
import { createSseLineEndingsNormalizer, withNormalizedSseLineEndings } from '../sse'

async function normalize(chunks: string[]): Promise<string> {
  const encoder = new TextEncoder()
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      chunks.forEach(chunk => controller.enqueue(encoder.encode(chunk)))
      controller.close()
    },
  }).pipeThrough(createSseLineEndingsNormalizer())
  return new Response(stream).text()
}

describe('createSseLineEndingsNormalizer', () => {
  it('turns CRLF and CR into LF, also when a CRLF is split across chunks', async () => {
    await expect(normalize(['data: a\r', '\n\r\ndata: b\r\rdata: ñ\n\n'])).resolves.toBe(
      'data: a\n\ndata: b\n\ndata: ñ\n\n',
    )
  })
})

describe('withNormalizedSseLineEndings', () => {
  it('only changes SSE responses', async () => {
    const json = new Response('{"a":"\\r\\n"}', { headers: { 'content-type': 'application/json' } })
    const fetch = withNormalizedSseLineEndings(async () => Promise.resolve(json))

    await expect(fetch('/', {})).resolves.toBe(json)
  })

  it('keeps the status and headers of SSE responses', async () => {
    const sse = new Response('data: 1\r\n\r\n', {
      status: 200,
      headers: { 'content-type': 'text/event-stream' },
    })
    const response = await withNormalizedSseLineEndings(async () => Promise.resolve(sse))('/', {})

    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toBe('text/event-stream')
    await expect(response.text()).resolves.toBe('data: 1\n\n')
  })
})
