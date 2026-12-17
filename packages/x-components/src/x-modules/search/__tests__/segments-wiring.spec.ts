import type { NextQueriesRequest, SearchRequest, XComponentsAdapter } from '@empathyco/x-types'
import type { Mock } from 'vitest'
import type { Segment } from '../types'
import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { getNextQueriesStub, getSearchResponseStub, snippetConfigStub } from '../../../__stubs__'
import { XComponentsAdapterDummy } from '../../../__tests__/adapter.dummy'
import { getMockedAdapterFunction, installNewXPlugin } from '../../../__tests__/utils'
import { XPlugin } from '../../../plugins'
import { extraParamsXModule } from '../../extra-params/x-module'
import { nextQueriesXModule } from '../../next-queries/x-module'
import UrlHandler from '../../url/components/url-handler.vue'
import { urlXModule } from '../../url/x-module'
import { searchXModule } from '../x-module'

// Mock the window.performance.getEntriesByType function used to get the location. The location is
// tested in an E2E test as navigation between different pages is needed.
window.performance.getEntriesByType = vi.fn().mockReturnValue([])

const segments: Segment[] = [
  { id: 'all', label: 'All' },
  { id: 'books', label: 'Books', params: { section: 'books' } },
  { id: 'ebooks', label: 'eBooks', params: { section: 'ebooks' } },
  { id: 'paper', label: 'Paper', filters: ['format:hardcover', 'format:paperback'] },
]

/**
 * Flushes Vue ticks and pending promises (including the adapter mocks' timers) so the whole
 * store watchers -> bus events -> fetch pipeline settles.
 *
 * @param times - Number of tick/promise flush rounds to run.
 *
 * @internal
 */
async function settlePipeline(times = 6): Promise<void> {
  for (let i = 0; i < times; i++) {
    await nextTick()
    await flushPromises()
  }
}

/**
 * Retrieves the request of the last call of an adapter method mock.
 *
 * @typeParam Request - The type of the request to retrieve.
 * @param adapterMethod - The mocked adapter method.
 * @returns The request of the last call.
 *
 * @internal
 */
function lastAdapterRequest<Request>(adapterMethod: Mock): Request {
  const calls = adapterMethod.mock.calls
  return calls[calls.length - 1][0] as Request
}

/**
 * Renders the {@link UrlHandler} with the X plugin installed with the search, extra params and
 * next queries modules, and an adapter whose `search` and `nextQueries` methods are mocked.
 *
 * @returns The mocked adapter.
 *
 * @internal
 */
function render() {
  const adapter: XComponentsAdapter = {
    ...XComponentsAdapterDummy,
    search: getMockedAdapterFunction(getSearchResponseStub()),
    nextQueries: getMockedAdapterFunction({ nextQueries: getNextQueriesStub() }),
  }

  mount(
    { components: { UrlHandler }, template: '<UrlHandler />' },
    {
      global: {
        plugins: [
          installNewXPlugin({
            adapter,
            initialXModules: [searchXModule, extraParamsXModule, nextQueriesXModule, urlXModule],
          }),
        ],
        provide: { snippetConfig: snippetConfigStub },
      },
    },
  )

  return { adapter }
}

/**
 * Provides the segments, accepts a query and selects the given segment.
 *
 * @param segmentId - The id of the segment to select.
 *
 * @internal
 */
async function searchWithSegment(segmentId: string): Promise<void> {
  await XPlugin.bus.emit('SegmentsProvided', { items: segments })
  await XPlugin.bus.emit('UserAcceptedAQuery', 'potter')
  await settlePipeline()
  await XPlugin.bus.emit('UserSelectedASegment', segmentId)
  await settlePipeline()
}

