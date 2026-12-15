import type { ComponentMountingOptions } from '@vue/test-utils'
import { mount } from '@vue/test-utils'
import { useElementVisibility } from '@vueuse/core'
import { vi } from 'vitest'
import { nextTick, reactive, ref, TransitionGroup } from 'vue'
import { getRelatedPromptsStub } from '../../../../__stubs__/related-prompts-stubs.factory'
import SlidingPanel from '../../../../components/sliding-panel.vue'
import RelatedPrompt from '../related-prompt.vue'
import RelatedPromptsTagList from '../related-prompts-tag-list.vue'

class MockResizeObserver implements ResizeObserver {
  observe = vi.fn()
  unobserve = vi.fn()
  disconnect = vi.fn()
}

window.ResizeObserver = MockResizeObserver as any

vi.mock('@vueuse/core', async importOriginal => ({
  ...(await importOriginal<typeof import('@vueuse/core')>()),
  useElementVisibility: vi.fn(),
}))

const isElementVisible = ref(false)

const relatedPromptsStub = getRelatedPromptsStub(5)
const stateRelatedPromptsStub = ref(relatedPromptsStub)
const selectedPromptIndexStub = ref(-1)
const queryStub = reactive({ search: 'query' })
const statusStub = ref('success')
const requestStub = ref<{ query: string } | null>({ query: 'query' })
const lastRequestStub = ref<{ query: string } | null>({ query: 'query' })
const configStub = ref({ requestOnlyWhenVisible: true })
/** The callbacks subscribed to each event with `x.on`. */
const xSubscribers: Record<string, (payload?: unknown) => void> = {}
const propsStub = {
  buttonClass: 'button-class',
  tagClass: 'related-prompt-class',
  tagColors: ['color1', 'color2', 'color3'],
  scrollContainerClass: 'scroll-container-class',
  animationDurationInMs: 4000,
}

const xUseStateMock = vi.fn((module: string, paths: string[]) => {
  void module
  void paths
  return {
    selectedPrompt: selectedPromptIndexStub,
    relatedPrompts: stateRelatedPromptsStub,
    status: statusStub,
    lastRequest: lastRequestStub,
    config: configStub,
  }
})
const xEmitMock = vi.fn((event: string, payload: number) => {
  void event
  void payload
})
vi.mock('../../../../composables', () => ({
  use$x: vi.fn(() => ({
    emit: (event: string, payload: number) => xEmitMock(event, payload),
    on: vi.fn((event: string, withMetadata: false) => {
      void withMetadata

      return {
        subscribe: vi.fn((callback: (payload?: unknown) => void) => {
          xSubscribers[event] = callback
        }),
      }
    }),
    query: queryStub,
  })),
  useState: (module: string, paths: string[]) => xUseStateMock(module, paths),
  useGetter: () => ({ request: requestStub }),
}))

const maxWidthStub = '100px'
const getComputedStyleMock = vi.fn((element: Element) => {
  void element

  return { maxWidth: maxWidthStub } as CSSStyleDeclaration
})
// eslint-disable-next-line no-restricted-globals
global.getComputedStyle = getComputedStyleMock

const offsetLeftsStub = Array.from({ length: relatedPromptsStub.length }, (_, index) => index * 100)
Object.defineProperty(HTMLElement.prototype, 'offsetLeft', {
  configurable: true,
  get() {
    if (this.parentElement) {
      const index = Array.from(this.parentElement.children).indexOf(this)
      return offsetLeftsStub[index]
    }
    return 0
  },
})

const coloredRelatedPromptsStub = relatedPromptsStub.map((relatedPrompt, index) => ({
  ...relatedPrompt,
  colorClass: propsStub.tagColors[index % propsStub.tagColors.length],
  index,
}))

// eslint-disable-next-line no-restricted-globals
global.requestAnimationFrame = cb => setTimeout(cb, propsStub.animationDurationInMs - 1)

function render(options: ComponentMountingOptions<typeof RelatedPromptsTagList> = {}) {
  const wrapper = mount(RelatedPromptsTagList, {
    props: propsStub,
    ...options,
  })

  return {
    wrapper,
    slidingPanel: wrapper.findComponent(SlidingPanel),
    transitionGroup: wrapper.findComponent(TransitionGroup),
    get listItems() {
      return wrapper.findAll('[data-test="related-prompts-tag-list-item"]')
    },
    get relatedPrompts() {
      return wrapper.findAllComponents(RelatedPrompt)
    },
  }
}

