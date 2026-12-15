import type { RootXStoreState } from '../../../store/store.types'
import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { Store } from 'vuex'
import { getRelatedPromptsStub } from '../../../__stubs__/related-prompts-stubs.factory'
import { createRelatedTagStub } from '../../../__stubs__/related-tags-stubs.factory'
import { getSearchResponseStub } from '../../../__stubs__/search-response-stubs.factory'
import { getMockedAdapter, installNewXPlugin } from '../../../__tests__/utils'
import { XPlugin } from '../../../plugins/x-plugin'
import { searchXModule } from '../../search/x-module'
import { relatedPromptsXModule } from '../x-module'

/**
 * Flushes Vue ticks, pending promises and timers (the mocked adapter responds in a timeout) so the
 * bus events, wires, store emitters and fetch actions settle.
 */
async function settle() {
  for (let i = 0; i < 4; i++) {
    await nextTick()
    await flushPromises()
    await new Promise(resolve => setTimeout(resolve))
  }
}

/**
 * Installs the related prompts and search modules with a mocked adapter and
 * `requestOnlyWhenVisible` enabled.
 *
 * @remarks
 * It is a separate file from `wiring.spec.ts` because importing the search module registers it.
 *
 * @returns The store, the mocked adapter and some helpers to emit events.
 */
function render() {
  const store = new Store<RootXStoreState>({})
  const adapter = getMockedAdapter({
    relatedPrompts: { relatedPrompts: getRelatedPromptsStub(3) },
    search: getSearchResponseStub(),
  })
  mount(
    {},
    {
      global: {
        plugins: [
          installNewXPlugin({
            store,
            adapter,
            initialXModules: [relatedPromptsXModule, searchXModule],
            xModules: { relatedPrompts: { config: { requestOnlyWhenVisible: true } } },
          }),
        ],
      },
    },
  )

  return {
    adapter,
    getState: () => store.state.x.relatedPrompts,
    async emit(...[event, payload, metadata]: Parameters<typeof XPlugin.bus.emit>) {
      await XPlugin.bus.emit(event, payload, metadata)
      await settle()
    },
    /**
     * Simulates the `RelatedPromptsTagList` reporting its visibility, as it does when it enters or
     * leaves the viewport, or when it confirms it is still visible after a search response.
     *
     * @param isVisible - Whether the component is visible.
     */
    async setVisible(isVisible: boolean) {
      await XPlugin.bus.emit('RelatedPromptsVisibilityChanged', isVisible)
      await settle()
    },
  }
}

describe('testing related prompts wiring with the search module', () => {
  describe('when `requestOnlyWhenVisible` is enabled', () => {
    it('requests the related prompts of a new query only when visible after the search response', async () => {
      const { adapter, getState, emit, setVisible } = render()

      await setVisible(true)
      await emit('UserAcceptedAQuery', 'milk')

      // The component was visible with the previous search, so it is not visible until confirmed.
      expect(getState().isVisible).toBe(false)
      expect(adapter.relatedPrompts).not.toHaveBeenCalled()

      await setVisible(true)

      expect(adapter.relatedPrompts).toHaveBeenCalledTimes(1)
      expect(adapter.relatedPrompts).toHaveBeenLastCalledWith(
        expect.objectContaining({ query: 'milk' }),
      )
    })

    it('requests the related prompts with new related tags only when visible after the search response', async () => {
      const { adapter, getState, emit, setVisible } = render()

      await emit('UserAcceptedAQuery', 'milk')
      await setVisible(true)
      expect(adapter.relatedPrompts).toHaveBeenCalledTimes(1)

      await emit('SelectedRelatedTagsChanged', [createRelatedTagStub('milk whole', 'whole')])

      expect(getState().isVisible).toBe(false)
      expect(adapter.relatedPrompts).toHaveBeenCalledTimes(1)

      await setVisible(true)

      expect(adapter.relatedPrompts).toHaveBeenCalledTimes(2)
      expect(adapter.relatedPrompts).toHaveBeenLastCalledWith(
        expect.objectContaining({ query: 'milk whole' }),
      )
    })

    it('keeps the component visible when the same query is accepted again', async () => {
      const { adapter, getState, emit, setVisible } = render()

      await emit('UserAcceptedAQuery', 'milk')
      await setVisible(true)
      await emit('UserAcceptedAQuery', 'milk')

      expect(getState().isVisible).toBe(true)
      expect(adapter.relatedPrompts).toHaveBeenCalledTimes(1)
    })
  })
})
