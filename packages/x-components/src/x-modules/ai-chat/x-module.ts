import type { XModule } from '../x-modules.types'
import type { AiChatXStoreModule } from './store/types'
import { XPlugin } from '../../plugins'
import { aiChatEmitters } from './store/emitters'
import { aiChatXStoreModule } from './store/module'
import { aiChatXStore } from './store/pinia-store'
import { aiChatWiring } from './wiring'

/**
 * AiChat {@link XModule} alias.
 *
 * @public
 */
export type AiChatXModule = XModule<AiChatXStoreModule>

/**
 * AI chat {@link XModule} implementation. This module is auto-registered as soon as you import any
 * component from the `AI chat` entry point.
 *
 * The module uses a Pinia store, exposed through the Vuex store by the coexistence layer (see
 * issue #2210). The Vuex `storeModule` is the fallback, used when the host overrides the getters,
 * mutations or actions of the module through `__PRIVATE__xModules`.
 *
 * @remarks Pinia is an optional peer dependency of X Components, but this module imports it, so
 * the projects that import the `AI chat` entry point must have `pinia` installed.
 *
 * @public
 */
export const aiChatXModule: AiChatXModule = {
  name: 'aiChat',
  storeModule: aiChatXStoreModule,
  piniaStore: aiChatXStore,
  storeEmitters: aiChatEmitters,
  wiring: aiChatWiring,
}

XPlugin.registerXModule(aiChatXModule)
