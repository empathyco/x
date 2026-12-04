import type { AiChatState } from '../store/types'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { getDataTestSelector, getMockedAdapter, installNewXPlugin } from '../../../__tests__/utils'
import { XPlugin } from '../../../plugins'
import { aiChatXModule } from '../x-module'
import AiChatModal from './ai-chat-modal.vue'

const MODAL = getDataTestSelector('ai-chat-modal')
const BACK_BUTTON = getDataTestSelector('ai-chat-modal-back-button')
const SEARCH_CONTEXT = getDataTestSelector('ai-chat-modal-search-context')

/** Renders {@link AiChatModal} with a real store. */
function render({
  props = {},
  slots = {},
  open = true,
}: {
  props?: Partial<InstanceType<typeof AiChatModal>['$props']>
  slots?: Record<string, string>
  open?: boolean
} = {}) {
  const wrapper = mount(AiChatModal, {
    props,
    slots,
    attachTo: document.body,
    global: {
      plugins: [
        installNewXPlugin({ adapter: getMockedAdapter(), initialXModules: [aiChatXModule] }),
      ],
    },
  })
  if (open) {
    XPlugin.store.commit('x/aiChat/setIsChatOpen', true)
  }
  return wrapper
}

function getModuleState() {
  return XPlugin.store.state.x.aiChat as unknown as AiChatState
}

describe('aiChatModal', () => {
  afterEach(() => {
    XPlugin.resetInstance()
    document.body.innerHTML = ''
  })

  it('renders the chat of the default slot, as a dialog, only while the chat is open', async () => {
    const wrapper = render({ open: false, slots: { default: '<p data-test="chat">chat</p>' } })
    expect(wrapper.find(MODAL).exists()).toBe(false)

    XPlugin.store.commit('x/aiChat/setIsChatOpen', true)
    await flushPromises()

    const modal = wrapper.find(MODAL)
    expect(modal.attributes('role')).toBe('dialog')
    expect(modal.attributes('aria-modal')).toBe('true')
    expect(wrapper.find(getDataTestSelector('chat')).exists()).toBe(true)
    expect(document.activeElement).toBe(modal.element)
  })

  it('shows the query and the total results of the current search in the back button', async () => {
    const wrapper = render({ props: { searchContextText: '{query} ({totalResults})' } })
    await nextTick()
    expect(wrapper.find(SEARCH_CONTEXT).exists()).toBe(false)

    XPlugin.store.commit('x/aiChat/setQuery', 'jeans')
    XPlugin.store.commit('x/aiChat/setSearchTotalResults', 42)
    await nextTick()

    expect(wrapper.find(SEARCH_CONTEXT).text()).toBe('jeans (42)')
  })

  it('goes back to the results, with the dock open, with the back button', async () => {
    const wrapper = render()
    await nextTick()

    await wrapper.find(BACK_BUTTON).trigger('click')
    await flushPromises()

    expect(getModuleState().isChatOpen).toBe(false)
    expect(getModuleState().isDockOpen).toBe(true)
    expect(wrapper.find(MODAL).exists()).toBe(false)
  })

  it('goes back to the results with the Esc key', async () => {
    render()
    await nextTick()

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await flushPromises()

    expect(getModuleState().isChatOpen).toBe(false)
    expect(getModuleState().isDockOpen).toBe(true)
  })

  it('does not let the Esc key pressed inside reach its containers, and closes only once', async () => {
    const wrapper = render()
    await nextTick()
    const parentListener = vi.fn()
    window.addEventListener('keydown', parentListener)
    const emitSpy = vi.spyOn(XPlugin.bus, 'emit')

    await wrapper.find(MODAL).trigger('keydown', { key: 'Escape' })
    await flushPromises()

    expect(getModuleState().isChatOpen).toBe(false)
    expect(parentListener).not.toHaveBeenCalled()
    expect(emitSpy.mock.calls.filter(([event]) => event === 'UserClosedAiChat')).toHaveLength(1)
    window.removeEventListener('keydown', parentListener)
  })

  it('ignores the Esc key while the chat is closed', async () => {
    render({ open: false })

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await flushPromises()

    expect(getModuleState().isDockOpen).toBe(false)
  })

  it('uses its props as texts, and adds the extra header content through its slot', async () => {
    const wrapper = render({
      props: { backButtonText: 'Results', ariaLabel: 'Assistant' },
      slots: { 'header-extra': '<span data-test="cart">3</span>' },
    })
    await nextTick()

    expect(wrapper.find(BACK_BUTTON).text()).toBe('Results')
    expect(wrapper.find(MODAL).attributes('aria-label')).toBe('Assistant')
    expect(wrapper.find(getDataTestSelector('cart')).text()).toBe('3')
  })

  it('adds the classes of `ui` to the default ones', async () => {
    const wrapper = render({ props: { ui: { root: 'root-a', backButton: 'back-a' } } })
    await nextTick()

    expect(wrapper.find(MODAL).classes()).toEqual(['x-ai-chat-modal', 'root-a'])
    expect(wrapper.find(BACK_BUTTON).classes()).toEqual(['x-ai-chat-modal-back-button', 'back-a'])
  })
})
