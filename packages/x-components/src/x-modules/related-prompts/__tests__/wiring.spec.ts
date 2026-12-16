import type { RelatedPromptsResponse } from '@empathyco/x-types'
import type { RootXStoreState } from '../../../store/store.types'
import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { Store } from 'vuex'
import { getRelatedPromptsStub } from '../../../__stubs__/related-prompts-stubs.factory'
import { getMockedAdapter, installNewXPlugin } from '../../../__tests__/utils'
import { XPlugin } from '../../../plugins/x-plugin'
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
 * Installs the related prompts module with a mocked adapter.
 *
 * @param options - The rendering options.
 * @param options.requestOnlyWhenVisible - The value of the module config flag.
 * @returns The store, the mocked adapter and some helpers to emit events.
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
            xModules: { relatedPrompts: { config: { requestOnlyWhenVisible } } },
          }),
        ],
      },
    },
  )

  return {
    store,
    adapter,
    getState: () => store.state.x.relatedPrompts,
    async emit(...[event, payload, metadata]: Parameters<typeof XPlugin.bus.emit>) {
      await XPlugin.bus.emit(event, payload, metadata)
      await settle()
    },
    async setVisible(isVisible: boolean) {
      await XPlugin.bus.emit('RelatedPromptsVisibilityChanged', isVisible)
      await settle()
    },
    /**
     * Makes the next related prompts request pending until the returned function is called.
     *
     * @returns A function that resolves the pending request with the given related prompts.
     */
    delayNextResponse() {
      let resolveResponse!: (response: RelatedPromptsResponse) => void
      adapter.relatedPrompts.mockImplementationOnce(
        async () =>
          new Promise<RelatedPromptsResponse>(resolve => {
            resolveResponse = resolve
          }),
      )
      return async (response: RelatedPromptsResponse) => {
        resolveResponse(response)
        await settle()
      }
    },
  }
}

describe('testing related prompts wiring', () => {
  describe('when `requestOnlyWhenVisible` is enabled', () => {
    it.each([
      ['UserAcceptedAQuery', 'bread'],
      ['UserAcceptedAQueryPreview', { query: 'bread' }],
    ] as const)(
      'resets the related prompts of the previous query on `%s`',
      async (event, payload) => {
        const { adapter, getState, emit, setVisible } = render()

        await setVisible(true)
        await emit('UserAcceptedAQuery', 'milk')
        expect(getState().relatedPrompts).toHaveLength(3)

        await setVisible(false)
        await emit(event, payload)

        expect(getState().query).toBe('bread')
        expect(getState().relatedPrompts).toHaveLength(0)
        expect(adapter.relatedPrompts).toHaveBeenCalledTimes(1)

        await setVisible(true)

        expect(adapter.relatedPrompts).toHaveBeenCalledTimes(2)
        expect(adapter.relatedPrompts).toHaveBeenLastCalledWith(
          expect.objectContaining({ query: 'bread' }),
        )
        expect(getState().relatedPrompts).toHaveLength(3)
      },
    )

    it.each(['milk', ' milk '])(
      'keeps the related prompts when the same query is accepted again (`%s`)',
      async query => {
        const { adapter, getState, emit, setVisible } = render()

        await setVisible(true)
        await emit('UserAcceptedAQuery', 'milk')
        await setVisible(false)
        await emit('UserAcceptedAQuery', query)

        expect(getState().relatedPrompts).toHaveLength(3)

        await setVisible(true)

        expect(adapter.relatedPrompts).toHaveBeenCalledTimes(1)
        expect(getState().relatedPrompts).toHaveLength(3)
      },
    )

    it('requests again the related prompts of a query accepted back after a not requested one', async () => {
      const { adapter, getState, emit, setVisible } = render()

      await setVisible(true)
      await emit('UserAcceptedAQuery', 'milk')
      await setVisible(false)
      await emit('UserAcceptedAQuery', 'bread')
      await emit('UserAcceptedAQuery', 'milk')

      expect(adapter.relatedPrompts).toHaveBeenCalledTimes(1)
      expect(getState().lastRequest).toBeNull()

      await setVisible(true)

      expect(adapter.relatedPrompts).toHaveBeenCalledTimes(2)
      expect(adapter.relatedPrompts).toHaveBeenLastCalledWith(
        expect.objectContaining({ query: 'milk' }),
      )
      expect(getState().relatedPrompts).toHaveLength(3)
    })

    it('does not save the related prompts of a pending request of the previous query', async () => {
      const { getState, emit, setVisible, delayNextResponse } = render()
      const resolveResponse = delayNextResponse()

      await setVisible(true)
      await emit('UserAcceptedAQuery', 'milk')
      expect(getState().status).toBe('loading')

      await setVisible(false)
      await emit('UserAcceptedAQuery', 'bread')
      await resolveResponse({ relatedPrompts: getRelatedPromptsStub(2) })

      expect(getState().relatedPrompts).toHaveLength(0)
    })
  })

  describe('when `requestOnlyWhenVisible` is enabled and the search module is not registered', () => {
    it('requests the related prompts of a new query as soon as it is accepted if visible', async () => {
      const { adapter, getState, emit, setVisible } = render()

      await setVisible(true)
      await emit('UserAcceptedAQuery', 'milk')

      expect(getState().isVisible).toBe(true)
      expect(adapter.relatedPrompts).toHaveBeenCalledWith(
        expect.objectContaining({ query: 'milk' }),
      )
    })
  })

  describe('when `requestOnlyWhenVisible` is disabled', () => {
    it('keeps the related prompts of the previous query while the new ones are loading', async () => {
      const { adapter, getState, emit, delayNextResponse } = render({
        requestOnlyWhenVisible: false,
      })

      await emit('UserAcceptedAQuery', 'milk')
      expect(getState().relatedPrompts).toHaveLength(3)

      const resolveResponse = delayNextResponse()
      await emit('UserAcceptedAQuery', 'bread')

      expect(getState().status).toBe('loading')
      expect(getState().relatedPrompts).toHaveLength(3)

      await resolveResponse({ relatedPrompts: getRelatedPromptsStub(2) })

      expect(adapter.relatedPrompts).toHaveBeenCalledTimes(2)
      expect(getState().relatedPrompts).toHaveLength(2)
    })
  })
})
