import type { PropType } from 'vue'
import type { A2uiCatalog } from '../catalog'
import type { A2uiSurface } from '../types'
import { defineComponent, h, provide, useSlots } from 'vue'
import { A2UI_RENDER_CONTEXT } from '../context'
import { A2uiNode } from './a2ui-node'

/**
 * Renders a surface of A2UI from its `root` component. It provides to the components of the
 * catalog the surface, the catalog and the slots.
 *
 * @internal
 */
export const A2uiSurfaceView = defineComponent({
  name: 'AiChatA2uiSurfaceView',
  props: {
    surface: { type: Object as PropType<A2uiSurface>, required: true },
    catalog: { type: Object as PropType<A2uiCatalog>, required: true },
    /** The classes that the components of the catalog add to their elements. */
    classes: { type: Object as PropType<{ result?: unknown }>, default: () => ({}) },
  },
  setup(props) {
    const slots = useSlots()
    // A getter, so the components always render with the last surface of the agent.
    provide(A2UI_RENDER_CONTEXT, () => ({
      surface: props.surface,
      catalog: props.catalog,
      slots,
      classes: props.classes,
    }))

    // The wrapper receives the attributes (class...) of the surface.
    return () => h('div', [h(A2uiNode, { id: 'root' })])
  },
})
