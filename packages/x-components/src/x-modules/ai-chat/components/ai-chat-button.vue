<template>
  <button
    type="button"
    class="x-ai-chat-button"
    :class="ui?.root"
    :aria-label="ariaLabel"
    :aria-expanded="isDockOpen || isChatOpen"
    data-test="ai-chat-button"
    @click="openDock"
  >
    <slot v-bind="{ isDockOpen, isChatOpen }">{{ label }}</slot>
  </button>
</template>

<script lang="ts">
import type { PropType } from 'vue'
import type { AiChatButtonUi } from './ui.types'
import { defineComponent } from 'vue'
import { use$x } from '../../../composables/use-$x'
import { useState } from '../../../composables/use-state'
import { aiChatXModule } from '../x-module'

/**
 * Renders a button that opens the dock (`AiChatDock`), through the `UserOpenedAiChatDock` X
 * Event. Place it, for example, next to the search box.
 *
 * Its content can be replaced through the default slot, that receives whether the dock
 * (`isDockOpen`) and the fullscreen chat (`isChatOpen`) are open.
 *
 * @public
 */
export default defineComponent({
  name: 'AiChatButton',
  xModule: aiChatXModule.name,
  props: {
    /** Text of the button. */
    label: {
      type: String,
      default: 'AI Mode',
    },
    /** Accessible name of the button, for example when its content is just an icon. */
    ariaLabel: String,
    /** The classes to add to the elements of the component. */
    ui: Object as PropType<AiChatButtonUi>,
  },
  setup() {
    const $x = use$x()
    const { isDockOpen, isChatOpen } = useState('aiChat')

    /**
     * Emits `UserOpenedAiChatDock`, to open the dock.
     *
     * @param event - The click event.
     * @internal
     */
    function openDock(event: MouseEvent): void {
      $x.emit('UserOpenedAiChatDock', undefined, { target: event.currentTarget as HTMLElement })
    }

    return { isDockOpen, isChatOpen, openDock }
  },
})
</script>
