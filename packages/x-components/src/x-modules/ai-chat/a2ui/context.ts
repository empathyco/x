import type { InjectionKey, Slot } from 'vue'
import type { AiChatUiClass } from '../components/ui.types'
import type { A2uiCatalog } from './catalog'
import type { A2uiSurface } from './types'

/**
 * Everything that the components of a surface need to render: the surface, the catalog, and the
 * slots and classes of the renderer.
 *
 * @internal
 */
export interface A2uiRenderContext {
  /** The surface being rendered. */
  surface: A2uiSurface
  /** The components that can be rendered. */
  catalog: A2uiCatalog
  /** The slots of the renderer that the components of the catalog use. */
  slots: { result?: Slot }
  /** The classes that the components of the catalog add to their elements. */
  classes: { result?: AiChatUiClass }
}

/**
 * Key to provide the {@link A2uiRenderContext} to the components of a surface.
 * The context is a getter, as the surface changes whenever the agent sends an operation.
 *
 * @internal
 */
export const A2UI_RENDER_CONTEXT: InjectionKey<() => A2uiRenderContext> =
  Symbol('aiChatA2uiRenderContext')
