/*
 * Defines and creates the Pinia store of an XModule.
 *
 * TODO: temporary, until the Vuex to Pinia migration is finished (see issue #2210). The Pinia store
 * of each module stays, but the layer that adapts it to Vuex is removed: the `bridge` and the
 * `getterNames` of the descriptor, and the getters with the Vuex signature `(state, getters)`, which
 * will be written in the Pinia style. The `backend` indirection, which keeps Pinia out of the bundle
 * of the hosts without migrated modules, will be removed too if Pinia becomes a required dependency.
 * The descriptor itself may be replaced by a plain `defineStore`.
 */
import type { Dictionary } from '@empathyco/x-utils'
import type { Pinia } from 'pinia'
import type { XModuleName } from '../../x-modules/x-modules.types'
import { deepMerge } from '@empathyco/x-utils'
import { createPinia, defineStore, disposePinia, getActivePinia } from 'pinia'
import { hasInjectionContext } from 'vue'
import { isTestEnvironment } from '../../utils/is-development'

/**
 * Names of the Pinia actions that are exposed through Vuex. It can be an array of names, which are
 * exposed with the same name, or a dictionary where the key is the Vuex name and the value the name
 * of the Pinia action.
 *
 * @internal
 */
export type XStoreBridgeNames = string[] | Dictionary<string>

/**
 * Describes which Pinia actions are exposed as Vuex mutations (`commit`) and as Vuex actions
 * (`dispatch`).
 *
 * @internal
 */
export interface XStoreBridgeDefinition {
  mutations?: XStoreBridgeNames
  actions?: XStoreBridgeNames
}

/**
 * Normalized version of {@link XStoreBridgeDefinition}, where each Vuex name is mapped to its
 * Pinia action name.
 *
 * @internal
 */
export interface XStoreBridge {
  mutations: Dictionary<string>
  actions: Dictionary<string>
}

/**
 * Getters of the Pinia store of an {@link XModule}, with the Vuex signature.
 *
 * @internal
 */
export type XStoreGetters<State extends Dictionary = any> = Dictionary<
  (state: State, getters: any) => unknown
>

/**
 * Actions of the Pinia store of an {@link XModule}.
 *
 * @internal
 */
export type XStoreActions = Dictionary<(...args: any[]) => unknown>

/**
 * The `this` of the actions of the Pinia store of an {@link XModule}: its state, its getters, its
 * actions and the Pinia store API it uses.
 *
 * @internal
 */
export type XStoreThis<
  State extends Dictionary = any,
  Getters extends XStoreGetters<State> = XStoreGetters<State>,
  Actions extends XStoreActions = XStoreActions,
> = State & { readonly [Getter in keyof Getters]: ReturnType<Getters[Getter]> } & Actions & {
    $id: string
    $state: State
    $patch: ((partialState: Partial<State>) => void) & ((mutator: (state: State) => void) => void)
    $reset: () => void
  }

/**
 * Definition of the Pinia store of an {@link XModule}. It follows the Pinia option store style.
 * Getters receive the state and the getters of the same store, but never the root ones. Actions
 * receive the store as `this`, typed with its state, getters and actions. An action that returns
 * an expression that uses `this` needs an explicit return type, or TypeScript cannot infer the
 * actions and `this` falls back to the untyped store.
 *
 * @internal
 */
export interface XStoreDefinitionInput<
  State extends Dictionary = any,
  Getters extends XStoreGetters<State> = XStoreGetters<State>,
  Actions extends XStoreActions = XStoreActions,
> {
  state: () => State
  getters?: Getters
  actions?: Actions & ThisType<XStoreThis<State, Getters, Actions>>
  bridge?: XStoreBridgeDefinition
  /**
   * Releases the resources of the store that are not part of its state (requests in progress,
   * subscriptions…). It is called when the plugin disposes the store.
   */
  dispose?: (store: XStoreThis<State, Getters, Actions>) => void
}

/**
 * Pure descriptor of the Pinia store of an {@link XModule}. No Pinia store is created until
 * {@link useXStore} is called.
 *
 * @internal
 */
export interface XStoreDefinition<State extends Dictionary = any> {
  name: XModuleName
  id: string
  /** Names of the getters. */
  getterNames: string[]
  /**
   * The Pinia functions needed by the plugin. They are attached here so only the modules that have
   * a Pinia store bring Pinia to the bundle of the host.
   */
  backend: XStoreBackend
  state: () => State
  getters?: Dictionary<(state: State, getters: any) => unknown>
  actions?: Dictionary<(this: any, ...args: any[]) => unknown>
  bridge: XStoreBridge
  /** Releases the resources of the store that are not part of its state. */
  dispose?: (store: any) => void
}

/**
 * The Pinia functions used by the plugin.
 *
 * @internal
 */
export interface XStoreBackend {
  createPinia: () => Pinia
  disposePinia: (pinia: Pinia) => void
  useXStore: typeof useXStore
  resolvePinia: typeof resolveXStorePinia
}

