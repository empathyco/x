<template>
  <div
    ref="scrollElement"
    class="x-ai-chat-messages"
    :class="ui?.root"
    data-test="ai-chat-messages"
    @scroll="handleScroll"
  >
    <template v-for="(run, runIndex) in renderedRuns" :key="run.id">
      <div
        v-if="run.userMessage"
        class="x-ai-chat-message x-ai-chat-message--user"
        :class="[ui?.message, ui?.userMessage]"
        data-test="ai-chat-user-message"
        dir="auto"
      >
        <slot
          name="user-message"
          v-bind="{
            message: run.userMessage,
            content: run.userContent,
            streaming: false,
          }"
        >
          <p class="x-ai-chat-message-text" :class="ui?.userMessageText">
            {{ run.userContent }}
          </p>
        </slot>
      </div>
      <slot name="steps" v-bind="{ run: run.run, steps: run.steps, running: isRunning(runIndex) }">
        <AiChatSteps
          v-if="run.steps.length > 0"
          :steps="run.steps"
          :running="isRunning(runIndex)"
          v-bind="{ ...steps }"
        />
      </slot>
      <div
        v-for="({ message, content }, messageIndex) in run.assistantMessages"
        :key="message.id"
        class="x-ai-chat-message x-ai-chat-message--assistant"
        :class="[ui?.message, ui?.assistantMessage]"
        data-test="ai-chat-assistant-message"
        aria-live="polite"
        :aria-busy="isStreaming(runIndex, messageIndex) ? 'true' : undefined"
        dir="auto"
      >
        <slot
          name="assistant-message"
          v-bind="{
            message,
            content,
            streaming: isStreaming(runIndex, messageIndex),
          }"
        >
          <AiChatMarkdown
            :content="content"
            :streaming="isStreaming(runIndex, messageIndex)"
            :ui="ui?.content ? { root: ui.content } : undefined"
          />
        </slot>
      </div>
      <template v-if="!isRunning(runIndex) && footprints[run.id]">
        <slot name="footprint" v-bind="{ run: run.run, footprint: footprints[run.id] }">
          <AiChatFootprint :footprint="footprints[run.id]" v-bind="{ ...footprint }" />
        </slot>
      </template>
    </template>
    <!-- @slot Content after the last message, inside the scrollable list. -->
    <slot name="footer" />
  </div>
</template>

<script setup lang="ts">
import type { AssistantMessage, Message, UserMessage } from '@ag-ui/client'
import type { PropType } from 'vue'
import type { AgUiRun, AgUiStep } from '../agui'
import type { AiChatRunFootprint } from '../store/types'
import type { AiChatFootprintPartProps, AiChatMessagesUi, AiChatStepsPartProps } from './ui.types'
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { getRuns, isAssistantMessage } from '../agui/selectors'
import AiChatFootprint from './ai-chat-footprint.vue'
import AiChatMarkdown from './ai-chat-markdown.vue'
import AiChatSteps from './ai-chat-steps.vue'
import { getMessageText } from './message-text'

/**
 * A run of the conversation, as this component renders it.
 *
 * @internal
 */
interface RenderedRun {
  /** The id of the run. */
  id: string
  /** The run, as returned by `getRuns`. */
  run: AgUiRun
  /** The user message that started the run, if any. */
  userMessage?: UserMessage
  /** The text of the user message. */
  userContent: string
  /** The steps of the run. */
  steps: AgUiStep[]
  /** The assistant messages of the run that have text, with their text. */
  assistantMessages: Array<{ message: AssistantMessage; content: string }>
}

