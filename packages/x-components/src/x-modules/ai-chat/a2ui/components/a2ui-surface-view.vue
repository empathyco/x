<template>
  <!-- The wrapper receives the attributes (class...) of the surface. -->
  <div>
    <A2uiNode id="root" />
  </div>
</template>

<script setup lang="ts">
import type { PropType, Slot } from 'vue'
import type { AiChatUiClass } from '../../components/ui.types'
import type { A2uiCatalog } from '../catalog'
import type { A2uiSurface } from '../types'
import { provide } from 'vue'
import { A2UI_RENDER_CONTEXT } from '../context'
import A2uiNode from './a2ui-node.vue'

/**
 * Renders a surface of A2UI from its `root` component. It provides to the components of the
 * catalog the surface, the catalog and the slots.
 *
 * @internal
 */
const props = defineProps({
  surface: { type: Object as PropType<A2uiSurface>, required: true },
  catalog: { type: Object as PropType<A2uiCatalog>, required: true },
  /** The `#result` slot of the renderer, rendered by the `Result` components. */
  resultSlot: Function as PropType<Slot>,
  /** The classes that the components of the catalog add to their elements. */
  classes: { type: Object as PropType<{ result?: AiChatUiClass }>, default: () => ({}) },
})

// A getter, so the components always render with the last surface of the agent.
provide(A2UI_RENDER_CONTEXT, () => ({
  surface: props.surface,
  catalog: props.catalog,
  slots: { result: props.resultSlot },
  classes: props.classes,
}))
</script>
