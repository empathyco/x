<template>
  <form
    class="x-ai-chat-prompt"
    :class="ui?.root"
    data-test="ai-chat-prompt"
    @submit.prevent="submit"
  >
    <slot
      name="input"
      v-bind="{ value: draft, disabled: disabled || sending, placeholder, update: updateDraft }"
    >
      <textarea
        ref="inputElement"
        class="x-ai-chat-prompt-input"
        :class="ui?.input"
        :value="draft"
        :placeholder="placeholder"
        :maxlength="maxLength"
        :disabled="disabled || sending"
        :aria-label="placeholder"
        data-test="ai-chat-prompt-input"
        rows="1"
        @input="updateDraft(($event.target as HTMLTextAreaElement).value)"
        @keydown.enter.exact.prevent="submit"
      />
    </slot>
    <button
      v-if="sending"
      type="button"
      class="x-ai-chat-prompt-stop-button"
      :class="ui?.stopButton"
      data-test="ai-chat-prompt-stop-button"
      @click="emit('stop')"
    >
      <slot name="stop-button">{{ stopButtonLabel }}</slot>
    </button>
    <button
      v-else
      type="submit"
      class="x-ai-chat-prompt-send-button"
      :class="ui?.sendButton"
      data-test="ai-chat-prompt-send-button"
      :disabled="disabled || !canSend"
    >
      <slot name="send-button">{{ sendButtonLabel }}</slot>
    </button>
  </form>
</template>

<script setup lang="ts">
import type { PropType } from 'vue'
import type { AiChatPromptUi } from './ui.types'
import { computed, ref } from 'vue'

/**
 * Renders the input the user types the message into, and the send button, replaced by a stop
 * button while a run is in progress (`sending`).
 *
 * The component keeps its own draft of the message: it is not controlled through a prop, as
 * nothing else needs to read it while the user types. The host can still read the content the
 * user sent through the `send` event.
 *
 * @public
 */
defineOptions({ name: 'AiChatPrompt' })

const props = defineProps({
  /** Placeholder of the input, shown when it is empty. */
  placeholder: {
    type: String,
    default: 'Ask something…',
  },
  /** Label of the send button. */
  sendButtonLabel: {
    type: String,
    default: 'Send',
  },
  /** Label of the stop button. */
  stopButtonLabel: {
    type: String,
    default: 'Stop',
  },
  /** Whether a run is in progress: shows the stop button instead of the send one. */
  sending: {
    type: Boolean,
    default: false,
  },
  /** Whether the input and the send button are disabled. */
  disabled: {
    type: Boolean,
    default: false,
  },
  /** Maximum length of the message, if any. */
  maxLength: Number,
  /** The classes to add to the elements of the component. */
  ui: Object as PropType<AiChatPromptUi>,
})

const emit = defineEmits<{
  /** The user sent a message. */
  send: [content: string]
  /** The user clicked the stop button, while a run is in progress. */
  stop: []
}>()

const inputElement = ref<HTMLTextAreaElement>()
const draft = ref('')

const canSend = computed(() => draft.value.trim().length > 0)

/**
 * Updates the draft of the message.
 *
 * @param value - The new content of the input.
 * @internal
 */
function updateDraft(value: string): void {
  draft.value = value
}

/**
 * Emits the `send` event with the trimmed draft, and clears it, unless the component is
 * `disabled`, `sending`, or the draft is empty.
 *
 * @internal
 */
function submit(): void {
  if (props.disabled || props.sending || !canSend.value) {
    return
  }
  emit('send', draft.value.trim())
  draft.value = ''
}

defineExpose({ inputElement })
</script>
