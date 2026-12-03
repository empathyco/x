import type { NextQuery, PreviewResults, SearchRequest } from '@empathyco/x-types'
import type { DeepPartial } from '@empathyco/x-utils'
import type { Mock } from 'vitest'
import type { RootXStoreState } from '../../../../store/store.types'
import type { XEvent } from '../../../../wiring/events.types'
import { flushPromises, mount } from '@vue/test-utils'
import { useElementVisibility } from '@vueuse/core'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick, provide, ref } from 'vue'
import { Store } from 'vuex'
import { createNextQueryStub, getResultsStub } from '../../../../__stubs__/index'
import {
  findTestDataById,
  getDataTestSelector,
  getMockedAdapter,
  installNewXPlugin,
} from '../../../../__tests__/utils'
import { QUERY_KEY } from '../../../../components/decorators/injection.consts'
import { getXComponentXModuleName, isXComponent } from '../../../../components/x-component.utils'
import { XPlugin } from '../../../../plugins/x-plugin'
import { nextQueriesXModule } from '../../x-module'
import NextQueryPreview from '../next-query-preview.vue'
import { resetXNextQueriesStateWith } from './utils'

vi.mock('@vueuse/core', async importOriginal => ({
  ...(await importOriginal<typeof import('@vueuse/core')>()),
  useElementVisibility: vi.fn(),
}))

const isElementVisible = ref(false)

beforeEach(() => {
  isElementVisible.value = false
  vi.mocked(useElementVisibility).mockReturnValue(isElementVisible)
})

describe('next query preview', () => {
  function renderNextQueryPreview({
    maxItemsToRender,
    suggestion = createNextQueryStub('milk'),
    template = `<NextQueryPreview :maxItemsToRender="maxItemsToRender" :suggestion="suggestion" />`,
    resultsPreview = {
      query: suggestion.query,
      items: getResultsStub(4),
      totalResults: 100,
    },
    eventToSpy,
  }: RenderNextQueryPreviewOptions = {}) {
    const store = new Store<DeepPartial<RootXStoreState>>({})

    const wrapper = mount(
      {
        props: ['maxItemsToRender', 'suggestion'],
        components: { NextQueryPreview },
        template,
      },
      {
        global: {
          plugins: [installNewXPlugin({ store, initialXModules: [nextQueriesXModule] })],
        },
        store,
        props: {
          maxItemsToRender,
          suggestion,
        },
      },
    )

    if (resultsPreview) {
      resetXNextQueriesStateWith(store, {
        resultsPreview: {
          [suggestion.query]: resultsPreview,
        },
      })
    }

    let eventSpy
    if (eventToSpy) {
      eventSpy = vi.fn()
      XPlugin.bus.on(eventToSpy).subscribe(eventSpy)
    }

    return {
      rootWrapper: wrapper,
      wrapper: wrapper.findComponent(NextQueryPreview),
      eventSpy,
      suggestion,
      resultsPreview,
      findTestDataById: findTestDataById.bind(undefined, wrapper),
    }
  }

  it('is an XComponent', () => {
    const { wrapper } = renderNextQueryPreview()
    expect(isXComponent(wrapper.vm)).toEqual(true)
    expect(getXComponentXModuleName(wrapper.vm)).toBe('nextQueries')
  })

  it('sends the next query preview mounted event', () => {
    const { eventSpy, suggestion } = renderNextQueryPreview({
      eventToSpy: 'NextQueryPreviewMountedHook',
    })
    expect(eventSpy).toHaveBeenCalledTimes(1)
    expect(eventSpy).toHaveBeenCalledWith(suggestion.query)
  })

  it('renders the results names in the default slot', async () => {
    const { resultsPreview, findTestDataById } = renderNextQueryPreview()
    await nextTick()
    const wrappers = findTestDataById('result-name')

    resultsPreview!.items.forEach((result, index) => {
      expect(wrappers.at(index)?.text()).toContain(result.name!)
    })
  })

  it('renders the specified number of items', async () => {
    const maxItemsToRender = 2
    const { findTestDataById } = renderNextQueryPreview({
      maxItemsToRender,
    })

    await nextTick()
    expect(findTestDataById('result-name')).toHaveLength(maxItemsToRender)
  })

  it('exposes the suggestion, the results and the totalResults in the default slot', async () => {
    const template = `
      <NextQueryPreview
          :suggestion="suggestion"
          #default="{ results, suggestion: slotSuggestion, totalResults}">
        <span data-test="next-query-query">{{slotSuggestion.query}}</span>
        <span data-test="total-results">{{ totalResults }}</span>
        <div v-for="result in results" :key="result.id">
          <span data-test="result-name">{{result.name}}</span>
        </div>
      </NextQueryPreview>`

    const { suggestion, wrapper, resultsPreview, findTestDataById } = renderNextQueryPreview({
      template,
    })

    await nextTick()

    expect(wrapper.find(getDataTestSelector('next-query-query')).text()).toContain(suggestion.query)
    expect(wrapper.find(getDataTestSelector('total-results')).text()).toContain(
      resultsPreview!.totalResults.toString(),
    )

    const resultsWrappers = findTestDataById('result-name')

    resultsPreview!.items.forEach((result, index) => {
      expect(resultsWrappers.at(index)?.text()).toContain(result.name!)
    })
  })

  it('allows changing the result content', async () => {
    const template = `
      <NextQueryPreview :suggestion="suggestion" #result="{ result }">
        <span data-test="result-content">{{result.id}} - {{result.name}}</span>
      </NextQueryPreview>
    `
    const { findTestDataById, resultsPreview } = renderNextQueryPreview({ template })

    await nextTick()

    const resultsWrapper = findTestDataById('result-content')

    resultsPreview!.items.forEach((result, index) => {
      expect(resultsWrapper.at(index)?.text()).toContain(`${result.id} - ${result.name!}`)
    })
  })

  it('renders an empty placeholder if there are no results', () => {
    const { wrapper } = renderNextQueryPreview({
      resultsPreview: null,
    })
    const preview = wrapper.find(getDataTestSelector('next-query-preview'))
    expect(preview.exists()).toBe(true)
    expect(preview.classes()).toContain('x-next-query-preview--placeholder')
    expect(preview.findAll(getDataTestSelector('next-query-preview-item'))).toHaveLength(0)
  })

  it('does not have the placeholder class when there are results', async () => {
    const { wrapper } = renderNextQueryPreview()
    await nextTick()
    expect(wrapper.find(getDataTestSelector('next-query-preview')).classes()).not.toContain(
      'x-next-query-preview--placeholder',
    )
  })

  it('emits `NextQueryPreviewVisibilityChanged` when its visibility changes', async () => {
    const { rootWrapper, suggestion } = renderNextQueryPreview()
    const listener = vi.fn()
    XPlugin.bus.on('NextQueryPreviewVisibilityChanged').subscribe(listener)

    expect(useElementVisibility).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ rootMargin: '0px 0px 1px 0px' }),
    )

    isElementVisible.value = true
    await vi.waitFor(() =>
      expect(listener).toHaveBeenLastCalledWith({ query: suggestion.query, isVisible: true }),
    )

    isElementVisible.value = false
    await vi.waitFor(() =>
      expect(listener).toHaveBeenLastCalledWith({ query: suggestion.query, isVisible: false }),
    )

    isElementVisible.value = true
    await vi.waitFor(() =>
      expect(listener).toHaveBeenLastCalledWith({ query: suggestion.query, isVisible: true }),
    )
    rootWrapper.unmount()
    await vi.waitFor(() =>
      expect(listener).toHaveBeenLastCalledWith({ query: suggestion.query, isVisible: false }),
    )
  })
})