/**
 * Alias for any {@link XStoreDefinition}.
 *
 * @internal
 */
export type AnyXStoreDefinition = XStoreDefinition

/**
 * Any Pinia store created from an {@link XStoreDefinition}.
 *
 * @internal
 */
export interface AnyPiniaStore {
  $id: string
  $state: Dictionary
  $reset: () => void
  $patch: (mutator: (state: Dictionary) => void) => void
  $dispose: () => void
  [getterOrAction: string]: unknown
}

/**
 * Options to customize the state of a Pinia store created with {@link useXStore}.
 *
 * @internal
 */
export interface UseXStoreOptions {
  /** Partial state that overrides the default one. */
  stateOverride?: Dictionary
  /** The config of the module. It is merged on top of the `config` property of the state. */
  config?: unknown
}

/**
 * Defines the Pinia store of an {@link XModule}. It does not create the store, it only returns a
 * descriptor that can be later used to create it with {@link useXStore}.
 *
 * @param name - The name of the {@link XModule}.
 * @param definition - The state, getters, actions, bridge and dispose hook of the store.
 * @returns The descriptor of the store.
 * @internal
 */
export function defineXStore<
  State extends Dictionary,
  Getters extends XStoreGetters<State> = XStoreGetters<State>,
  Actions extends XStoreActions = XStoreActions,
>(
  name: XModuleName,
  definition: XStoreDefinitionInput<State, Getters, Actions>,
): XStoreDefinition<State> {
  return {
    name,
    id: `x/${name}`,
    getterNames: Object.keys(definition.getters ?? {}),
    backend: { createPinia, disposePinia, useXStore, resolvePinia: resolveXStorePinia },
    state: definition.state,
    getters: definition.getters,
    actions: definition.actions,
    bridge: {
      mutations: normalizeBridgeNames(definition.bridge?.mutations),
      actions: normalizeBridgeNames(definition.bridge?.actions),
    },
    dispose: definition.dispose as XStoreDefinition<State>['dispose'],
  }
}

/**
 * Creates (or retrieves if it already exists) the Pinia store of the definition, using always the
 * Pinia instance passed. The state is recalculated every time Pinia asks for it, so `$reset` keeps
 * the customization.
 *
 * @param definition - The descriptor of the store.
 * @param pinia - The Pinia instance where the store lives. It does not need to be installed in an
 * app.
 * @param options - The state customization.
 * @returns The Pinia store.
 * @internal
 */
export function useXStore(
  definition: AnyXStoreDefinition,
  pinia: Pinia,
  { stateOverride, config }: UseXStoreOptions = {},
): AnyPiniaStore {
  const getters = Object.fromEntries(
    Object.entries(definition.getters ?? {}).map(([getterName, getter]) => [
      getterName,
      function (this: { $state: unknown }) {
        // Pinia gives the whole store as the state, so the `$state` is used to behave as Vuex.
        return getter(this.$state, this)
      },
    ]),
  )
  const useStore = defineStore(definition.id, {
    // eslint-disable-next-line ts/no-unsafe-return
    state: () => deepMerge(definition.state(), stateOverride, config ? { config } : {}),
    getters,
    actions: definition.actions,
  })
  return useStore(pinia) as unknown as AnyPiniaStore
}

/**
 * Gets the Pinia instance where {@link useXStore} creates the store for the given one. It is the
 * same one, except in tests (`NODE_ENV` is `test`) with an active testing Pinia (the one of
 * `createTestingPinia`, with the `_testing` flag): Pinia ignores the instance it receives and uses
 * the active one, so the stores of X end up in the testing Pinia. The active Pinia is only read
 * when it is safe: not in an injection context (it would inject the one of the app), and not
 * without `window` (Pinia logs an error when it is called without `window` outside of an
 * injection context). So the capture is not detected there, which is an approximation of what
 * Pinia does.
 *
 * @param pinia - The Pinia instance passed to {@link useXStore}, if there is one yet.
 * @returns The Pinia instance that owns the store, or `undefined` if there is none.
 * @internal
 */
function resolveXStorePinia(pinia?: Pinia): Pinia | undefined {
  if (!isTestEnvironment() || typeof window === 'undefined' || hasInjectionContext()) {
    return pinia
  }
  const activePinia = getActivePinia() as (Pinia & { _testing?: boolean }) | undefined
  return activePinia?._testing ? activePinia : pinia
}

/**
 * Normalizes the names of the bridge into a dictionary.
 *
 * @param names - The names as an array or as a dictionary.
 * @returns A dictionary where the key is the Vuex name, and the value the Pinia action name.
 * @internal
 */
function normalizeBridgeNames(names: XStoreBridgeNames = []): Dictionary<string> {
  return Array.isArray(names) ? Object.fromEntries(names.map(name => [name, name])) : { ...names }
}
