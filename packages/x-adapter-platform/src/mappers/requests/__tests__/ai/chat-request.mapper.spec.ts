import type { AiChatRequest } from '@empathyco/x-types'
import { describe, expect, it } from 'vitest'
import { aiChatRequestMapper } from '../../ai'

const request: AiChatRequest = {
  threadId: 'thread-1',
  runId: 'run-1',
  messages: [{ id: 'message-1', role: 'user', content: 'query-1' }],
  extraParams: {
    instance: 'instance-1',
    env: 'staging',
  },
}

describe('aiChatRequestMapper', () => {
  it('should map the request to the whole run input, without the extra params', () => {
    const mappedRequest = aiChatRequestMapper(request, {})

    expect(mappedRequest).toStrictEqual({
      threadId: 'thread-1',
      runId: 'run-1',
      protocolVersion: '1.0',
      tools: [],
      context: [],
      forwardedProps: {},
      state: {},
      messages: request.messages,
    })
    expect(Object.keys(mappedRequest)).toStrictEqual([
      'threadId',
      'runId',
      'protocolVersion',
      'tools',
      'context',
      'forwardedProps',
      'state',
      'messages',
    ])
  })

  it('should forward the forwarded props and the state', () => {
    const forwardedProps = { 'key-a': 'value-a', tagging: { session: 'session-1' } }
    const state = { 'key-b': 'value-b' }

    expect(aiChatRequestMapper({ ...request, forwardedProps, state }, {})).toMatchObject({
      forwardedProps,
      state,
    })
  })

  it('should only replace a missing state', () => {
    expect(aiChatRequestMapper({ ...request, state: 0 }, {})).toHaveProperty('state', 0)
  })
})
