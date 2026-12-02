import type { PlatformResultSource } from '@empathyco/x-adapter-platform'
import { AI_CHAT_A2UI_CATALOG_ID } from '../catalog'

/** Creates a product like the ones of the `catalog.content` of the search API. */
export function createProduct(id: string, price = 10): PlatformResultSource {
  return {
    __id: id,
    __name: `Product ${id}`,
    __url: `https://example.com/${id}`,
    __images: [`https://example.com/${id}.jpg`],
    __prices: { current: { value: price } },
    tagging: {
      promptClick: `https://tagging.example.com/click?id=${id}`,
      promptAdd2Cart: `https://tagging.example.com/add2cart?id=${id}`,
    },
  }
}

export const SURFACE_ID = 'products'

/** The operation that creates the surface of the fixtures. */
export const createSurfaceOperation = {
  version: 'v0.9',
  createSurface: { surfaceId: SURFACE_ID, catalogId: AI_CHAT_A2UI_CATALOG_ID },
}

/** The operations of a surface with a `Stack` of two `Result` nodes with inline products. */
export const inlineResultsOperations: unknown[] = [
  createSurfaceOperation,
  {
    version: 'v0.9',
    updateComponents: {
      surfaceId: SURFACE_ID,
      components: [
        { id: 'root', component: 'Stack', children: ['result-1', 'result-2'] },
        { id: 'result-1', component: 'Result', product: createProduct('sku-1') },
        { id: 'result-2', component: 'Result', product: createProduct('sku-2', 20) },
      ],
    },
  },
]

/** The operations of a surface whose `Result` nodes are a template over the data model. */
export const templateResultsOperations: unknown[] = [
  createSurfaceOperation,
  {
    version: 'v0.9',
    updateComponents: {
      surfaceId: SURFACE_ID,
      components: [
        { id: 'root', component: 'Stack', children: { componentId: 'item', path: '/products' } },
        { id: 'item', component: 'Result', product: { path: '.' } },
      ],
    },
  },
  {
    version: 'v0.9',
    updateDataModel: {
      surfaceId: SURFACE_ID,
      path: '/products',
      value: [createProduct('sku-1'), createProduct('sku-2', 20)],
    },
  },
]
