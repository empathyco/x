<template>
  <div
    v-if="mappedResult && resultSlot"
    class="x-ai-chat-a2ui-result"
    :class="getContext?.().classes.result"
    data-test="a2ui-result"
  >
    <RenderSlot :render="resultSlot" :scope="{ result: mappedResult }" />
  </div>
</template>

<script setup lang="ts">
import type { PlatformResultSource } from '@empathyco/x-adapter-platform'
import type { PropType, Slot } from 'vue'
import { aiChatResultSchema } from '@empathyco/x-adapter-platform'
import { computed, inject } from 'vue'
import { warnAiChat } from '../../log'
import { A2UI_RENDER_CONTEXT } from '../context'

/**
 * The `Result` component of the A2UI catalog. It maps the `result` of the node (an item of the
 * search API) with the schema of the AI chat result (so the overrides of the project apply), and
 * renders the `#result` slot of the surface with it.
 *
 * @internal
 */
defineOptions({
  name: 'AiChatA2uiResult',
  // The attributes come from the agent, so they never go to the element of the component.
  inheritAttrs: false,
})

const props = defineProps({
  /** The result of the search API (an item of the `catalog.content`). */
  result: Object as PropType<PlatformResultSource>,
})

const getContext = inject(A2UI_RENDER_CONTEXT)

/** Renders a slot function of the surface, that is not a slot of this component. */
const RenderSlot = (renderProps: { render: Slot; scope: Record<string, unknown> }) =>
  renderProps.render(renderProps.scope)

const resultSlot = computed(() => getContext?.().slots.result)

const mappedResult = computed(() => {
  if (typeof props.result?.__id !== 'string') {
    warnAiChat('A Result of A2UI has no `result`, or its `result` has no `__id`.', props.result)
    return undefined
  }
  return aiChatResultSchema.parse(props.result, {})
})
</script>
