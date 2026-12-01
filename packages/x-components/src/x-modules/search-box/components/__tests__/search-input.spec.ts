import type { DeepPartial } from '@empathyco/x-utils'
import type { VueWrapper } from '@vue/test-utils'
import type { RootXStoreState } from '../../../../store/store.types'
import type { AriaLabels } from '../../../../types'
import type { WireMetadata } from '../../../../wiring/wiring.types'
import { mount } from '@vue/test-utils'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { Store } from 'vuex'
import { ariaProvide, getDataTestSelector, installNewXPlugin } from '../../../../__tests__/utils'
import { getXComponentXModuleName, isXComponent } from '../../../../components/x-component.utils'
import { XPlugin } from '../../../../plugins/index'
import { searchBoxXModule } from '../../x-module'
import SearchInput from '../search-input.vue'
import { resetXSearchBoxStateWith } from './utils'

function renderSearchInput({
  maxLength,
  instant,
  instantDebounceInMs,
  autofocus,
  ariaLabels,
}: Partial<RenderSearchInputOptions> = {}): RenderSearchInputAPI {
  const store = new Store<DeepPartial<RootXStoreState>>({})

  const parent = document.createElement('div')
  document.body.appendChild(parent)

  const wrapper = mount(SearchInput, {
    /*
     * In order to make the autofocus test work after the jest 27 update, now is mandatory to
     * attach the element to some parent in the DOM, to emit the focus event.
     */
    attachTo: parent,
    store,
    props: { maxLength, instant, instantDebounceInMs, autofocus },
    global: {
      plugins: [store, installNewXPlugin({ store })],
      provide: ariaProvide(ariaLabels),
    },
  })

  resetXSearchBoxStateWith(store)

  XPlugin.registerXModule(searchBoxXModule)
  const listener = vi.fn()

  return {
    wrapper,
    input: wrapper.find(getDataTestSelector('search-input')).element as HTMLInputElement,
    listener,
  }
}

