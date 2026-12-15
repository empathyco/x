import type { RootXStoreState } from '../../../store/store.types'
import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { Store } from 'vuex'
import { getNextQueriesStub } from '../../../__stubs__/next-queries-stubs.factory'
import { createRelatedTagStub } from '../../../__stubs__/related-tags-stubs.factory'
import { getMockedAdapter, installNewXPlugin } from '../../../__tests__/utils'
import { XPlugin } from '../../../plugins/x-plugin'
import { nextQueriesXModule } from '../x-module'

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
 * Installs the next queries module with a mocked adapter.
 *
 * @param options - The rendering options.
 * @param options.requestOnlyWhenVisible - The value of the module config flag.
 * @returns The store, the mocked adapter and some helpers to emit events.
 */
function render({ requestOnlyWhenVisible = true } = {}) {
  const store = new Store<RootXStoreState>({})
  const adapter = getMockedAdapter({
    nextQueries: { nextQueries: getNextQueriesStub(3) },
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
            xModules: { nextQueries: { config: { requestOnlyWhenVisible } } },
          }),
        ],
      },
    },
  )

  return {
    adapter,
    getState: () => store.state.x.nextQueries,
    async emit(...[event, payload, metadata]: Parameters<typeof XPlugin.bus.emit>) {
      await XPlugin.bus.emit(event, payload, metadata)
      await settle()
    },
  }
}

describe('testing next queries wiring', () => {
  describe('when `requestOnlyWhenVisible` is enabled', () => {
    it('keeps the next queries of the module query when a query is accepted', async () => {
      const { adapter, getState, emit } = render()

      await emit('NextQueriesPlaceholderVisible', 'milk')
      expect(getState().nextQueries).toHaveLength(3)

      await emit('UserAcceptedAQuery', 'bread')

      // The next queries still belong to the module query, which is not changed.
      expect(getState().query).toBe('milk')
      expect(getState().nextQueries).toHaveLength(3)
      expect(adapter.nextQueries).toHaveBeenCalledTimes(1)

      await emit('NextQueriesPlaceholderVisible', 'bread')

      expect(getState().query).toBe('bread')
      expect(adapter.nextQueries).toHaveBeenCalledTimes(2)
      expect(adapter.nextQueries).toHaveBeenLastCalledWith(
        expect.objectContaining({ query: 'bread' }),
      )
    })

    it('requests the next queries with the new related tags only when the placeholder is visible', async () => {
      const { adapter, getState, emit } = render()

      await emit('NextQueriesPlaceholderVisible', 'milk')
      await emit('UserAcceptedAQuery', 'bread')
      await emit('SelectedRelatedTagsChanged', [createRelatedTagStub('bread whole', 'whole')])

      // The module query belonged to the previous search, so it is reset instead of requesting the
      // next queries of 'milk whole'.
      expect(getState().query).toBe('')
      expect(getState().nextQueries).toHaveLength(0)
      expect(adapter.nextQueries).toHaveBeenCalledTimes(1)

      await emit('NextQueriesPlaceholderVisible', 'bread')

      expect(adapter.nextQueries).toHaveBeenCalledTimes(2)
      expect(adapter.nextQueries).toHaveBeenLastCalledWith(
        expect.objectContaining({ query: 'bread whole' }),
      )
    })
  })

  describe('when `requestOnlyWhenVisible` is disabled', () => {
    it('requests the next queries of the accepted query', async () => {
      const { adapter, getState, emit } = render({ requestOnlyWhenVisible: false })

      await emit('UserAcceptedAQuery', 'milk')

      expect(getState().query).toBe('milk')
      expect(getState().nextQueries).toHaveLength(3)
      expect(adapter.nextQueries).toHaveBeenCalledWith(expect.objectContaining({ query: 'milk' }))
    })

    it('requests the next queries with the related tags as soon as they change', async () => {
      const { adapter, getState, emit } = render({ requestOnlyWhenVisible: false })

      await emit('UserAcceptedAQuery', 'milk')
      await emit('SelectedRelatedTagsChanged', [createRelatedTagStub('milk whole', 'whole')])

      expect(getState().query).toBe('milk')
      expect(adapter.nextQueries).toHaveBeenLastCalledWith(
        expect.objectContaining({ query: 'milk whole' }),
      )
    })
  })
})
