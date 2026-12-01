import { describe, expect, it } from 'vitest'
import { aiChatFollowupsRequestMapper } from '../../ai'

describe('aiChatFollowupsRequestMapper', () => {
  it('should only send the conversation id', () => {
    expect(
      aiChatFollowupsRequestMapper(
        { conversationId: 'thread-1', extraParams: { instance: 'instance-1', env: 'staging' } },
        {},
      ),
    ).toStrictEqual({ conversationId: 'thread-1' })
  })
})