describe('testing search input component', () => {
  beforeAll(() => {
    vi.useFakeTimers()
  })
  beforeEach(() => {
    vi.clearAllMocks()
  })
  afterEach(() => {
    vi.clearAllTimers()
  })

  it('is an XComponent', () => {
    const { wrapper } = renderSearchInput()
    expect(isXComponent(wrapper.vm)).toEqual(true)
  })

  it('has SearchBox as XModule', () => {
    const { wrapper } = renderSearchInput()
    expect(getXComponentXModuleName(wrapper.vm)).toEqual('searchBox')
  })

  it('renders the default aria-label on the search input', () => {
    const { input } = renderSearchInput()

    expect(input.getAttribute('aria-label')).toBe('type your query here')
  })

  it('allows overriding the aria-label of the search input', () => {
    const { input } = renderSearchInput({
      ariaLabels: { searchInput: { input: 'Enter your search query' } },
    })

    expect(input.getAttribute('aria-label')).toBe('Enter your search query')
  })

  it('resolves the aria-label of the search input from the global configuration', () => {
    const { input } = renderSearchInput({
      ariaLabels: { searchInput: { input: 'Escribe tu búsqueda aquí' } },
    })

    expect(input.getAttribute('aria-label')).toBe('Escribe tu búsqueda aquí')
  })

  it('emits UserHoveredInSearchBox when it is hovered in', async () => {
    const { wrapper, listener } = renderSearchInput()
    XPlugin.bus.on('UserHoveredInSearchBox').subscribe(listener as any)
    await wrapper.trigger('mouseenter')
    expect(listener).toHaveBeenCalled()
  })

  it('emits UserHoveredOutSearchBox when it is hovered out', async () => {
    const { wrapper, listener } = renderSearchInput()
    XPlugin.bus.on('UserHoveredOutSearchBox').subscribe(listener as any)
    await wrapper.trigger('mouseenter')
    await wrapper.trigger('mouseleave')
    expect(listener).toHaveBeenCalled()
  })

  it('emits UserFocusedSearchBox if input autofocus true', () => {
    const { listener } = renderSearchInput({ autofocus: true })
    XPlugin.bus.on('UserFocusedSearchBox').subscribe(listener as any)
    expect(listener).toHaveBeenCalledTimes(1)
    expect(listener).toHaveBeenCalledWith(undefined)
  })

  it('does not emit UserFocusedSearchBox when mounting if autofocus is false', () => {
    const { listener } = renderSearchInput({ autofocus: false })
    XPlugin.bus.on('UserFocusedSearchBox').subscribe(listener as any)
    expect(listener).not.toHaveBeenCalled()
  })

  it('emits UserFocusedSearchBox when it gains the focus', async () => {
    const { listener, wrapper } = renderSearchInput()
    XPlugin.bus.on('UserFocusedSearchBox').subscribe(listener as any)
    await wrapper.trigger('focus')
    expect(listener).toHaveBeenCalled()
  })

  it.each([
    ['UserFocusedSearchBox', 'focus'],
    ['UserClickedSearchBox', 'click'],
  ] as const)('sends the search box query in the `%s` metadata', async (event, domEvent) => {
    const { input, listener, wrapper } = renderSearchInput()
    XPlugin.bus.on(event, true).subscribe(listener as any)

    input.value = 'milk'
    await wrapper.trigger(domEvent)

    expect(listener).toHaveBeenCalledWith({
      eventPayload: undefined,
      metadata: expect.objectContaining<Partial<WireMetadata>>({ query: 'milk' }),
    })
  })

  it('emits UserBlurredSearchBox when it loses the focus', async () => {
    const { listener, wrapper } = renderSearchInput()
    XPlugin.bus.on('UserBlurredSearchBox').subscribe(listener as any)

    await wrapper.trigger('focus')
    await wrapper.trigger('blur')

    expect(listener).toHaveBeenCalled()
  })

  it('emits UserIsTypingQuery when typing/pasting', async () => {
    const { input, listener, wrapper } = renderSearchInput()
    const queries = ['a', 'ab', 'abc']
    XPlugin.bus.on('UserIsTypingAQuery').subscribe(listener as any)

    for (const query of queries) {
      input.value = query
      await wrapper.trigger('input')
      expect(listener).toHaveBeenCalledWith(query)
    }

    expect(listener).toHaveBeenCalledTimes(3)
  })

  it(
    'emits UserAcceptedAQuery event when typing/pasting if config.instant is true and ' +
      'after the config.instantDebounceInMs timeout',
    async () => {
      const { input, listener, wrapper } = renderSearchInput()
      const query = 'pulpo'
      XPlugin.bus.on('UserAcceptedAQuery').subscribe(listener as any)

      await wrapper.setProps({ instant: true, instantDebounceInMs: 100 })

      input.value = query
      await wrapper.trigger('input')
      expect(listener).not.toHaveBeenCalledWith(query)

      vi.advanceTimersByTime(100)
      expect(listener).toHaveBeenCalledWith(query)
    },
  )

  it(
    'keeps the query empty after clearing it when config.instant is enabled and after the' +
      'config.instantDebounceInMs timeout',
    async () => {
      const { input, wrapper } = renderSearchInput()
      await wrapper.setProps({ instant: true, instantDebounceInMs: 100 })

      input.value = 'Antananarivo'
      await wrapper.trigger('input')

      vi.advanceTimersByTime(50)
      input.value = ''
      await wrapper.trigger('input')
      expect(input.value).toEqual('')

      vi.advanceTimersByTime(50)
      await nextTick()
      expect(input.value).toEqual('')
    },
  )

  it(
    'emits UserPressedEnterKey and UserAcceptedAQuery events when the query length is ' +
      'greater than zero and the user pressed the enter key',
    async () => {
      const { input, wrapper } = renderSearchInput()
      const enterListener = vi.fn()
      const acceptedQueryListener = vi.fn()
      const query = 'water'

      XPlugin.bus.on('UserPressedEnterKey', true).subscribe(enterListener)
      XPlugin.bus.on('UserAcceptedAQuery', true).subscribe(acceptedQueryListener)

      await wrapper.trigger('keydown.enter')
      expect(enterListener).not.toHaveBeenCalled()
      expect(acceptedQueryListener).not.toHaveBeenCalled()

      input.value = query
      await wrapper.trigger('keydown.enter')

      expect(enterListener).toHaveBeenCalledWith({
        eventPayload: query,
        metadata: expect.objectContaining<Partial<WireMetadata>>({
          feature: 'search_box',
        }),
      })
      expect(acceptedQueryListener).toHaveBeenCalledWith({
        eventPayload: query,
        metadata: expect.objectContaining<Partial<WireMetadata>>({
          feature: 'search_box',
        }),
      })
    },
  )

  it('focus the input when UserPressedClearSearchBoxButton event is emitted', async () => {
    const { input } = renderSearchInput()
    input.blur()
    expect(input).not.toBe(document.activeElement)
    await XPlugin.bus.emit('UserPressedClearSearchBoxButton', undefined)
    expect(input).toBe(document.activeElement)
  })

  describe('escape key', () => {
    it('emits UserClosedEmpathize when the Escape key is pressed in the input', async () => {
      const { wrapper, listener } = renderSearchInput({ autofocus: false })
      XPlugin.bus.on('UserClosedEmpathize').subscribe(listener as any)

      await wrapper.trigger('keydown', { key: 'Escape' })

      expect(listener).toHaveBeenCalledTimes(1)
    })

    it.each([
      ['open', true],
      ['closed', false],
    ])(
      'prevents the Escape keydown default only when the empathize is %s',
      async (state, expected) => {
        const { wrapper } = renderSearchInput({ autofocus: false })
        let empathize: HTMLElement | undefined
        if (state === 'open') {
          // The predictive layer is open: a visible empathize in the DOM
          empathize = document.createElement('div')
          empathize.className = 'x-empathize'
          document.body.appendChild(empathize)
        }
        const prevented = vi.fn()
        const onKeydown = (event: Event) => prevented(event.defaultPrevented)
        document.body.addEventListener('keydown', onKeydown)

        await wrapper.trigger('keydown', { key: 'Escape' })

        // The keydown is not stopped: it reaches the outer listeners, consumed or not
        expect(prevented).toHaveBeenCalledWith(expected)

        empathize?.remove()
        document.body.removeEventListener('keydown', onKeydown)
      },
    )

    it('refocuses the input without reopening the empathize when the user closes it with the focus elsewhere', async () => {
      const { input } = renderSearchInput({ autofocus: false })
      const focusListener = vi.fn()
      XPlugin.bus.on('UserFocusedSearchBox').subscribe(focusListener as any)

      // The focus is on a suggestion rendered in the empathize
      const suggestion = document.createElement('button')
      document.body.appendChild(suggestion)
      suggestion.focus()

      await XPlugin.bus.emit('UserClosedEmpathize', undefined)

      // The input refocuses itself and the refocus does not reopen the empathize
      expect(input).toBe(document.activeElement)
      expect(focusListener).not.toHaveBeenCalled()

      // A subsequent real focus of the input still emits UserFocusedSearchBox
      suggestion.focus()
      input.focus()
      await nextTick()
      expect(focusListener).toHaveBeenCalledTimes(1)

      suggestion.remove()
    })
  })
})

interface RenderSearchInputOptions {
  /** Maximum characters allowed in the input search. */
  maxLength: number
  /** Prop to enable autofocus when the search field is rendered. */
  autofocus: boolean
  /** Prop to enable the auto-accept query after debounce. */
  instant: boolean
  /** Debounce time for the instant prop.*/
  instantDebounceInMs: number
  /** Global aria labels overrides for the component. */
  ariaLabels?: AriaLabels
}

interface RenderSearchInputAPI {
  /** The wrapper of the rendered component. */
  wrapper: VueWrapper
  /** The input html element. */
  input: HTMLInputElement
  /** The mocked observed event. */
  listener: ReturnType<typeof vi.fn>
}
