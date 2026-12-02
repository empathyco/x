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
      data-test="a2ui-surface"
    >
      <template v-if="$slots.result" #result="{ result }">
        <slot name="result" :result="result" />
      </template>
    </A2uiSurfaceView>
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue'
import type { A2uiCatalog } from '../a2ui/catalog'
import type { AiChatA2uiSurfaceUi } from './ui.types'
import { computed, defineComponent } from 'vue'
import { AI_CHAT_A2UI_CATALOG_ID, aiChatA2uiCatalog } from '../a2ui/catalog'
import { A2uiSurfaceView } from '../a2ui/components/a2ui-surface-view'
import { warnA2ui } from '../a2ui/log'
import { processA2uiOperations } from '../a2ui/processor'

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
export default defineComponent({
  name: 'AiChatA2uiSurface',
  components: { A2uiSurfaceView },
  props: {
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
  },
  setup(props) {
    const mergedCatalog = computed<A2uiCatalog>(() => ({
      ...aiChatA2uiCatalog,
      ...props.catalog,
    }))

    const surfaces = computed(() =>
      [...processA2uiOperations(props.operations).values()].filter(surface => {
        const isRenderable = surface.catalogId === props.catalogId
        if (!isRenderable) {
          warnA2ui(
            `Ignoring the surface "${surface.surfaceId}" of the catalog "${surface.catalogId}": ` +
              `the catalog is "${props.catalogId}".`,
          )
        }
        return isRenderable
      }),
    )

    return { mergedCatalog, surfaces }
  },
})
</script>
