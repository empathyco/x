import { A2uiMessageSchema, ChildListSchema, DataBindingSchema } from '@a2ui/web_core/v0_9'
import { describe, expect, it } from 'vitest'
import { inlineResultsOperations, templateResultsOperations } from './fixtures'

/**
 * Contract tests: the fixtures of the renderer are valid A2UI v0.9 messages, according to the
 * schemas of the official `@a2ui/web_core` (a development dependency, so it costs 0 bytes).
 */
describe('a2UI v0.9 contract', () => {
  it.each([
    ['inline results', inlineResultsOperations],
    ['template results', templateResultsOperations],
  ])('the operations of the %s fixture are valid messages', (_name, operations) => {
    operations.forEach(operation => {
      const result = A2uiMessageSchema.safeParse(operation)
      expect(result.success, JSON.stringify(result.error?.issues)).toBe(true)
    })
  })

  it('accepts the other messages that the renderer handles', () => {
    ;[
      { version: 'v0.9', deleteSurface: { surfaceId: 's1' } },
      { version: 'v0.9', updateDataModel: { surfaceId: 's1', path: '/products', value: [] } },
      { version: 'v0.9', updateDataModel: { surfaceId: 's1' } },
    ].forEach(operation => {
      expect(A2uiMessageSchema.safeParse(operation).success).toBe(true)
    })
  })

  it('rejects the messages that the renderer ignores', () => {
    ;[
      { version: 'v0.8', createSurface: { surfaceId: 's1', catalogId: 'c' } },
      { version: 'v0.9', createSurface: { surfaceId: 's1' } },
      { version: 'v0.9', somethingElse: {} },
    ].forEach(operation => {
      expect(A2uiMessageSchema.safeParse(operation).success).toBe(false)
    })
  })

  it('has the same data bindings and child templates as the protocol', () => {
    expect(DataBindingSchema.safeParse({ path: '/products/0' }).success).toBe(true)
    expect(DataBindingSchema.safeParse({ path: '.' }).success).toBe(true)
    expect(ChildListSchema.safeParse(['a', 'b']).success).toBe(true)
    expect(ChildListSchema.safeParse({ componentId: 'item', path: '/products' }).success).toBe(true)
    expect(ChildListSchema.safeParse({ componentId: 'item' }).success).toBe(false)
  })
})
