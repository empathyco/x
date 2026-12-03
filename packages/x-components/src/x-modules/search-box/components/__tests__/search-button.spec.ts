import type { DeepPartial } from '@empathyco/x-utils'
import type { RootXStoreState } from '../../../../store/store.types'
import type { AriaLabels } from '../../../../types'
import type { WireMetadata } from '../../../../wiring/wiring.types'
import { mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { Store } from 'vuex'
import { ariaProvide, installNewXPlugin } from '../../../../__tests__/utils'
import { isXComponent } from '../../../../components/x-component.utils'
import { XPlugin } from '../../../../plugins/index'
import { searchBoxXModule } from '../../x-module'
import SearchButton from '../search-button.vue'
import { resetXSearchBoxStateWith } from './utils'

function renderSearchButton(slotContent: string, ariaLabels: AriaLabels = {}) {
  const store = new Store<DeepPartial<RootXStoreState>>({})

  const wrapper = mount(SearchButton, {
    slots: { default: slotContent },
    global: {
      plugins: [store, installNewXPlugin({ initialXModules: [searchBoxXModule], store })],
      provide: ariaProvide(ariaLabels),
    },
  })

  XPlugin.registerXModule(searchBoxXModule)
  const mockedObserver = vi.fn()
  XPlugin.bus.on('UserAcceptedAQuery', true).subscribe(mockedObserver)
  XPlugin.bus.on('UserPressedSearchButton', true).subscribe(mockedObserver)

  return {
    wrapper,
    store,
    mockedObserver,
  }
}

describe('testing search button component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('is an XComponent', () => {
    const { wrapper } = renderSearchButton('Search!')
    expect(isXComponent(wrapper.vm)).toEqual(true)
  })

  it('renders search button with inner text', () => {
    const { wrapper } = renderSearchButton('Search!')
    expect(wrapper.text()).toEqual('Search!')
  })

  it('renders search button with inner svg icon', () => {
    const htmlIcon = `<svg height="10" width="10"><circle cx="5" cy="5" r="4" stroke="black"></circle></svg>`
    const { wrapper } = renderSearchButton(htmlIcon)
    const renderedHtmlIcon = wrapper.element.innerHTML
    expect(renderedHtmlIcon).toContain(htmlIcon)
  })

  it('renders the default aria-label on the button', () => {
    const { wrapper } = renderSearchButton('Search!')

    expect(wrapper.attributes('aria-label')).toBe('Search')
  })

  it('allows overriding the aria-label of the button', () => {
    const { wrapper } = renderSearchButton('Search!', {
      searchButton: { button: 'Search for products' },
    })

    expect(wrapper.attributes('aria-label')).toBe('Search for products')
  })

  it('resolves the aria-label of the button from the global configuration', () => {
    const { wrapper } = renderSearchButton('Search!', { searchButton: { button: 'Buscar' } })

    expect(wrapper.attributes('aria-label')).toBe('Buscar')
  })

  it("doesn't emit events if the query is empty", async () => {
    const { mockedObserver, store, wrapper } = renderSearchButton('Search!')
    resetXSearchBoxStateWith(store, { query: '' })
    await nextTick()
    await wrapper.trigger('click')

    expect(mockedObserver).not.toHaveBeenCalled()
  })

  it('emits events if the query is not empty', async () => {
    const { mockedObserver, store, wrapper } = renderSearchButton('Search!')
    const query = 'honda crf'
    const mockedObserverCalledWith = {
      eventPayload: query,
      metadata: expect.objectContaining<Partial<WireMetadata>>({
        moduleName: 'searchBox',
        target: wrapper.element,
        feature: 'search_box',
      }),
    }
    resetXSearchBoxStateWith(store, { query })
    await nextTick()
    await wrapper.trigger('click')

    expect(mockedObserver).toHaveBeenCalledTimes(2)
    expect(mockedObserver).toHaveBeenNthCalledWith(1, mockedObserverCalledWith)
    expect(mockedObserver).toHaveBeenNthCalledWith(2, mockedObserverCalledWith)
  })
})