/**
 * Renders the conversation run by run: the user message that started each run, the steps the
 * agent took ({@link AiChatSteps}), the assistant messages with text, rendered with
 * {@link AiChatMarkdown}, and, once the run ends, its footprint ({@link AiChatFootprint}).
 *
 * A run can have several assistant messages (for example, one with the tool calls and another
 * one with the text): its steps are rendered before all of them, and its footprint after the
 * last one.
 *
 * The `steps` slot is rendered for every run, even before its first tool call, with the `run`,
 * its `steps` (maybe empty) and whether it is `running`, so a custom one can show, for example,
 * a thinking indicator. The `footprint` slot is rendered once the run ends and it has a
 * footprint, with the `run` and its `footprint`. Assistant messages without text (only tool calls) are not rendered as messages, as
 * their tool calls are already rendered as steps.
 *
 * The last assistant message is marked as `streaming` while the `streaming` prop is `true`, so
 * its last Markdown block is closed as the agent output grows.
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
  /**
   * The messages of the conversation, in AG-UI format. Only the `user` and `assistant` ones
   * render as messages, and the tool calls as steps.
   */
  messages: {
    type: Array as PropType<readonly Message[]>,
    required: true,
  },
  /** Whether the last run is still in progress, and its last assistant message streaming. */
  streaming: {
    type: Boolean,
    default: false,
  },
  /**
   * The footprints of the runs, by run id (the id of the user message that started the run). The
   * footprint of a run is rendered after its last message, once it ends.
   */
  footprints: {
    type: Object as PropType<Record<string, AiChatRunFootprint>>,
    default: () => ({}),
  },
  /** The distance (in pixels) from the bottom under which the list is considered followed. */
  followThreshold: {
    type: Number,
    default: 48,
  },
  /** The classes to add to the elements of the component. */
  ui: Object as PropType<AiChatMessagesUi>,
  /**
   * The props of the {@link AiChatSteps} of each run, for example
   * `:steps="{ toolLabels: { catalog_search: 'Searching the catalog' }, ui: { step: '…' } }"`.
   */
  steps: Object as PropType<AiChatStepsPartProps>,
  /**
   * The props of the {@link AiChatFootprint} of each run, for example
   * `:footprint="{ routeLabels: { agent: 'Agent' }, ui: { root: '…' } }"`.
   */
  footprint: Object as PropType<AiChatFootprintPartProps>,
})

const scrollElement = ref<HTMLElement>()
/** Whether the list should auto-scroll to the bottom when the messages change. */
const isFollowing = ref(true)

const renderedRuns = computed<RenderedRun[]>(() =>
  getRuns(props.messages).map(run => ({
    id: run.id,
    run,
    userMessage: run.userMessage,
    userContent: run.userMessage ? getMessageText(run.userMessage) : '',
    steps: run.steps,
    assistantMessages: run.messages
      .filter(isAssistantMessage)
      .map(message => ({ message, content: getMessageText(message) }))
      .filter(({ content }) => content !== ''),
  })),
)

/**
 * Whether the given run is in progress: it is the last one, and `streaming` is `true`.
 *
 * @param runIndex - The index of the run in {@link renderedRuns}.
 * @returns `true` when the run is in progress.
 * @internal
 */
function isRunning(runIndex: number): boolean {
  return props.streaming && runIndex === renderedRuns.value.length - 1
}

/**
 * Whether the given assistant message is the last one of the run in progress, so it has to be
 * rendered as not-yet-closed Markdown.
 *
 * @param runIndex - The index of the run in {@link renderedRuns}.
 * @param messageIndex - The index of the message in the assistant messages of the run.
 * @returns `true` when the message is the last one of the run in progress.
 * @internal
 */
function isStreaming(runIndex: number, messageIndex: number): boolean {
  return (
    isRunning(runIndex) &&
    messageIndex === renderedRuns.value[runIndex].assistantMessages.length - 1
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

watch(() => [props.messages, props.streaming, props.footprints], scrollToBottomIfFollowing, {
  flush: 'post',
})
onMounted(scrollToBottomIfFollowing)

defineExpose({ scrollElement, scrollToBottomIfFollowing })
</script>

<style lang="css">
/* Zero specificity (`:where`), so any project class overrides it. */
:where(.x-ai-chat-message-text) {
  white-space: pre-wrap;
}
</style>