describe('next query preview placeholder (without suggestion)', () => {
  function render(searchQuery = 'jacket') {
    const store = new Store<DeepPartial<RootXStoreState>>({})
    const wrapper = mount(
      {
        components: { NextQueryPreview },
        template: `<NextQueryPreview />`,
        setup() {
          provide(QUERY_KEY as string, ref(searchQuery))
        },
      },
      {
        global: { plugins: [installNewXPlugin({ store, initialXModules: [nextQueriesXModule] })] },
      },
    )
    const placeholderListener = vi.fn()
    const mountedListener = vi.fn()
    XPlugin.bus.on('NextQueriesPlaceholderVisible').subscribe(placeholderListener)
    XPlugin.bus.on('NextQueryPreviewMountedHook').subscribe(mountedListener)
    return { wrapper, store, placeholderListener, mountedListener }
  }

  it('renders an empty placeholder and does not request any preview', async () => {
    const { wrapper, mountedListener } = render()
    await flushPromises()

    const preview = wrapper.find(getDataTestSelector('next-query-preview'))
    expect(preview.exists()).toBe(true)
    expect(preview.classes()).toContain('x-next-query-preview--placeholder')
    expect(mountedListener).not.toHaveBeenCalled()
  })

  it('emits `NextQueriesPlaceholderVisible` with the search query when it is visible', async () => {
    const { placeholderListener } = render('jacket')

    isElementVisible.value = true
    await vi.waitFor(() => expect(placeholderListener).toHaveBeenCalledWith('jacket'))

    isElementVisible.value = false
    await flushPromises()
    expect(placeholderListener).toHaveBeenCalledTimes(1)
  })

  it('requests the next queries of the search query when it is visible', async () => {
    const { store } = render('jacket')

    isElementVisible.value = true
    await vi.waitFor(() =>
      expect((store.state.x as RootXStoreState['x']).nextQueries.query).toBe('jacket'),
    )
  })
})

