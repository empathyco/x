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
 * Lets the store watchers, bus events and adapter mocks (resolved in a timeout) settle.
 *
 * @param times - Number of rounds to run.
 *
 * @internal
 */
async function settlePipeline(times = 10): Promise<void> {
  for (let i = 0; i < times; i++) {
    await new Promise(resolve => setTimeout(resolve, 5))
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
 * @param options.defaultFilters - The search `defaultFilters` config.
 * @returns The search adapter mock, the bus and a function to register the facets module.
 *
 * @internal
 */
async function render({
  resultsWithFilters = true,
  defaultFilters,
}: { resultsWithFilters?: boolean; defaultFilters?: Record<string, string> } = {}) {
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
        plugins: [
          installNewXPlugin({
            adapter,
            initialXModules: [searchXModule],
            ...(defaultFilters && { xModules: { search: { config: { defaultFilters } } } }),
          }),
        ],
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

  describe('with default filters', () => {
    const defaultFilters = { gender: 'gender:women' }

    it('sends the default filter of a facet without filters in the URL in the first search', async () => {
      const { search, registerFacetsModule } = await render({ defaultFilters })
      await settlePipeline()
      registerFacetsModule()
      await settlePipeline()

      expect(getRequestsFilterIds(search)).toStrictEqual([['brand:lego', 'gender:women']])
    })

    it('does not send the default filter when the URL has a filter of its facet', async () => {
      window.history.replaceState({}, '', '/?query=lego&filter=gender:men')
      const { search } = await render({ defaultFilters })
      await settlePipeline()

      expect(getRequestsFilterIds(search)).toStrictEqual([['gender:men']])
    })

    it('sends the default filter when a query preview without filters is accepted', async () => {
      window.history.replaceState({}, '', '/')
      const { search, emit } = await render({ defaultFilters })
      await settlePipeline()

      await emit('UserAcceptedAQueryPreview', { query: 'lego', extraParams: {} })
      await settlePipeline()

      expect(getRequestsFilterIds(search)).toStrictEqual([['gender:women']])
    })

    it('does not search again when the facets module selects the default filter', async () => {
      const { search, emit, registerFacetsModule } = await render({ defaultFilters })
      await settlePipeline()
      registerFacetsModule()
      await settlePipeline()

      await emit('UserClickedAFilter', createSimpleFilter('gender', 'women'))
      await settlePipeline()

      expect(getRequestsFilterIds(search)).toStrictEqual([['brand:lego', 'gender:women']])
    })

    it('sends the default filter again when the filters of its facet are cleared', async () => {
      window.history.replaceState({}, '', '/?query=lego&filter=gender:men')
      const { search, emit, registerFacetsModule } = await render({ defaultFilters })
      await settlePipeline()
      registerFacetsModule()
      await settlePipeline()

      // Deselects the URL filter of the facet.
      await emit('UserClickedAFilter', createSimpleFilter('gender', 'men', true))
      await settlePipeline()

      expect(getRequestsFilterIds(search)).toStrictEqual([['gender:men'], ['gender:women']])
    })

    it('does not send the default filter again in the search of a no results situation', async () => {
      const { search } = await render({ defaultFilters, resultsWithFilters: false })
      await settlePipeline()

      expect(getRequestsFilterIds(search)).toStrictEqual([['brand:lego', 'gender:women'], []])
    })
  })
})
