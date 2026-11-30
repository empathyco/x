import type { RootXStoreState } from '../../../store/store.types'
import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { Store } from 'vuex'
import { getQuerySuggestionsStub } from '../../../__stubs__/query-suggestions-stubs.factory'
import { getMockedAdapter, installNewXPlugin } from '../../../__tests__/utils'
import { XPlugin } from '../../../plugins/x-plugin'
import { searchBoxXModule } from '../../search-box/x-module'
import { querySuggestionsXModule } from '../x-module'

/**
 * Flushes Vue ticks and pending promises so the bus events, wires, store emitters and fetch
 * actions settle.
 */
async function settle() {
  for (let i = 0; i < 4; i++) {
    await nextTick()
    await flushPromises()
  }
}

/**
 * Installs the query suggestions and search box modules with a mocked adapter.
 *
 * @returns The store, the mocked adapter and some helpers to emit events.
 */
function render() {
  const store = new Store<RootXStoreState>({})
  const adapter = getMockedAdapter({
    querySuggestions: { suggestions: getQuerySuggestionsStub('milk') },
  })
  mount(
    {},
    {
      global: {
        plugins: [
          installNewXPlugin({
            store,
            adapter,
            initialXModules: [searchBoxXModule, querySuggestionsXModule],
            xModules: { querySuggestions: { config: { debounceInMs: 10 } } },
          }),
        ],
      },
    },
  )

  return {
    store,
    adapter,
    getQuery: () => store.state.x.querySuggestions.query,
    async acceptQuery(query: string) {
      store.commit('x/searchBox/setQuery', query)
      await XPlugin.bus.emit('UserAcceptedAQuery', query)
      await settle()
    },
  }
}

describe('testing query suggestions wiring', () => {
  it('does not request the suggestions when the user accepts a query', async () => {
    const { adapter, getQuery, acceptQuery } = render()

    await acceptQuery('milk')

    expect(getQuery()).toBe('')
    expect(adapter.querySuggestions).not.toHaveBeenCalled()
  })

  it.each(['UserFocusedSearchBox', 'UserClickedSearchBox'] as const)(
    'requests the suggestions for the search-box query on `%s`',
    async event => {
      const { adapter, getQuery, acceptQuery } = render()

      await acceptQuery('milk')
      await XPlugin.bus.emit(event, undefined)
      await settle()

      expect(getQuery()).toBe('milk')
      expect(adapter.querySuggestions).toHaveBeenCalledTimes(1)
      expect(adapter.querySuggestions).toHaveBeenCalledWith(
        expect.objectContaining({ query: 'milk' }),
      )
    },
  )

  it('does not request the suggestions again if the search-box query has not changed', async () => {
    const { adapter, acceptQuery } = render()

    await acceptQuery('milk')
    await XPlugin.bus.emit('UserFocusedSearchBox', undefined)
    await settle()
    await XPlugin.bus.emit('UserClickedSearchBox', undefined)
    await settle()

    expect(adapter.querySuggestions).toHaveBeenCalledTimes(1)
  })

  it('cancels the pending typed query when the user accepts a query', async () => {
    const { adapter, getQuery, acceptQuery } = render()

    await XPlugin.bus.emit('UserIsTypingAQuery', 'mil')
    await acceptQuery('milk')
    await new Promise(resolve => setTimeout(resolve, 50))
    await settle()

    expect(getQuery()).toBe('')
    expect(adapter.querySuggestions).not.toHaveBeenCalled()
  })

  it('still requests the suggestions while the user is typing', async () => {
    const { adapter, getQuery } = render()

    await XPlugin.bus.emit('UserIsTypingAQuery', 'mil')
    await new Promise(resolve => setTimeout(resolve, 50))
    await settle()

    expect(getQuery()).toBe('mil')
    expect(adapter.querySuggestions).toHaveBeenCalledWith(expect.objectContaining({ query: 'mil' }))
  })
})