describe('relatedPromptsTagList component', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.useFakeTimers()
    selectedPromptIndexStub.value = -1
    isElementVisible.value = false
    stateRelatedPromptsStub.value = relatedPromptsStub
    statusStub.value = 'success'
    requestStub.value = { query: 'query' }
    lastRequestStub.value = { query: 'query' }
    configStub.value = { requestOnlyWhenVisible: true }
    vi.mocked(useElementVisibility).mockReturnValue(isElementVisible as any)
  })

  afterEach(() => {
    vi.clearAllTimers()
  })

  it('should render correctly', async () => {
    const sut = render()

    vi.runAllTimers() // setTimeout from inmediate watch callback implementation
    await nextTick()

    // The panel class makes it not shrink in flex containers (the prompts are absolute)
    expect(sut.slidingPanel.classes()).toContain('x-related-prompts-tag-list-panel')
    expect(sut.slidingPanel.props().resetOnContentChange).toBeFalsy()
    expect(sut.slidingPanel.props().buttonClass).toBe(propsStub.buttonClass)
    expect(sut.slidingPanel.props().showButtons).toBeTruthy()
    expect(sut.slidingPanel.props().scrollContainerClass).toContain(propsStub.scrollContainerClass)

    expect(sut.transitionGroup.props().css).toBeFalsy()
    expect(sut.transitionGroup.props().appear).toBeDefined()
    expect(sut.transitionGroup.props().appear).not.toStrictEqual(false)

    expect(sut.listItems).toHaveLength(relatedPromptsStub.length)
    expect(sut.relatedPrompts).toHaveLength(relatedPromptsStub.length)
    coloredRelatedPromptsStub.forEach(({ colorClass, index, ...relatedPrompt }) => {
      expect(sut.listItems[index].classes()).toContain(propsStub.tagClass)
      expect(sut.listItems[index].classes()).toContain(colorClass)
      expect(sut.listItems[index].attributes('data-index')).toBe(index.toString())
      expect((sut.listItems[index].element as HTMLElement).style.pointerEvents).toBe('')

      expect(sut.relatedPrompts[index].props().relatedPrompt).toStrictEqual(relatedPrompt)
      expect(sut.relatedPrompts[index].props().selected).toBeFalsy()
    })
  })

  it('should not render sliding pannel buttons if the prop is set to false', () => {
    const sut = render({ props: { ...propsStub, showButtons: false } })

    expect(sut.slidingPanel.props().showButtons).toBeFalsy()
  })

  it('should reset the state propperly when clicking a list item', async () => {
    const clickedRelatedPromptIndex = 1
    const widthStub = '100px'

    const sut = render()

    await sut.relatedPrompts[clickedRelatedPromptIndex].trigger('click')
    ;(sut.listItems[clickedRelatedPromptIndex].element as HTMLElement).style.width = widthStub // Mocking selected RP style

    sut.listItems.forEach(listItem => {
      const listItemElement = listItem.element as HTMLElement

      expect(listItemElement.style.pointerEvents).toBe('none')
    })

    vi.runAllTimers() // setTimeout from resetTransitionStyle function

    sut.listItems.forEach((listItem, index) => {
      const listItemElement = listItem.element as HTMLElement

      expect(listItemElement.style.pointerEvents).toBe('')

      if (index === clickedRelatedPromptIndex) {
        expect(listItemElement.style).toHaveLength(1)
        expect(listItemElement.style.width).toBe(widthStub)
      } else {
        expect(listItemElement.style).toHaveLength(0)
      }
    })
  })

  it('should execute click callback correctly when selecting a RP', async () => {
    selectedPromptIndexStub.value = -1
    const clickedRelatedPromptIndex = 1
    const singleAnimationDurationStub =
      propsStub.animationDurationInMs / (relatedPromptsStub.length - 1)

    const sut = render()

    vi.runAllTimers() // setTimeout from inmediate watch callback implementation
    await nextTick()

    await sut.relatedPrompts[clickedRelatedPromptIndex].trigger('click')

    // Prepare the animation
    sut.listItems.forEach((listItem, index) => {
      const listItemElement = listItem.element as HTMLElement

      expect(listItemElement.style.left).toBe(`${offsetLeftsStub[index]}px`)
      expect(listItemElement.style.position).toBe('absolute')
      expect(listItemElement.style.transitionDuration).toBe(`${singleAnimationDurationStub}ms`)

      if (index !== clickedRelatedPromptIndex) {
        expect(listItemElement.style.opacity).toBe('1')
        expect(listItemElement.style.transitionDelay).toBe(
          `${
            (index < clickedRelatedPromptIndex ? index : index - 1) * singleAnimationDurationStub
          }ms`,
        )
      } else {
        expect(listItemElement.style.transitionDelay).toBe(
          `${
            (relatedPromptsStub.length > 1 ? relatedPromptsStub.length - 2 : 0) *
            singleAnimationDurationStub
          }ms`,
        )
      }
    })

    // Trigger the animation
    vi.advanceTimersByTime(propsStub.animationDurationInMs - 1) // only requestAnimationFrame execution
    await nextTick()

    const selectedElement = sut.listItems[clickedRelatedPromptIndex].element as HTMLElement

    expect(getComputedStyleMock).toHaveBeenCalledWith(selectedElement)

    expect(selectedElement.style.width).toBe(`${maxWidthStub}`)
    expect(selectedElement.style.left).toBe('0px')

    expect(xEmitMock).toHaveBeenCalledWith('UserSelectedARelatedPrompt', clickedRelatedPromptIndex)
  })

  it('should execute RelatedPrompt click callback correctly when deselecting a selected RP', async () => {
    selectedPromptIndexStub.value = -1
    const clickedRelatedPromptIndex = 1
    const singleAnimationDurationStub =
      propsStub.animationDurationInMs / (relatedPromptsStub.length - 1)

    const sut = render()

    vi.runAllTimers() // setTimeout from inmediate watch callback implementation
    await nextTick()

    await sut.relatedPrompts[clickedRelatedPromptIndex].trigger('click') // Selecting a RP
    selectedPromptIndexStub.value = clickedRelatedPromptIndex

    vi.runAllTimers() // Force the selecting to be done
    await nextTick()

    await sut.relatedPrompts[0].trigger('click') // 0 is now the selected RP (the others are not rendered)

    // Prepare the animation
    const selectedElement = sut.listItems[0].element as HTMLElement

    expect(selectedElement.style.position).toBe('absolute')
    expect(selectedElement.style.left).toBe('0px')
    expect(selectedElement.style.transitionDuration).toBe(`${singleAnimationDurationStub}ms`)

    // Trigger the animation
    expect(selectedElement.style.width).toBe('100%')

    vi.advanceTimersByTime(propsStub.animationDurationInMs - 1) // only requestAnimationFrame execution
    await nextTick()

    expect(selectedElement.style.left).toBe(`${offsetLeftsStub[selectedPromptIndexStub.value]}px`)

    expect(xEmitMock).toHaveBeenCalledWith(
      'UserSelectedARelatedPrompt',
      selectedPromptIndexStub.value,
    )
  })

  it('should render only the selected RP', async () => {
    selectedPromptIndexStub.value = 1

    const sut = render()

    vi.runAllTimers() // setTimeout from inmediate watch callback implementation
    await nextTick()

    expect(sut.slidingPanel.props().showButtons).toBeFalsy()
    expect(sut.listItems).toHaveLength(1)
    expect(sut.relatedPrompts).toHaveLength(1)
    expect(sut.listItems[0].attributes('data-index')).toBe(`${selectedPromptIndexStub.value}`)
    expect(sut.relatedPrompts[0].props().relatedPrompt).toStrictEqual(
      relatedPromptsStub[selectedPromptIndexStub.value],
    )
    expect(sut.relatedPrompts[0].props().selected).toBeTruthy()
  })

  it('passes fade to SlidingPanel when and only when no related prompt is selected', async () => {
    selectedPromptIndexStub.value = -1
    const noneSelected = render()
    vi.runAllTimers()
    await nextTick()
    expect(noneSelected.slidingPanel.props().fade).toBe(true)
    noneSelected.wrapper.unmount()

    selectedPromptIndexStub.value = 2
    const withSelection = render()
    vi.runAllTimers()
    await nextTick()
    expect(withSelection.slidingPanel.props().fade).toBe(false)
    withSelection.wrapper.unmount()
  })

  it('emits `RelatedPromptsVisibilityChanged` when its visibility changes', async () => {
    const sut = render()

    expect(useElementVisibility).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ rootMargin: '0px 0px 1px 0px' }),
    )

    isElementVisible.value = true
    await nextTick()
    expect(xEmitMock).toHaveBeenLastCalledWith('RelatedPromptsVisibilityChanged', true)

    isElementVisible.value = false
    await nextTick()
    expect(xEmitMock).toHaveBeenLastCalledWith('RelatedPromptsVisibilityChanged', false)

    isElementVisible.value = true
    await nextTick()
    xEmitMock.mockClear()
    sut.wrapper.unmount()
    expect(xEmitMock).toHaveBeenCalledWith('RelatedPromptsVisibilityChanged', false)
    expect(xEmitMock).toHaveBeenCalledWith('RelatedPromptsUnmounted', undefined)
  })

  describe('placeholder', () => {
    const placeholderClass = 'x-related-prompts-tag-list--placeholder'

    it('has the placeholder class only while there are no related prompts', async () => {
      stateRelatedPromptsStub.value = []
      const sut = render()

      expect(sut.slidingPanel.classes()).toContain(placeholderClass)
      expect(sut.listItems).toHaveLength(0)

      stateRelatedPromptsStub.value = relatedPromptsStub
      await nextTick()
      expect(sut.slidingPanel.classes()).not.toContain(placeholderClass)
      expect(sut.listItems).toHaveLength(relatedPromptsStub.length)
    })

    it('renders no related prompts while the current request has not been made', () => {
      lastRequestStub.value = { query: 'previous query' }
      const sut = render()

      expect(sut.listItems).toHaveLength(0)
    })

    it('renders no related prompts while the current request is loading', () => {
      statusStub.value = 'loading'
      const sut = render()
      expect(sut.listItems).toHaveLength(0)
      expect(sut.slidingPanel.classes()).toContain(placeholderClass)
    })

    it('renders the related prompts once the current request succeeded or failed', async () => {
      const sut = render()

      expect(sut.listItems).toHaveLength(relatedPromptsStub.length)

      statusStub.value = 'error'
      lastRequestStub.value = { query: 'previous query' }
      await nextTick()
      expect(sut.listItems).toHaveLength(relatedPromptsStub.length)
    })

    it('renders the related prompts when there is no request', () => {
      statusStub.value = 'initial'
      requestStub.value = null
      const sut = render()

      expect(sut.listItems).toHaveLength(relatedPromptsStub.length)
    })
  })

  describe('when the search response changes', () => {
    it('confirms it is visible once the search response is rendered', async () => {
      render()
      isElementVisible.value = true
      await nextTick()
      xEmitMock.mockClear()

      xSubscribers.SearchResponseChanged()
      expect(xEmitMock).not.toHaveBeenCalled()
      await nextTick()

      expect(xEmitMock).toHaveBeenCalledWith('RelatedPromptsVisibilityChanged', true)
    })

    it('does not confirm it is visible if it is unmounted when the search response is rendered', async () => {
      const sut = render()
      isElementVisible.value = true
      await nextTick()

      xSubscribers.SearchResponseChanged()
      sut.wrapper.unmount()
      xEmitMock.mockClear()
      await nextTick()

      expect(xEmitMock).not.toHaveBeenCalledWith('RelatedPromptsVisibilityChanged', true)
    })

    it('does not confirm it is visible if it is not in the viewport', async () => {
      render()
      xEmitMock.mockClear()

      xSubscribers.SearchResponseChanged()
      await nextTick()

      expect(xEmitMock).not.toHaveBeenCalled()
    })

    it('does not confirm it is visible if `requestOnlyWhenVisible` is disabled', async () => {
      configStub.value = { requestOnlyWhenVisible: false }
      render()
      isElementVisible.value = true
      await nextTick()
      xEmitMock.mockClear()

      xSubscribers.SearchResponseChanged()
      await nextTick()

      expect(xEmitMock).not.toHaveBeenCalled()
    })
  })

  // TODO: Test the transition group callbacks
})
