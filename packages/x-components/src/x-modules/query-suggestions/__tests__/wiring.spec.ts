import type { RootXStoreState } from '../../../store/store.types'
import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { Store } from 'vuex'
import {
  createQuerySuggestion,
  getQuerySuggestionsStub,
} from '../../../__stubs__/query-suggestions-stubs.factory'
import { getMockedAdapter, installNewXPlugin } from '../../../__tests__/utils'
import { XPlugin } from '../../../plugins/x-plugin'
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
 * Waits longer than the configured debounce, so the debounced wires are executed.
 */
async function waitForDebounce() {
  await new Promise(resolve => setTimeout(resolve, 50))
  await settle()
}

/**
 * Installs the query suggestions module with a mocked adapter.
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
            initialXModules: [querySuggestionsXModule],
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
    async emit(...[event, payload, metadata]: Parameters<typeof XPlugin.bus.emit>) {
      await XPlugin.bus.emit(event, payload, metadata)
      await settle()
    },
    /**
     * Emits a search box event with the search box query in its metadata, as the search input does.
     *
     * @param event - The search box event to emit.
     * @param query - The search box query.
     */
    async emitSearchBoxEvent(
      event: 'UserFocusedSearchBox' | 'UserClickedSearchBox',
      query: string,
    ) {
      await XPlugin.bus.emit(event, undefined, { moduleName: 'searchBox', query })
      await settle()
    },
  }
}

describe('testing query suggestions wiring', () => {
  it('does not request the suggestions when the user accepts a query', async () => {
    const { adapter, getQuery, emit } = render()

    await emit('UserAcceptedAQuery', 'milk')

    expect(getQuery()).toBe('')
    expect(adapter.querySuggestions).not.toHaveBeenCalled()
  })

  it.each(['UserFocusedSearchBox', 'UserClickedSearchBox'] as const)(
    'requests the suggestions for the search box query on `%s`',
    async event => {
      const { adapter, getQuery, emit, emitSearchBoxEvent } = render()

      await emit('UserAcceptedAQuery', 'milk')
      await emitSearchBoxEvent(event, 'milk')

      expect(getQuery()).toBe('milk')
      expect(adapter.querySuggestions).toHaveBeenCalledTimes(1)
      expect(adapter.querySuggestions).toHaveBeenCalledWith(
        expect.objectContaining({ query: 'milk' }),
      )
    },
  )

  it('does not request the suggestions again if the query has not changed', async () => {
    const { adapter, emitSearchBoxEvent } = render()

    await emitSearchBoxEvent('UserFocusedSearchBox', 'milk')
    await emitSearchBoxEvent('UserClickedSearchBox', 'milk')

    expect(adapter.querySuggestions).toHaveBeenCalledTimes(1)
  })

  it('ignores the search box events without a query in their metadata', async () => {
    const { adapter, getQuery, emit } = render()

    await emit('UserFocusedSearchBox', undefined)
    await emit('UserClickedSearchBox', undefined)

    expect(getQuery()).toBe('')
    expect(adapter.querySuggestions).not.toHaveBeenCalled()
  })

  it('still requests the suggestions while the user is typing', async () => {
    const { adapter, getQuery, emit } = render()

    await emit('UserIsTypingAQuery', 'mil')
    await waitForDebounce()

    expect(getQuery()).toBe('mil')
    expect(adapter.querySuggestions).toHaveBeenCalledWith(expect.objectContaining({ query: 'mil' }))
  })

  it('still requests the typed query when the search box accepts it while typing', async () => {
    const { adapter, getQuery, emit } = render()

    await emit('UserIsTypingAQuery', 'mil')
    await emit('UserAcceptedAQuery', 'mil')
    await waitForDebounce()

    expect(getQuery()).toBe('mil')
    expect(adapter.querySuggestions).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['UserSelectedASuggestion', createQuerySuggestion('milk')],
    ['UserBlurredSearchBox', undefined],
  ] as const)('cancels the pending typed query on `%s`', async (event, payload) => {
    const { adapter, getQuery, emit } = render()

    await emit('UserIsTypingAQuery', 'mil')
    await emit(event, payload)
    await waitForDebounce()

    expect(getQuery()).toBe('')
    expect(adapter.querySuggestions).not.toHaveBeenCalled()
  })

  it('does not request the typed query when the user presses Enter, until the search box is focused again', async () => {
    const { adapter, getQuery, emit, emitSearchBoxEvent } = render()

    await emit('UserIsTypingAQuery', 'milk')
    // The search input blurs itself when Enter is pressed.
    await emit('UserPressedEnterKey', 'milk')
    await emit('UserAcceptedAQuery', 'milk')
    await emit('UserBlurredSearchBox', undefined)
    await waitForDebounce()

    expect(getQuery()).toBe('')
    expect(adapter.querySuggestions).not.toHaveBeenCalled()

    await emitSearchBoxEvent('UserFocusedSearchBox', 'milk')

    expect(getQuery()).toBe('milk')
    expect(adapter.querySuggestions).toHaveBeenCalledTimes(1)
  })

  it('requests the selected suggestion query when the search box is focused again', async () => {
    const { adapter, getQuery, emit, emitSearchBoxEvent } = render()

    await emit('UserIsTypingAQuery', 'mil')
    await emit('UserSelectedASuggestion', createQuerySuggestion('milk'))
    await emit('UserAcceptedAQuery', 'milk')
    await waitForDebounce()
    await emitSearchBoxEvent('UserFocusedSearchBox', 'milk')

    expect(getQuery()).toBe('milk')
    expect(adapter.querySuggestions).toHaveBeenCalledTimes(1)
    expect(adapter.querySuggestions).toHaveBeenCalledWith(
      expect.objectContaining({ query: 'milk' }),
    )
  })
})
