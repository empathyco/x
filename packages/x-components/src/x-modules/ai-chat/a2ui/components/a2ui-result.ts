import type { PlatformResultSource } from '@empathyco/x-adapter-platform'
import type { PropType } from 'vue'
import { aiChatResultSchema } from '@empathyco/x-adapter-platform'
import { computed, defineComponent, h, inject } from 'vue'
import { A2UI_RENDER_CONTEXT } from '../context'
import { warnA2ui } from '../log'

/**
 * The `Result` component of the A2UI catalog. It maps the `result` of the node (an item of the
 * search API) with the schema of the AI chat result (so the overrides of the project apply), and renders the `#result`
 * slot of the surface with it.
 *
 * @internal
 */
export const A2uiResult = defineComponent({
  name: 'AiChatA2uiResult',
  // The attributes come from the agent, so they never go to the element of the component.
  inheritAttrs: false,
  props: {
    /** The result of the search API (an item of the `catalog.content`). */
    result: Object as PropType<PlatformResultSource>,
  },
  setup(props) {
    const getContext = inject(A2UI_RENDER_CONTEXT)
    const mappedResult = computed(() => {
      if (typeof props.result?.__id !== 'string') {
        warnA2ui('A Result of A2UI has no `result`, or its `result` has no `__id`.', props.result)
        return undefined
      }
      return aiChatResultSchema.parse(props.result, {})
    })

    return () => {
      const context = getContext?.()
      const resultSlot = context?.slots.result
      return mappedResult.value && resultSlot
        ? h(
            'div',
            {
              class: ['x-ai-chat-a2ui-result', context.classes.result],
              'data-test': 'a2ui-result',
            },
            resultSlot({ result: mappedResult.value }),
          )
        : null
    }
  },
})
