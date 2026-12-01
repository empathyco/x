import type { Result, TaggingRequest } from '@empathyco/x-types'
import type { MockInstance } from 'vitest'
import type { PlatformResultSource } from '../../../source.types'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const sourceWithoutTagging: PlatformResultSource = {
  __id: 'sku-1',
  __externalId: 'external-1',
  __name: 'name-1',
  __url: 'https://example.com/products/sku-1',
  __images: ['https://example.com/images/sku-1.jpg'],
  __prices: { current: { value: 5 }, previous: { value: 10 } },
}
const standardTagging = {
  add2cart: 'https://example.com/track/standard-add2cart?q=query-1',
  checkout: 'https://example.com/track/checkout?q=query-1',
  click: 'https://example.com/track/standard-click?q=query-1',
  displayClick: 'https://example.com/track/display-click?q=query-1',
}
const promptTagging = {
  promptClick: 'https://example.com/track/click?q=query-1',
  promptAdd2Cart: 'https://example.com/track/add2cart?q=query-1',
}
const mappedPromptTagging = {
  promptClick: {
    url: 'https://example.com/track/click',
    params: { q: 'query-1', follow: false },
  },
  promptAdd2Cart: {
    url: 'https://example.com/track/add2cart',
    params: { q: 'query-1', follow: false },
  },
}

/** Imports fresh schemas, so the overrides of a test do not leak into the others. */
async function importSchemas() {
  vi.resetModules()
  const { aiChatResultSchema } = await import('../chat-result.schema')
  const { resultSchema } = await import('../../result.schema')
  return { aiChatResultSchema, resultSchema }
}

describe('aiChatResultSchema', () => {
  let warn: MockInstance<typeof console.warn>
  let schemas: Awaited<ReturnType<typeof importSchemas>>

  beforeEach(async () => {
    warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    schemas = await importSchemas()
  })

  afterEach(() => {
    warn.mockRestore()
  })

  it.each([
    { description: 'with', tagging: { ...standardTagging, ...promptTagging } },
    { description: 'without', tagging: promptTagging },
  ])('only keeps the prompt tagging of a source $description the standard one', ({ tagging }) => {
    const result = schemas.aiChatResultSchema.parse({ ...sourceWithoutTagging, tagging })

    expect(result.tagging).toStrictEqual(mappedPromptTagging)
    expect(warn).not.toHaveBeenCalled()
  })

  it('does not add the tagging if the source does not have it', () => {
    const result = schemas.aiChatResultSchema.parse(sourceWithoutTagging)

    expect(result).not.toHaveProperty('tagging')
    expect(warn).not.toHaveBeenCalled()
  })

  it('maps a missing prompt tagging URL as the result schema does', () => {
    const result = schemas.aiChatResultSchema.parse({
      ...sourceWithoutTagging,
      tagging: { promptClick: promptTagging.promptClick },
    })

    expect(result.tagging).toStrictEqual({
      promptClick: mappedPromptTagging.promptClick,
      promptAdd2Cart: { url: undefined, params: { follow: false } },
    })
    expect(warn).toHaveBeenCalledTimes(1)
  })

  it('maps the rest of the properties as the result schema, without modifying it', () => {
    const source = { ...sourceWithoutTagging, tagging: { ...standardTagging, ...promptTagging } }

    const { tagging, ...result } = schemas.aiChatResultSchema.parse(source)

    expect(result).toStrictEqual(schemas.resultSchema.parse(sourceWithoutTagging))
    expect(Object.keys(schemas.resultSchema.parse(source).tagging!)).toStrictEqual(
      Object.keys(standardTagging),
    )
  })

  it('applies the overrides of the result schema added after the import', () => {
    schemas.resultSchema.$override({
      transform: (_source, target) => ({ name: `${target.name}!` }),
    })

    expect(schemas.aiChatResultSchema.parse(sourceWithoutTagging).name).toBe('name-1!')
  })

  it('passes the context to the overrides of the result schema', () => {
    schemas.resultSchema.$override({
      transform: (_source, _target, context) => ({
        name: context.requestParameters?.query as string,
      }),
    })

    const result = schemas.aiChatResultSchema.parse(sourceWithoutTagging, {
      requestParameters: { query: 'query-1' },
    })

    expect(result.name).toBe('query-1')
  })

  it('discards the tagging added by an override of the result schema', () => {
    const click: TaggingRequest = { url: 'https://example.com/track/override', params: {} }
    schemas.resultSchema.$override({
      transform: () => ({ tagging: { click } }) as Partial<Result>,
    })

    expect(schemas.aiChatResultSchema.parse(sourceWithoutTagging)).not.toHaveProperty('tagging')
    expect(
      schemas.aiChatResultSchema.parse({ ...sourceWithoutTagging, tagging: promptTagging }).tagging,
    ).toStrictEqual(mappedPromptTagging)
  })
})
