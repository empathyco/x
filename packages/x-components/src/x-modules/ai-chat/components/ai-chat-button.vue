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
    <slot v-bind="{ isDockOpen, isChatOpen }">
      <AISphereIcon class="x-ai-chat-button__icon" :class="ui?.icon" />
      {{ label }}
    </slot>
  </button>
</template>

<script lang="ts">
import type { PropType } from 'vue'
import type { AiChatButtonUi } from './ui.types'
import { defineComponent } from 'vue'
import AISphereIcon from '../../../components/icons/ai-sphere-icon.vue'
import { use$x } from '../../../composables/use-$x'
import { useState } from '../../../composables/use-state'
import { aiChatXModule } from '../x-module'

/**
 * Renders a button that opens the dock (`AiChatDock`), through the `UserOpenedAiChatDock` X
 * Event. Place it, for example, next to the search box.
 *
 * By default it shows the `AISphereIcon` followed by the label. The content can be replaced
 * through the default slot, that receives whether the dock (`isDockOpen`) and the fullscreen chat
 * (`isChatOpen`) are open, and the icon can be styled through `ui.icon`.
 *
 * @public
 */
export default defineComponent({
  name: 'AiChatButton',
  components: { AISphereIcon },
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

<style scoped>
/* Zero specificity (`:where`), so that any host class overrides the size of the icon. */
:where(.x-ai-chat-button__icon) {
  width: 1em;
  height: 1em;
  vertical-align: -0.125em;
  margin-inline-end: 0.35em;
}
</style>
