<template>
  <ul
    v-if="followups.length"
    class="x-ai-chat-followups"
    :class="ui?.root"
    :aria-label="label"
    data-test="ai-chat-followups"
  >
    <li
      v-for="(followup, index) in followups"
      :key="`${followup.label}-${index}`"
      class="x-ai-chat-followups-item"
      :class="ui?.item"
    >
      <button
        type="button"
        class="x-ai-chat-followup"
        :class="ui?.followup"
        dir="auto"
        data-test="ai-chat-followup"
        @click="emit('select', followup, $event)"
      >
        <!-- @slot The content of each follow-up. Default: its `label`. -->
        <slot name="followup" v-bind="{ followup }">{{ followup.label }}</slot>
      </button>
    </li>
  </ul>
</template>

<script setup lang="ts">
import type { AiChatFollowup } from '@empathyco/x-types'
import type { PropType } from 'vue'
import type { AiChatFollowupsUi } from './ui.types'

/**
 * Renders the follow-up questions as a list of buttons. Nothing is rendered when there are none.
 * It is presentational: it emits `select` with the follow-up the user picks and the click event,
 * and whoever uses it decides what to do with it.
 *
 * Every button has `dir="auto"`, so its direction follows its own label.
 *
 * @public
 */
defineOptions({ name: 'AiChatFollowups' })

defineProps({
  /** The follow-up questions to render. */
  followups: {
    type: Array as PropType<readonly AiChatFollowup[]>,
    required: true,
  },
  /** The accessible name of the list. */
  label: {
    type: String,
    default: 'Suggested questions',
  },
  /** The classes to add to the elements of the component. */
  ui: Object as PropType<AiChatFollowupsUi>,
})

const emit = defineEmits<{
  /** The user selected a follow-up, with the click event of its button. */
  select: [followup: AiChatFollowup, event: MouseEvent]
}>()
</script>

<style lang="css">
/* Zero specificity (`:where`), so any project class overrides it. */
:where(.x-ai-chat-followups) {
  display: flex;
  flex-wrap: wrap;
  gap: var(--x-ai-chat-followups-gap, 0.5rem);
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>