describe('testing the segments wiring', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/')
  })

  it('does not apply any segment until one is selected', async () => {
    const { adapter } = render()

    await XPlugin.bus.emit('SegmentsProvided', { items: segments })
    await XPlugin.bus.emit('UserAcceptedAQuery', 'potter')
    await settlePipeline()

    expect(adapter.search).toHaveBeenCalledTimes(1)
    const searchRequest = lastAdapterRequest<SearchRequest>(adapter.search as Mock)
    expect(searchRequest.extraParams).not.toHaveProperty('section')
    expect(searchRequest.filters).toEqual({})
  })

  it('searches once with the segment params when a segment is selected', async () => {
    const { adapter } = render()

    await searchWithSegment('books')

    expect(adapter.search).toHaveBeenCalledTimes(2)
    const searchRequest = lastAdapterRequest<SearchRequest>(adapter.search as Mock)
    expect(searchRequest.query).toBe('potter')
    expect(searchRequest.extraParams?.section).toBe('books')
  })

  it('sends the segment params to the requests of the other modules', async () => {
    const { adapter } = render()

    await searchWithSegment('books')

    const nextQueriesRequest = lastAdapterRequest<NextQueriesRequest>(adapter.nextQueries as Mock)
    expect(nextQueriesRequest.extraParams?.section).toBe('books')
  })

  it('searches once with the new params when another segment is selected', async () => {
    const { adapter } = render()

    await searchWithSegment('books')
    await XPlugin.bus.emit('UserSelectedASegment', 'ebooks')
    await settlePipeline()

    expect(adapter.search).toHaveBeenCalledTimes(3)
    expect(lastAdapterRequest<SearchRequest>(adapter.search as Mock).extraParams?.section).toBe(
      'ebooks',
    )
    const nextQueriesRequest = lastAdapterRequest<NextQueriesRequest>(adapter.nextQueries as Mock)
    expect(nextQueriesRequest.extraParams?.section).toBe('ebooks')
  })

  it('searches once without the previous segment params when a segment without params is selected', async () => {
    const { adapter } = render()

    await searchWithSegment('books')
    await XPlugin.bus.emit('UserSelectedASegment', 'all')
    await settlePipeline()

    expect(adapter.search).toHaveBeenCalledTimes(3)
    expect(
      lastAdapterRequest<SearchRequest>(adapter.search as Mock).extraParams,
    ).not.toHaveProperty('section')
    const nextQueriesRequest = lastAdapterRequest<NextQueriesRequest>(adapter.nextQueries as Mock)
    expect(nextQueriesRequest.extraParams).not.toHaveProperty('section')
  })

  it('sends the segment filters as raw filters', async () => {
    const { adapter } = render()

    await searchWithSegment('paper')

    expect(adapter.search).toHaveBeenCalledTimes(2)
    const searchRequest = lastAdapterRequest<SearchRequest>(adapter.search as Mock)
    expect(searchRequest.filters).toEqual({
      __unknown__: [
        { id: 'format:hardcover', modelName: 'RawFilter', selected: true },
        { id: 'format:paperback', modelName: 'RawFilter', selected: true },
      ],
    })
  })

  it('does not search when a segment is selected without a query', async () => {
    const { adapter } = render()

    await XPlugin.bus.emit('SegmentsProvided', { items: segments })
    await XPlugin.bus.emit('UserSelectedASegment', 'books')
    await settlePipeline()

    expect(adapter.search).not.toHaveBeenCalled()

    await XPlugin.bus.emit('UserAcceptedAQuery', 'potter')
    await settlePipeline()

    expect(adapter.search).toHaveBeenCalledTimes(1)
    expect(lastAdapterRequest<SearchRequest>(adapter.search as Mock).extraParams?.section).toBe(
      'books',
    )
  })

  it('does not store the segment params in the URL as extra params', async () => {
    render()

    await XPlugin.bus.emit('ExtraParamsProvided', { lang: 'es' })
    await searchWithSegment('books')

    expect(XPlugin.store.state.x.url.lang).toBe('es')
    expect(XPlugin.store.state.x.url).not.toHaveProperty('section')
  })
})
