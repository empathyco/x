import type { SearchRequest, XComponentsAdapter } from '@empathyco/x-types'
import type { Mock } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import {
  createSimpleFilter,
  getEmptySearchResponseStub,
  getSearchResponseStub,
  snippetConfigStub,
} from '../../../__stubs__'
import { XComponentsAdapterDummy } from '../../../__tests__/adapter.dummy'

// Mock the window.performance.getEntriesByType function used to get the location.
window.performance.getEntriesByType = vi.fn().mockReturnValue([])

enableAutoUnmount(afterEach)

/**
 * Flushes Vue ticks and pending promises so the store watchers -> bus events -> fetch pipeline
 * settles.
 *
 * @param times - Number of tick/promise flush rounds to run.
 *
 * @internal
 */
async function settlePipeline(times = 8): Promise<void> {
  for (let i = 0; i < times; i++) {
    await nextTick()
    await flushPromises()
  }
}

/**
 * Returns the ids of the filters of each search request.
 *
 * @param search - The search adapter mock.
 * @returns The filter ids of each request.
 *
 * @internal
 */
function getRequestsFilterIds(search: Mock): string[][] {
  return search.mock.calls.map(([request]) =>
    Object.values((request as SearchRequest).filters ?? {})
      .flat()
      .map(filter => String(filter.id)),
  )
}

/**
 * Renders the `UrlHandler` component with the X plugin installed with only the search module, as
 * the apps that load the facets module later (lazily). The modules are imported again for each
 * test, as the facets entities keep the store of the first one.
 *
 * @param options - The rendering options.
 * @param options.resultsWithFilters - Whether the searches with filters have results.
 * @returns The search adapter mock, the bus and a function to register the facets module.
 *
 * @internal
 */
async function render({ resultsWithFilters = true }: { resultsWithFilters?: boolean } = {}) {
  vi.resetModules()
  const { installNewXPlugin } = await import('../../../__tests__/utils')
  const { XPlugin } = await import('../../../plugins')
  const { facetsXModule } = await import('../../facets/x-module')
  const { searchXModule } = await import('../x-module')
  const { default: UrlHandler } = await import('../../url/components/url-handler.vue')

  const search = vi.fn(
    async (request: SearchRequest) =>
      new Promise(resolve => {
        setTimeout(() => {
          const hasFilters = Object.values(request.filters ?? {}).flat().length > 0
          resolve(
            hasFilters && !resultsWithFilters
              ? getEmptySearchResponseStub()
              : getSearchResponseStub(),
          )
        })
      }),
  )
  const adapter = { ...XComponentsAdapterDummy, search } as unknown as XComponentsAdapter

  mount(
    { components: { UrlHandler }, template: '<UrlHandler />' },
    {
      global: {
        plugins: [installNewXPlugin({ adapter, initialXModules: [searchXModule] })],
        provide: { snippetConfig: snippetConfigStub },
      },
    },
  )

  return {
    search,
    emit: XPlugin.bus.emit.bind(XPlugin.bus),
    registerFacetsModule: () => XPlugin.registerXModule(facetsXModule),
  }
}

describe('testing the filters of the URL in the search module', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/?query=lego&filter=brand:lego')
  })

  it('sends the URL filters in the first search, before the facets module is registered', async () => {
    const { search } = await render()
    await settlePipeline()

    expect(getRequestsFilterIds(search)).toStrictEqual([['brand:lego']])
  })

  it('does not search again when the facets module selects the same URL filters', async () => {
    const { search, registerFacetsModule } = await render()
    await settlePipeline()

    registerFacetsModule()
    await settlePipeline()

    expect(getRequestsFilterIds(search)).toStrictEqual([['brand:lego']])
  })

  it('searches again when the user selects another filter', async () => {
    const { search, emit, registerFacetsModule } = await render()
    await settlePipeline()
    registerFacetsModule()
    await settlePipeline()

    await emit('UserClickedAFilter', createSimpleFilter('color', 'red'))
    await settlePipeline()

    expect(getRequestsFilterIds(search)).toStrictEqual([
      ['brand:lego'],
      ['brand:lego', 'color:red'],
    ])
  })

  it('does not send again the URL filters without results when the facets module selects them', async () => {
    const { search, registerFacetsModule } = await render({ resultsWithFilters: false })
    await settlePipeline()

    registerFacetsModule()
    await settlePipeline()

    // The search without results drops the filters and searches without them, only once.
    expect(getRequestsFilterIds(search)).toStrictEqual([['brand:lego'], []])
  })

  it('searches again when the user selects another filter after a search without results', async () => {
    const { search, emit, registerFacetsModule } = await render({ resultsWithFilters: false })
    await settlePipeline()
    registerFacetsModule()
    await settlePipeline()

    await emit('UserClickedAFilter', createSimpleFilter('color', 'red'))
    await settlePipeline()

    expect(getRequestsFilterIds(search)).toStrictEqual([
      ['brand:lego'],
      [],
      ['brand:lego', 'color:red'],
      [],
    ])
  })
})
