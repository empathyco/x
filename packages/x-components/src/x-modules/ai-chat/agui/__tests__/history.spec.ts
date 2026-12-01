import type { Message } from '@ag-ui/client'
import { describe, expect, it } from 'vitest'
import { cancelUnaddressedInterrupts, removeIncompleteToolCalls } from '../history'

const toolCall = (id: string) => ({
  id,
  type: 'function' as const,
  function: { name: 'search', arguments: '{}' },
})

describe('removeIncompleteToolCalls', () => {
  const messages: Message[] = [
    { id: 'user-1', role: 'user', content: 'Hi' },
    { id: 'old', role: 'assistant', toolCalls: [toolCall('old-tool')] },
    {
      id: 'partial',
      role: 'assistant',
      content: 'Searching',
      toolCalls: [toolCall('t1'), toolCall('t2')],
    },
    { id: 'result-1', role: 'tool', toolCallId: 't1', content: 'ok' },
    { id: 'empty', role: 'assistant', toolCalls: [toolCall('t3')] },
  ]

  it('removes the unanswered tool calls of the repairable messages only', () => {
    expect(removeIncompleteToolCalls(messages, new Set(['partial', 'empty']))).toEqual([
      messages[0],
      messages[1],
      { id: 'partial', role: 'assistant', content: 'Searching', toolCalls: [toolCall('t1')] },
      messages[3],
    ])
  })

  it('removes the tool calls property when none is left', () => {
    const [, , , , empty] = messages
    const withContent: Message = { ...empty, content: 'Let me check' } as Message
    expect(removeIncompleteToolCalls([withContent], new Set(['empty']))).toEqual([
      { id: 'empty', role: 'assistant', content: 'Let me check' },
    ])
  })

  it('returns the same array when nothing changes', () => {
    expect(removeIncompleteToolCalls(messages, new Set(['user-1']))).toBe(messages)
  })
})

describe('cancelUnaddressedInterrupts', () => {
  const interrupts = [
    { id: 'i1', reason: 'confirm' },
    { id: 'i2', reason: 'confirm' },
  ]

  it('cancels the interrupts not addressed by the resume entries', () => {
    expect(
      cancelUnaddressedInterrupts(interrupts, [{ interruptId: 'i1', status: 'resolved' }]),
    ).toEqual([
      { interruptId: 'i1', status: 'resolved' },
      { interruptId: 'i2', status: 'cancelled' },
    ])
  })

  it('returns undefined when there is nothing to resume', () => {
    expect(cancelUnaddressedInterrupts([])).toBeUndefined()
  })
})
