import type { NextQuery, PreviewResults } from '@empathyco/x-types'
import type { DeepPartial } from '@empathyco/x-utils'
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
  vi.mocked(useElementVisibility).mockReturnValue(isElementVisible as any)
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

  it('detects its visibility against the nearest scroll container, even with no height', () => {
    renderNextQueryPreview()

    expect(useElementVisibility).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        threshold: 0,
        rootMargin: '0px 0px 1px 0px',
        scrollTarget: expect.anything(),
      }),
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
   * Mounts a `NextQueryPreview` with the given `requestOnlyWhenVisible` config.
   *
   * @param options - The rendering options.
   * @param options.requestOnlyWhenVisible - The value of the module config flag.
   * @returns The store and a spy of the `NextQueryPreviewMountedHook` event.
   */
  function render({ requestOnlyWhenVisible = true } = {}) {
    const store = new Store<RootXStoreState>({})
    const mountedListener = vi.fn()
    mount(
      {
        components: { NextQueryPreview },
        template: `<NextQueryPreview :suggestion="suggestion" />`,
        setup() {
          XPlugin.bus.on('NextQueryPreviewMountedHook').subscribe(mountedListener)
          return { suggestion: createNextQueryStub('milk') }
        },
      },
      {
        global: {
          plugins: [
            installNewXPlugin({
              store,
              initialXModules: [nextQueriesXModule],
              xModules: { nextQueries: { config: { requestOnlyWhenVisible } } },
            }),
          ],
        },
      },
    )

    return { store, mountedListener }
  }

  async function setVisible(isVisible: boolean) {
    isElementVisible.value = isVisible
    await flushPromises()
  }

  it('requests the preview on mount when `requestOnlyWhenVisible` is disabled', async () => {
    const { mountedListener } = render({ requestOnlyWhenVisible: false })
    await flushPromises()
    expect(mountedListener).toHaveBeenCalledTimes(1)
    expect(mountedListener).toHaveBeenCalledWith('milk')

    await setVisible(true)
    expect(mountedListener).toHaveBeenCalledTimes(1)
  })

  describe('when `requestOnlyWhenVisible` is enabled', () => {
    it('requests the preview only the first time it is displayed', async () => {
      const { mountedListener } = render()
      await flushPromises()
      expect(mountedListener).not.toHaveBeenCalled()

      await setVisible(true)
      expect(mountedListener).toHaveBeenCalledTimes(1)
      expect(mountedListener).toHaveBeenCalledWith('milk')

      await setVisible(false)
      await setVisible(true)
      expect(mountedListener).toHaveBeenCalledTimes(1)
    })

    it('does not request the preview if it is already in the state', async () => {
      const { store, mountedListener } = render()
      resetXNextQueriesStateWith(store, {
        resultsPreview: { milk: { query: 'milk', items: getResultsStub(2), totalResults: 2 } },
      })

      await setVisible(true)
      expect(mountedListener).not.toHaveBeenCalled()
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
