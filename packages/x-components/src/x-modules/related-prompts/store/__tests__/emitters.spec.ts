import type { RelatedPromptsRequest } from '@empathyco/x-types'
import type { RootXStoreState } from '../../../../store/store.types'
import type { WireMetadata } from '../../../../wiring'
import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { Store } from 'vuex'
import { getRelatedPromptsStub } from '../../../../__stubs__/related-prompts-stubs.factory'
import { getMockedAdapter, installNewXPlugin } from '../../../../__tests__/utils'
import { XPlugin } from '../../../../plugins/x-plugin'
import { relatedPromptsXModule } from '../../x-module'

/**
 * Flushes Vue ticks and pending promises so the store watchers, bus events and fetch actions
 * settle.
 */
async function settle() {
  for (let i = 0; i < 4; i++) {
    await nextTick()
    await flushPromises()
  }
}

/**
 * Installs the related prompts module and subscribes a listener to the
 * `RelatedPromptsRequestUpdated` event.
 *
 * @param options - The rendering options.
 * @param options.requestOnlyWhenVisible - The value of the module config flag.
 * @returns The listener, the store and some helpers to change the module state.
 */
function render({ requestOnlyWhenVisible = true } = {}) {
  const store = new Store<RootXStoreState>({})
  const adapter = getMockedAdapter({
    relatedPrompts: { relatedPrompts: getRelatedPromptsStub(3) },
  })
  mount(
    {},
    {
      global: {
        plugins: [
          installNewXPlugin({
            store,
            adapter,
            initialXModules: [relatedPromptsXModule],
            xModules: {
              relatedPrompts: { config: { requestOnlyWhenVisible } },
            },
          }),
        ],
      },
    },
  )

  const listener = vi.fn()
  XPlugin.bus.on('RelatedPromptsRequestUpdated', true).subscribe(listener)

  return {
    listener,
    store,
    adapter,
    getRequests: () =>
      listener.mock.calls.map(([{ eventPayload }]) => eventPayload as RelatedPromptsRequest | null),
    async setQuery(query: string) {
      store.commit('x/relatedPrompts/setQuery', query)
      await settle()
    },
    async setVisible(isVisible: boolean) {
      await XPlugin.bus.emit('RelatedPromptsVisibilityChanged', isVisible)
      await settle()
    },
  }
}