describe('next query preview requests', () => {
  /**
   * Installs the next queries module and returns helpers to emit the preview events.
   *
   * @param options - The rendering options.
   * @param options.requestOnlyWhenVisible - The value of the module config flag.
   * @returns The store, the adapter and the helpers.
   */
  function render({ requestOnlyWhenVisible = true } = {}) {
    const store = new Store<RootXStoreState>({})
    const adapter = getMockedAdapter({
      search: { results: getResultsStub(2), totalResults: 2 },
    })
    mount(
      {},
      {
        global: {
          plugins: [
            installNewXPlugin({
              store,
              adapter,
              initialXModules: [nextQueriesXModule],
              xModules: {
                nextQueries: { config: { requestOnlyWhenVisible, loadOnInit: false } },
              },
            }),
          ],
        },
      },
    )

    // The mocked adapter resolves in a `setTimeout`, so macrotasks are flushed too.
    const settle = async () => {
      for (let i = 0; i < 4; i++) {
        await nextTick()
        await flushPromises()
        await new Promise(resolve => setTimeout(resolve))
      }
    }

    return {
      store,
      adapter,
      getPreviewQueries: () =>
        (adapter.search as Mock).mock.calls.map(([request]) => (request as SearchRequest).query),
      async mountPreview(query: string) {
        await XPlugin.bus.emit('NextQueryPreviewMountedHook', query)
        await settle()
      },
      async setVisible(query: string, isVisible: boolean) {
        await XPlugin.bus.emit(
          'NextQueryPreviewVisibilityChanged',
          { query, isVisible },
          { moduleName: 'nextQueries', location: 'results' },
        )
        await settle()
      },
    }
  }

  it('requests the preview on mount when `requestOnlyWhenVisible` is disabled', async () => {
    const { mountPreview, setVisible, getPreviewQueries } = render({
      requestOnlyWhenVisible: false,
    })

    await mountPreview('milk')
    await setVisible('milk', true)

    expect(getPreviewQueries()).toEqual(['milk'])
  })

  describe('when `requestOnlyWhenVisible` is enabled', () => {
    it('does not request the preview on mount', async () => {
      const { adapter, mountPreview } = render()

      await mountPreview('milk')

      expect(adapter.search).not.toHaveBeenCalled()
    })

    it('requests the preview of each carousel only when it becomes visible', async () => {
      const { store, mountPreview, setVisible, getPreviewQueries } = render()

      await mountPreview('milk')
      await mountPreview('cocoa')
      await mountPreview('flour')
      expect(getPreviewQueries()).toEqual([])

      await setVisible('milk', true)
      expect(getPreviewQueries()).toEqual(['milk'])

      await setVisible('milk', false)
      await setVisible('cocoa', true)
      expect(getPreviewQueries()).toEqual(['milk', 'cocoa'])

      expect(store.state.x.nextQueries.resultsPreview.milk?.items).toHaveLength(2)
      expect(store.state.x.nextQueries.resultsPreviewStatus).toEqual({
        milk: 'success',
        cocoa: 'success',
      })
    })

    it('sends the location of the preview in the request', async () => {
      const { adapter, setVisible } = render()

      await setVisible('milk', true)

      expect(adapter.search).toHaveBeenCalledWith(
        expect.objectContaining({
          query: 'milk',
          origin: 'next_query:results',
        }),
        expect.anything(),
      )
    })

    it('does not request the same preview again', async () => {
      const { setVisible, getPreviewQueries } = render()

      await setVisible('milk', true)
      await setVisible('milk', false)
      await setVisible('milk', true)

      expect(getPreviewQueries()).toEqual(['milk'])
    })

    it('does not request the preview again while it is loading', async () => {
      const { adapter, getPreviewQueries } = render()
      ;(adapter.search as Mock).mockReturnValueOnce(new Promise(() => {}))

      await XPlugin.bus.emit('NextQueryPreviewVisibilityChanged', {
        query: 'milk',
        isVisible: true,
      })
      await XPlugin.bus.emit('NextQueryPreviewVisibilityChanged', {
        query: 'milk',
        isVisible: false,
      })
      await XPlugin.bus.emit('NextQueryPreviewVisibilityChanged', {
        query: 'milk',
        isVisible: true,
      })
      await flushPromises()

      expect(getPreviewQueries()).toEqual(['milk'])
    })

    it('requests the preview again after the previews are reset', async () => {
      const { store, setVisible, getPreviewQueries } = render()

      await setVisible('milk', true)
      store.commit('x/nextQueries/resetResultsPreview')
      await setVisible('milk', true)

      expect(getPreviewQueries()).toEqual(['milk', 'milk'])
    })
  })
})

interface RenderNextQueryPreviewOptions {
  /** The maximum number of items to render. */
  maxItemsToRender?: number
  /** The initial next query to render. */
  suggestion?: NextQuery
  /**
   * An event to spy on.
   * This prop is convenient because the spy is created before mounting the component.
   */
  eventToSpy?: XEvent
  /** The results preview of the next query search request. */
  resultsPreview?: PreviewResults | null
  /**
   * The template to render. Receives `suggestion` via prop, and has registered the
   * {@link NextQueryPreview} component.
   */
  template?: string
}
