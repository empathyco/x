/*
 * Decides if the namespaced commits and dispatches of the wires (`x/<module>/<name>`) are executed
 * in the Pinia store of the module, or in the Vuex store, as they have always been.
 *
 * TODO: temporary, until the Vuex to Pinia migration is finished (see issue #2210). Once every
 * module uses Pinia, the wires will execute on it directly, and this router and the Vuex fallback
 * will be removed.
 */
import type { Dictionary } from '@empathyco/x-utils'
import type { Store } from 'vuex'
import type { XModuleName } from '../x-modules/x-modules.types'

/**
 * Route that sends the namespaced commits and dispatches of a module to its Pinia store.
 *
 * @internal
 */
export interface PiniaRoute {
  /** The Pinia store. */
  store: Dictionary
  /** Vuex mutation names, mapped to the Pinia action to execute. */
  mutations: Dictionary<string>
  /** Vuex action names, mapped to the Pinia action to execute. */
  actions: Dictionary<string>
}

/**
 * Executes a Pinia action with a payload.
 *
 * @internal
 */
export type PiniaExecutor = (payload?: unknown) => unknown

/*
 * The routes are scoped by Vuex store, so a route registered by a plugin never affects any other
 * store. Wires that go through the router skip the Vuex `subscribe` and `subscribeAction`
 * subscribers, so the changes made by the wires of a module with a Pinia store (for example
 * `device`) do not notify them. The state still changes and `store.watch` still reacts. Raw
 * commits and dispatches of the host do notify the subscribers. This must be reviewed before a
 * module has Pinia as its only store.
 *
 * The executor of a wire is resolved when the wire is created. If the wire is created before the
 * route of its module is registered, it falls back to `store.commit`/`store.dispatch`, which reach
 * the same Pinia action through the Vuex bridge.
 *
 * It can only import types. Importing the plugin from here creates a circular dependency that
 * breaks the build.
 */
const routes = new WeakMap<Store<any>, Map<XModuleName, PiniaRoute>>()

/**
 * Registers the route of a module with a Pinia store.
 *
 * @param store - The Vuex store the route belongs to.
 * @param name - The name of the module.
 * @param route - The route to its Pinia store.
 * @internal
 */
export function setPiniaStoreRoute(store: Store<any>, name: XModuleName, route: PiniaRoute): void {
  const storeRoutes = routes.get(store) ?? new Map<XModuleName, PiniaRoute>()
  storeRoutes.set(name, route)
  routes.set(store, storeRoutes)
}

/**
 * Removes all the routes of a store.
 *
 * @param store - The Vuex store.
 * @internal
 */
export function clearStoreRoutes(store: Store<any>): void {
  routes.delete(store)
}

/**
 * Gets the backend of a module.
 *
 * @param store - The Vuex store.
 * @param name - The name of the module.
 * @returns `pinia` if the module has a registered route, `vuex` otherwise.
 * @internal
 */
export function getStoreBackend(store: Store<any>, name: XModuleName): 'vuex' | 'pinia' {
  return routes.get(store)?.has(name) ? 'pinia' : 'vuex'
}

/**
 * Gets the function that executes a namespaced Vuex path on the Pinia store of its module.
 *
 * @param store - The Vuex store.
 * @param type - Whether the path is a `commit` or a `dispatch`.
 * @param path - The full Vuex path. I.e. `x/searchBox/setQuery`.
 * @returns The executor, or `undefined` if the path must go through Vuex.
 * @internal
 */
export function getPiniaExecutor(
  store: Store<any>,
  type: 'commit' | 'dispatch',
  path: string,
): ((payload?: unknown) => unknown) | undefined {
  const storeRoutes = routes.get(store)
  if (!storeRoutes) {
    return undefined
  }
  const [root, name, ...rest] = path.split('/')
  const route = root === 'x' ? storeRoutes.get(name as XModuleName) : undefined
  const actionName = route?.[type === 'commit' ? 'mutations' : 'actions'][rest.join('/')]
  if (!route || !actionName) {
    return undefined
  }
  const execute = (payload?: unknown) => (route.store[actionName] as PiniaExecutor)(payload)
  return type === 'commit'
    ? payload => {
        execute(payload)
      }
    : // Not `async` on purpose: like Vuex, the errors thrown by the action are propagated synchronously.
      // eslint-disable-next-line ts/promise-function-async
      payload => Promise.resolve(execute(payload))
}
