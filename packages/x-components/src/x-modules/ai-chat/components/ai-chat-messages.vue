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
      :aria-busy="isStreaming(message, index) ? 'true' : undefined"
      dir="auto"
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
        <p v-else class="x-ai-chat-message-text" :class="ui?.userMessageText">
          {{ messageContents[index] }}
        </p>
      </slot>
    </div>
    <!-- @slot Content after the last message, inside the scrollable list. -->
    <slot name="footer" />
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
 * The `footer` slot renders after the last message, inside the scrollable list. Call the
 * exposed `scrollToBottomIfFollowing` when its content changes, to keep following the list.
 *
 * The assistant messages have `aria-live="polite"`, so their answer is announced. The one being
 * streamed is also `aria-busy` until the run ends, so screen readers announce it once it is
 * complete instead of on every chunk.
 *
 * Every message has `dir="auto"`, so its direction follows its own content: a right-to-left
 * message is rendered right-to-left even in a left-to-right page, and vice versa.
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
 * Scrolls the list to the bottom, when it is being followed. Exposed so `AiChat` can call it when
 * the follow-ups, rendered in the `footer` slot, appear.
 *
 * @public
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

defineExpose({ scrollElement, scrollToBottomIfFollowing })
</script>

<style lang="css">
/* Zero specificity (`:where`), so any project class overrides it. */
:where(.x-ai-chat-message-text) {
  white-space: pre-wrap;
}
</style>
