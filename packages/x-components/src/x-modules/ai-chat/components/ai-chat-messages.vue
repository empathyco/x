<template>
  <div
    ref="scrollElement"
    class="x-ai-chat-messages"
    :class="ui?.root"
    data-test="ai-chat-messages"
    @scroll="handleScroll"
  >
    <div
      v-for="(message, index) in visibleMessages"
      :key="message.id"
      class="x-ai-chat-message"
      :class="[
        ui?.message,
        message.role === 'user'
          ? ['x-ai-chat-message--user', ui?.userMessage]
          : ['x-ai-chat-message--assistant', ui?.assistantMessage],
      ]"
      :data-test="message.role === 'user' ? 'ai-chat-user-message' : 'ai-chat-assistant-message'"
      :aria-live="message.role === 'assistant' ? 'polite' : undefined"
      :aria-atomic="message.role === 'assistant' ? 'true' : undefined"
    >
      <slot
        :name="message.role === 'user' ? 'user-message' : 'assistant-message'"
        v-bind="{
          message,
          content: messageContents[index],
          streaming: isStreaming(message, index),
        }"
      >
        <AiChatMarkdown
          v-if="message.role === 'assistant'"
          :content="messageContents[index]"
          :streaming="isStreaming(message, index)"
        />
        <p v-else style="white-space: pre-wrap">{{ messageContents[index] }}</p>
      </slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Message } from '@ag-ui/client'
import type { PropType } from 'vue'
import type { AiChatMessagesUi } from './ui.types'
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import AiChatMarkdown from './ai-chat-markdown.vue'
import { getMessageText, isVisibleChatMessage } from './message-text'

/**
 * Renders the user and assistant messages of the conversation. The assistant messages are
 * rendered with {@link AiChatMarkdown}, and the last one is marked as `streaming` while the
 * `streaming` prop is `true`, so its last Markdown block is closed as the agent output grows.
 *
 * The list auto-scrolls to the last message as it grows, unless the user has scrolled up to read
 * a previous one: it resumes following the stream once the user scrolls back near the bottom.
 *
 * Every message has `aria-live="polite"` on its assistant turns, so the streamed answer is
 * announced as it is updated.
 *
 * @public
 */
defineOptions({ name: 'AiChatMessages' })

const props = defineProps({
  /** The messages of the conversation, in AG-UI format. Only `user` and `assistant` ones render. */
  messages: {
    type: Array as PropType<readonly Message[]>,
    required: true,
  },
  /** Whether the last assistant message is still being received. */
  streaming: {
    type: Boolean,
    default: false,
  },
  /** The distance (in pixels) from the bottom under which the list is considered followed. */
  followThreshold: {
    type: Number,
    default: 48,
  },
  /** The classes to add to the elements of the component. */
  ui: Object as PropType<AiChatMessagesUi>,
})

const scrollElement = ref<HTMLElement>()
/** Whether the list should auto-scroll to the bottom when the messages change. */
const isFollowing = ref(true)

const visibleMessages = computed(() => props.messages.filter(isVisibleChatMessage))
const messageContents = computed(() => visibleMessages.value.map(getMessageText))

/**
 * Whether the given message is the last assistant one while the conversation is streaming, so it
 * has to be rendered as not-yet-closed Markdown.
 *
 * @param message - The message to check.
 * @param index - The index of the message in {@link visibleMessages}.
 * @returns `true` when the message is the last assistant one and `streaming` is `true`.
 * @internal
 */
function isStreaming(message: Message, index: number): boolean {
  return (
    props.streaming && message.role === 'assistant' && index === visibleMessages.value.length - 1
  )
}

/**
 * Updates {@link isFollowing} from how far the list is scrolled from the bottom.
 *
 * @internal
 */
function handleScroll(): void {
  const element = scrollElement.value
  if (!element) {
    return
  }
  const distanceFromBottom = element.scrollHeight - element.scrollTop - element.clientHeight
  isFollowing.value = distanceFromBottom <= props.followThreshold
}

/**
 * Scrolls the list to the bottom, when it is being followed.
 *
 * @internal
 */
async function scrollToBottomIfFollowing(): Promise<void> {
  if (!isFollowing.value) {
    return
  }
  await nextTick()
  const element = scrollElement.value
  if (element) {
    element.scrollTop = element.scrollHeight
  }
}

watch(() => [props.messages, props.streaming], scrollToBottomIfFollowing, { flush: 'post' })
onMounted(scrollToBottomIfFollowing)

defineExpose({ scrollElement })
</script>
