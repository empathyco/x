import type { AnyXModule } from '../../../x-modules/x-modules.types'
import { expect } from 'vitest'
import { defineXStore } from '../define-x-store'

export interface FixtureState {
  query: string
  params: Record<string, string>
  config: { section: string }
}

/**
 * Creates the initial state of the fictitious module used in the tests.
 *
 * @returns The initial state.
 */
export function createFixtureState(): FixtureState {
  return { query: '', params: {}, config: { section: 'section-a' } }
}

/**
 * Creates the Pinia store definition of the fictitious module used in the tests.
 *
 * @returns The Pinia store definition.
 */
export function createFixturePiniaStore() {
  return defineXStore('searchBox', {
    state: createFixtureState,
    getters: {
      upperQuery: state => state.query.toUpperCase(),
    },
    actions: {
      setQuery(query: string) {
        this.query = query
      },
      async fetchSomething() {
        this.query = 'fetched'
        return Promise.resolve('done-1')
      },
    },
    bridge: { mutations: ['setQuery'], actions: ['fetchSomething'] },
  })
}

/**
 * Creates the fictitious module used in the tests. Its Vuex store module is equivalent to the
 * Pinia store definition.
 *
 * @param withPinia - Whether the module has a Pinia store or not.
 * @returns The module.
 */
export function createFixtureXModule(withPinia: boolean): AnyXModule {
  return {
    name: 'searchBox',
    wiring: {},
    storeEmitters: {
      SearchBoxQueryChanged: state => (state as FixtureState).query,
    },
    storeModule: {
      state: createFixtureState,
      getters: {
        upperQuery: (state: FixtureState) => state.query.toUpperCase(),
      },
      mutations: {
        setQuery(state: FixtureState, query: string) {
          state.query = query
        },
      },
      actions: {
        async fetchSomething({ commit }: { commit: (type: string, payload: string) => void }) {
          commit('setQuery', 'fetched')
          return Promise.resolve('done-1')
        },
      },
    },
    ...(withPinia ? { piniaStore: createFixturePiniaStore() } : {}),
  } as AnyXModule
}

/**
 * Checks that the Pinia store of an {@link XModule} exposes the same state, getters, mutations
 * and actions as its Vuex store module, so the Vuex API of the module does not change.
 *
 * @param xModule - The module to check. It must have a Pinia store.
 */
export function expectPiniaStoreMatchesStoreModule(xModule: AnyXModule): void {
  const { piniaStore, storeModule, name } = xModule
  expect(piniaStore).toBeDefined()
  expect(piniaStore!.name).toBe(name)
  expect(piniaStore!.id).toBe(`x/${name}`)
  expect([...piniaStore!.getterNames].sort()).toEqual(Object.keys(storeModule.getters).sort())
  expect(Object.keys(piniaStore!.bridge.mutations).sort()).toEqual(
    Object.keys(storeModule.mutations).sort(),
  )
  expect(Object.keys(piniaStore!.bridge.actions).sort()).toEqual(
    Object.keys(storeModule.actions).sort(),
  )
  const piniaActions = Object.keys(piniaStore!.actions ?? {})
  Object.values({ ...piniaStore!.bridge.mutations, ...piniaStore!.bridge.actions }).forEach(
    target => {
      expect(piniaActions).toContain(target)
    },
  )
  expect(normalizeGeneratedIds(piniaStore!.state())).toEqual(
    normalizeGeneratedIds(storeModule.state()),
  )
  // A heuristic: the Pinia getters only receive the state and the getters of their own store,
  // never the root. It does not detect getters with rest or default parameters.
  Object.values(storeModule.getters).forEach(getter => {
    expect(getter.length).toBeLessThanOrEqual(2)
  })
}

/**
 * Replaces the generated UUIDs of a state, so two initial states can be compared.
 *
 * @param state - The state to normalize.
 * @returns A copy of the state without the generated ids.
 */
function normalizeGeneratedIds(state: unknown): unknown {
  return JSON.parse(
    JSON.stringify(state, (_key, value: unknown) =>
      typeof value === 'string' && /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(value)
        ? '<uuid>'
        : value,
    ),
  )
}