describe('testing related prompts module emitters', () => {
  describe('when `requestOnlyWhenVisible` is disabled', () => {
    it('emits `RelatedPromptsRequestUpdated` whenever the request changes', async () => {
      const { listener, setQuery, getRequests } = render({ requestOnlyWhenVisible: false })

      await setQuery('milk')

      expect(listener).toHaveBeenCalledTimes(1)
      expect(listener).toHaveBeenCalledWith({
        eventPayload: expect.objectContaining({ query: 'milk' }),
        metadata: expect.objectContaining<Partial<WireMetadata>>({
          moduleName: 'relatedPrompts',
        }),
      })

      await setQuery('')
      expect(getRequests()).toEqual([expect.objectContaining({ query: 'milk' }), null])
    })

    it('does not emit the same request again when the visibility or the status changes', async () => {
      const { setQuery, setVisible, getRequests, adapter, store } = render({
        requestOnlyWhenVisible: false,
      })

      await setQuery('milk')
      await setVisible(true)
      await setVisible(false)
      store.commit('x/relatedPrompts/setStatus', 'loading')
      store.commit('x/relatedPrompts/setSelectedPrompt', 0)
      await setVisible(true)

      expect(getRequests()).toEqual([expect.objectContaining({ query: 'milk' })])
      expect(adapter.relatedPrompts).toHaveBeenCalledTimes(1)
    })
  })

  describe('when `requestOnlyWhenVisible` is enabled', () => {
    it('does not emit while the component is not visible', async () => {
      const { listener, setQuery, adapter } = render()

      await setQuery('milk')

      expect(listener).not.toHaveBeenCalled()
      expect(adapter.relatedPrompts).not.toHaveBeenCalled()
    })

    it('emits the request once the component becomes visible', async () => {
      const { setQuery, setVisible, getRequests, adapter, store } = render()

      await setQuery('milk')
      await setVisible(true)

      expect(getRequests()).toEqual([expect.objectContaining({ query: 'milk' })])
      expect(adapter.relatedPrompts).toHaveBeenCalledTimes(1)
      expect(store.state.x.relatedPrompts.lastRequest).toEqual(
        expect.objectContaining({ query: 'milk' }),
      )
    })

    it('does not emit when the component is hidden, keeping the related prompts', async () => {
      const { setQuery, setVisible, getRequests, store } = render()

      await setVisible(true)
      await setQuery('milk')
      await vi.waitFor(() => expect(store.state.x.relatedPrompts.status).toBe('success'))
      const relatedPrompts = store.state.x.relatedPrompts.relatedPrompts
      await setVisible(false)

      expect(getRequests()).toEqual([expect.objectContaining({ query: 'milk' })])
      expect(relatedPrompts).toHaveLength(3)
      expect(store.state.x.relatedPrompts.relatedPrompts).toEqual(relatedPrompts)
    })

    it('does not emit the same request again when it becomes visible again', async () => {
      const { setQuery, setVisible, getRequests, adapter } = render()

      await setVisible(true)
      await setQuery('milk')
      await setVisible(false)
      await setVisible(true)

      expect(getRequests()).toEqual([expect.objectContaining({ query: 'milk' })])
      expect(adapter.relatedPrompts).toHaveBeenCalledTimes(1)
    })

    it('emits the new request when the query changed while it was hidden', async () => {
      const { setQuery, setVisible, getRequests } = render()

      await setVisible(true)
      await setQuery('milk')
      await setVisible(false)
      await setQuery('chocolate')
      await setVisible(true)

      expect(getRequests()).toEqual([
        expect.objectContaining({ query: 'milk' }),
        expect.objectContaining({ query: 'chocolate' }),
      ])
    })

    it('does not emit when the params change to a new object with the same content', async () => {
      const { setQuery, setVisible, getRequests, store } = render()

      store.commit('x/relatedPrompts/setParams', { lang: 'en' })
      await setVisible(true)
      await setQuery('milk')
      store.commit('x/relatedPrompts/setParams', { lang: 'en' })
      await settle()

      expect(getRequests()).toEqual([expect.objectContaining({ query: 'milk' })])
    })

    it('emits the request while hidden when there is a selected related prompt', async () => {
      const { setQuery, getRequests, adapter, store } = render()

      store.commit('x/relatedPrompts/setSelectedPrompt', 0)
      await setQuery('milk')

      expect(getRequests()).toEqual([expect.objectContaining({ query: 'milk' })])
      expect(adapter.relatedPrompts).toHaveBeenCalledTimes(1)
    })

    it('does not emit the same request again when a related prompt is selected or deselected', async () => {
      const { setQuery, setVisible, getRequests, store } = render()

      await setVisible(true)
      await setQuery('milk')
      await setVisible(false)
      store.commit('x/relatedPrompts/setSelectedPrompt', 0)
      await settle()
      store.commit('x/relatedPrompts/setSelectedPrompt', 0)
      await settle()

      expect(getRequests()).toEqual([expect.objectContaining({ query: 'milk' })])
    })

    it('emits `null` when the query is cleared while it is visible', async () => {
      const { setQuery, setVisible, getRequests } = render()

      await setVisible(true)
      await setQuery('milk')
      await setQuery('')

      expect(getRequests()).toEqual([expect.objectContaining({ query: 'milk' }), null])
    })
  })
})

describe('testing related prompts module wiring', () => {
  it('sets the visibility when `RelatedPromptsVisibilityChanged` is emitted', async () => {
    const { setVisible, store } = render()

    await setVisible(true)
    expect(store.state.x.relatedPrompts.isVisible).toBe(true)

    await setVisible(false)
    expect(store.state.x.relatedPrompts.isVisible).toBe(false)
  })
})
