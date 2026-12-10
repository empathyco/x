<template>
  <div class="x-ai-chat-a2ui" :class="ui?.root" data-test="a2ui">
    <A2uiSurfaceView
      v-for="surface in surfaces"
      :key="surface.surfaceId"
      class="x-ai-chat-a2ui-surface"
      :class="ui?.surface"
      :surface="surface"
      :catalog="mergedCatalog"
      :classes="{ result: ui?.result }"
      :result-slot="$slots.result"
      data-test="a2ui-surface"
    />
  </div>
</template>

<script setup lang="ts">
import type { Result } from '@empathyco/x-types'
import type { PropType, VNode } from 'vue'
import type { A2uiCatalog } from '../a2ui/catalog'
import type { AiChatA2uiSurfaceUi } from './ui.types'
import { computed } from 'vue'
import { AI_CHAT_A2UI_CATALOG_ID, aiChatA2uiCatalog } from '../a2ui/catalog'
import A2uiSurfaceView from '../a2ui/components/a2ui-surface-view.vue'
import { processA2uiOperations } from '../a2ui/processor'
import { warnAiChat } from '../log'

/**
 * Renders the A2UI surfaces of the operations that the agent sends in an activity message.
 *
 * The nodes of a surface are rendered with the components of the catalog. By default it only has
 * `Result`, that renders the `#result` slot, and the project can add more components to it. A node
 * that is not in the catalog, or that fails, renders nothing, so the content of the agent never
 * breaks the chat. Those cases are logged in development.
 *
 * @public
 */
defineOptions({ name: 'AiChatA2uiSurface' })

const props = defineProps({
  /**
   * The A2UI operations of the agent, in order. Use `getA2uiOperations` to get them from an
   * activity message. The surfaces are rebuilt whenever they change.
   */
  operations: {
    type: Array as PropType<readonly unknown[]>,
    required: true,
  },
  /** The components to add to the default catalog (or to replace its ones). */
  catalog: Object as PropType<A2uiCatalog>,
  /**
   * Identifier of the catalog of the surfaces to render. The surfaces that the agent creates with
   * another catalog are ignored.
   */
  catalogId: {
    type: String,
    default: AI_CHAT_A2UI_CATALOG_ID,
  },
  /** The classes to add to the elements of the component. */
  ui: Object as PropType<AiChatA2uiSurfaceUi>,
})

defineSlots<{
  /**
   * The card of each product of the agent (a `Result` node): use the result card of the project.
   *
   * @param props - The `result`, mapped with the AI chat result schema of the adapter.
   */
  result?: (props: { result: Result }) => VNode[]
}>()

const mergedCatalog = computed<A2uiCatalog>(() => ({
  ...aiChatA2uiCatalog,
  ...props.catalog,
}))

const surfaces = computed(() =>
  [...processA2uiOperations(props.operations).values()].filter(surface => {
    const isRenderable = surface.catalogId === props.catalogId
    if (!isRenderable) {
      warnAiChat(
        `Ignoring the surface "${surface.surfaceId}" of the catalog "${surface.catalogId}": ` +
          `the catalog is "${props.catalogId}".`,
      )
    }
    return isRenderable
  }),
)
</script>
