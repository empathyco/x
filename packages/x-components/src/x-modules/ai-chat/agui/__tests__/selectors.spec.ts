import type { Message } from '@ag-ui/client'
import { describe, expect, it } from 'vitest'
import { getActivities, getSteps } from '../selectors'

const messages: Message[] = [
  { id: 'user-1', role: 'user', content: 'Running shoes?' },
  {
    id: 'assistant-1',
    role: 'assistant',
    toolCalls: [
      {
        id: 'tool-1',
        type: 'function',
        function: { name: 'search', arguments: '{"query":"shoes"}' },
      },
      { id: 'tool-2', type: 'function', function: { name: 'compare', arguments: '{"ids":["a' } },
      { id: 'tool-3', type: 'function', function: { name: 'list', arguments: '["a"]' } },
    ],
  },
  { id: 'result-1', role: 'tool', toolCallId: 'tool-1', content: 'found' },
  { id: 'result-3', role: 'tool', toolCallId: 'tool-3', content: '', error: 'Timeout' },
  { id: 'surface-1', role: 'activity', activityType: 'a2ui-surface', content: { a: 1 } },
  { id: 'plan-1', role: 'activity', activityType: 'plan', content: { b: 2 } },
]

describe('getSteps', () => {
  it('returns the tool calls with their arguments, status and result', () => {
    expect(getSteps(messages)).toEqual([
      {
        id: 'tool-1',
        messageId: 'assistant-1',
        name: 'search',
        rawArgs: '{"query":"shoes"}',
        args: { query: 'shoes' },
        done: true,
        result: 'found',
        error: undefined,
      },
      {
        id: 'tool-2',
        messageId: 'assistant-1',
        name: 'compare',
        rawArgs: '{"ids":["a',
        args: undefined,
        done: false,
        result: undefined,
        error: undefined,
      },
      {
        id: 'tool-3',
        messageId: 'assistant-1',
        name: 'list',
        rawArgs: '["a"]',
        args: undefined,
        done: true,
        result: '',
        error: 'Timeout',
      },
    ])
  })

  it('returns no steps when there are no tool calls', () => {
    expect(getSteps([{ id: 'assistant-1', role: 'assistant', content: 'Hi' }])).toEqual([])
  })
})

describe('getActivities', () => {
  it('returns the activity messages, optionally filtered by type', () => {
    expect(getActivities(messages).map(({ id }) => id)).toEqual(['surface-1', 'plan-1'])
    expect(getActivities(messages, 'plan').map(({ id }) => id)).toEqual(['plan-1'])
  })
})
