import { afterEach, describe, expect, it, vi } from 'vitest'
import { processA2uiOperations } from '../processor'
import { resolveChildren, resolveDynamicValue } from '../resolve'
import {
  createProduct,
  createSurfaceOperation,
  inlineResultsOperations,
  SURFACE_ID,
  templateResultsOperations,
} from './fixtures'

const updateComponents = (...components: unknown[]) => ({
  version: 'v0.9',
  updateComponents: { surfaceId: SURFACE_ID, components },
})
const updateDataModel = (value: unknown, path?: string) => ({
  version: 'v0.9',
  updateDataModel: { surfaceId: SURFACE_ID, value, ...(path !== undefined && { path }) },
})

describe('processA2uiOperations', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('creates a surface with its catalog, components and data model', () => {
    const surfaces = processA2uiOperations(templateResultsOperations)

    const surface = surfaces.get(SURFACE_ID)!
    expect(surface.catalogId).toBe('empathy/ai-mode/v1')
    expect(Object.keys(surface.components)).toEqual(['root', 'item'])
    expect(surface.dataModel).toEqual({
      products: [createProduct('sku-1'), createProduct('sku-2', 20)],
    })
  })

  it('adds the components and replaces the ones with the same id', () => {
    const surfaces = processA2uiOperations([
      ...inlineResultsOperations,
      updateComponents({ id: 'result-1', component: 'Result', product: createProduct('sku-3') }),
    ])

    const { components } = surfaces.get(SURFACE_ID)!
    expect(Object.keys(components)).toEqual(['root', 'result-1', 'result-2'])
    expect(components['result-1'].product).toEqual(createProduct('sku-3'))
  })

  it('does not share the objects of the operations', () => {
    const operations = structuredClone(inlineResultsOperations)

    const surfaces = processA2uiOperations(operations)
    const { components } = surfaces.get(SURFACE_ID)!

    expect(components['result-1']).not.toBe(
      (operations[1] as { updateComponents: { components: unknown[] } }).updateComponents
        .components[1],
    )
  })

  it('updates the data model: root, path and remove', () => {
    const surface = (...extra: unknown[]) =>
      processA2uiOperations([createSurfaceOperation, ...extra]).get(SURFACE_ID)!

    expect(surface(updateDataModel({ a: 1 })).dataModel).toEqual({ a: 1 })
    expect(surface(updateDataModel({ a: 1 }), updateDataModel(2, '/b')).dataModel).toEqual({
      a: 1,
      b: 2,
    })
    expect(
      surface(updateDataModel({ a: 1, b: 2 }), updateDataModel(undefined, '/a')).dataModel,
    ).toEqual({ b: 2 })
    expect(surface(updateDataModel({ a: 1 }), updateDataModel(undefined)).dataModel).toEqual({})
  })

  it('deletes surfaces, and the operations after that are ignored', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)

    const surfaces = processA2uiOperations([
      ...inlineResultsOperations,
      { version: 'v0.9', deleteSurface: { surfaceId: SURFACE_ID } },
      updateComponents({ id: 'root', component: 'Stack' }),
    ])

    expect(surfaces.size).toBe(0)
  })

  it('keeps several surfaces apart', () => {
    const surfaces = processA2uiOperations([
      createSurfaceOperation,
      { version: 'v0.9', createSurface: { surfaceId: 'other', catalogId: 'other/catalog' } },
      { version: 'v0.9', updateDataModel: { surfaceId: 'other', value: { a: 1 } } },
    ])

    expect([...surfaces.keys()]).toEqual([SURFACE_ID, 'other'])
    expect(surfaces.get(SURFACE_ID)!.dataModel).toEqual({})
    expect(surfaces.get('other')!.dataModel).toEqual({ a: 1 })
  })

  it('ignores the invalid operations, and warns about them', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)

    const surfaces = processA2uiOperations([
      null,
      'text',
      { version: 'v0.8', createSurface: { surfaceId: 'old', catalogId: 'c' } },
      { version: 'v0.9', createSurface: { surfaceId: 'no-catalog' } },
      { version: 'v0.9', somethingElse: {} },
      createSurfaceOperation,
      createSurfaceOperation,
      updateComponents({ component: 'Result' }, { id: 'root', component: 'Stack' }),
      { version: 'v0.9', updateComponents: { surfaceId: 'unknown', components: [] } },
    ])

    expect([...surfaces.keys()]).toEqual([SURFACE_ID])
    expect(Object.keys(surfaces.get(SURFACE_ID)!.components)).toEqual(['root'])
    expect(warn).toHaveBeenCalledTimes(8)
  })

  it('does not warn in production', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    vi.stubEnv('NODE_ENV', 'production')

    processA2uiOperations([null])

    expect(warn).not.toHaveBeenCalled()
    vi.unstubAllEnvs()
  })
})

describe('resolving values', () => {
  const dataModel = { name: 'root', products: [{ name: 'first' }, { name: 'second' }] }

  it('resolves the data bindings, absolute or relative to the scope', () => {
    expect(resolveDynamicValue({ path: '/name' }, dataModel, '')).toBe('root')
    expect(resolveDynamicValue({ path: 'name' }, dataModel, '/products/1')).toBe('second')
    expect(resolveDynamicValue({ path: '.' }, dataModel, '/products/0')).toEqual({ name: 'first' })
    expect(resolveDynamicValue({ path: '/missing' }, dataModel, '')).toBeUndefined()
  })

  it('keeps the literals, and resolves the bindings inside them', () => {
    expect(resolveDynamicValue('text', dataModel, '')).toBe('text')
    expect(resolveDynamicValue(3, dataModel, '')).toBe(3)
    expect(resolveDynamicValue(null, dataModel, '')).toBeNull()
    expect(
      resolveDynamicValue(
        { title: { path: '/name' }, tags: ['a', { path: '/name' }] },
        dataModel,
        '',
      ),
    ).toEqual({ title: 'root', tags: ['a', 'root'] })
  })

  it('does not support function calls', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)

    expect(resolveDynamicValue({ call: 'formatString', args: {} }, dataModel, '')).toBeUndefined()
  })

  it('resolves static children and the items of a template', () => {
    expect(resolveChildren(['a', 'b'], dataModel, '/scope')).toEqual([
      { id: 'a', scope: '/scope' },
      { id: 'b', scope: '/scope' },
    ])
    expect(resolveChildren({ componentId: 'item', path: '/products' }, dataModel, '')).toEqual([
      { id: 'item', scope: '/products/0' },
      { id: 'item', scope: '/products/1' },
    ])
    expect(resolveChildren({ componentId: 'item', path: 'products' }, dataModel, '')).toHaveLength(
      2,
    )
  })

  it('has no children when the template does not point to a list, or there are no children', () => {
    expect(resolveChildren({ componentId: 'item', path: '/name' }, dataModel, '')).toEqual([])
    expect(resolveChildren({ componentId: 'item' }, dataModel, '')).toEqual([])
    expect(resolveChildren(undefined, dataModel, '')).toEqual([])
    expect(resolveChildren(['a', 1, null], dataModel, '')).toEqual([{ id: 'a', scope: '' }])
  })

  it('limits the children of a template', () => {
    const list = { items: Array.from({ length: 500 }, (_, index) => index) }

    expect(resolveChildren({ componentId: 'item', path: '/items' }, list, '')).toHaveLength(100)
  })
})
