<template>
  <div class="x-ai-chat" :class="ui?.root" data-test="ai-chat">
    <slot v-if="!hasMessages" name="welcome">
      <p
        v-if="welcomeText"
        class="x-ai-chat-welcome"
        :class="ui?.welcome"
        data-test="ai-chat-welcome"
      >
        {{ welcomeText }}
      </p>
    </slot>
    <slot name="messages" v-bind="{ messages: chatMessages, streaming, footprints }">
      <AiChatMessages
        class="x-ai-chat-messages"
        :messages="chatMessages"
        :streaming="streaming"
        :footprints="footprints"
        :steps="steps"
        :footprint="footprint"
        :follow-threshold="followThreshold"
        :ui="messagesUi"
        data-test="ai-chat-messages"
      >
        <template v-if="$slots['user-message']" #user-message="slotProps">
          <slot name="user-message" v-bind="slotProps" />
        </template>
        <template v-if="$slots['assistant-message']" #assistant-message="slotProps">
          <slot name="assistant-message" v-bind="slotProps" />
        </template>
        <template v-if="$slots.steps" #steps="slotProps">
          <slot name="steps" v-bind="slotProps" />
        </template>
        <template v-if="$slots.footprint" #footprint="slotProps">
          <slot name="footprint" v-bind="slotProps" />
        </template>
      </AiChatMessages>
    </slot>
    <slot name="prompt" v-bind="{ sending, send: sendMessage, stop: stopChat }">
      <AiChatPrompt
        ref="promptRef"
        class="x-ai-chat-prompt"
        :sending="sending"
        :placeholder="placeholder"
        :send-button-label="sendButtonLabel"
        :stop-button-label="stopButtonLabel"
        :ui="prompt?.ui"
        data-test="ai-chat-prompt"
        @send="sendMessage"
        @stop="stopChat"
      >
        <template v-if="$slots.input" #input="slotProps">
          <slot name="input" v-bind="slotProps" />
        </template>
        <template v-if="$slots['send-button']" #send-button>
          <slot name="send-button" />
        </template>
        <template v-if="$slots['stop-button']" #stop-button>
          <slot name="stop-button" />
        </template>
      </AiChatPrompt>
    </slot>
    <slot name="disclaimer">
      <p
        v-if="disclaimerText"
        class="x-ai-chat-disclaimer"
        :class="ui?.disclaimer"
        data-test="ai-chat-disclaimer"
      >
        {{ disclaimerText }}
      </p>
    </slot>
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue'
import type { AiChatMessageInput } from '../store/types'
import type {
  AiChatFootprintPartProps,
  AiChatMessagesUi,
  AiChatPartProps,
  AiChatPromptUi,
  AiChatStepsPartProps,
  AiChatUi,
} from './ui.types'
import { computed, defineComponent, ref } from 'vue'
import { use$x } from '../../../composables/use-$x'
import { useState } from '../../../composables/use-state'
import { aiChatXModule } from '../x-module'
import AiChatMessages from './ai-chat-messages.vue'
import AiChatPrompt from './ai-chat-prompt.vue'
import { isVisibleChatMessage } from './message-text'

/**
 * Renders the full AI chat: the welcome shown before the first message, the conversation
 * ({@link AiChatMessages}), the prompt ({@link AiChatPrompt}) and the disclaimer shown under it.
 *
 * It reads the conversation from the AI chat module store and sends the events of the prompt to
 * it, through the `UserSentAChatMessage` and `UserClickedStopAiChat` X Events. The answer of the
 * agent configured through the `aiChat` adapter is streamed into the conversation as it arrives.
 *
 * Below each question, the steps the agent took to answer it are shown before the answer, and
 * the footprint of the run (route, duration and tokens) after it, once the run ends. Their texts
 * and classes are set through the `steps` and `footprint` props. The content of the answers is
 * styled with the `content` key of the `ui` prop, for example `:ui="{ content: 'xds:prose' }"`.
 *
 * Every part (the welcome, the messages, the prompt, the disclaimer, and every message, steps,
 * footprint and button of the prompt) can be replaced through its slot. The `messages` slot
 * receives the `messages` of the conversation, whether the answer is `streaming` and the
 * `footprints` of the runs; the `prompt` slot receives whether a
 * run is in progress (`sending`), and the `send(content)` and `stop()` functions to call.
 *
 * The classes of the component's own elements are set with the `ui` prop; the classes of the `messages` and `prompt` parts are set with the `ui` of
 * the `messages` and `prompt` props, for example `:prompt="{ ui: { input: '…' } }"`.
 *
 * @public
 */
export default defineComponent({
  name: 'AiChat',
  xModule: aiChatXModule.name,
  components: { AiChatMessages, AiChatPrompt },
  props: {
    /** Text shown before the first message of the conversation. */
    welcomeText: String,
    /** Text shown under the prompt. */
    disclaimerText: String,
    /** Placeholder of the prompt input. */
    placeholder: String,
    /** Label of the prompt send button. */
    sendButtonLabel: String,
    /** Label of the prompt stop button. */
    stopButtonLabel: String,
    /** The distance (in pixels) from the bottom under which the messages list is followed. */
    followThreshold: Number,
    /** The classes to add to the elements of the component. */
    ui: Object as PropType<AiChatUi>,
    /** The classes of the `AiChatMessages` part, for example `:messages="{ ui: { message: '…' } }"`. */
    messages: Object as PropType<AiChatPartProps<AiChatMessagesUi>>,
    /** The classes of the `AiChatPrompt` part, for example `:prompt="{ ui: { input: '…' } }"`. */
    prompt: Object as PropType<AiChatPartProps<AiChatPromptUi>>,
    /**
     * The props of the `AiChatSteps` of each run, for example
     * `:steps="{ toolLabels: { catalog_search: 'Searching the catalog' } }"`.
     */
    steps: Object as PropType<AiChatStepsPartProps>,
    /**
     * The props of the `AiChatFootprint` of each run, for example
     * `:footprint="{ routeLabels: { agent: 'Agent' } }"`.
     */
    footprint: Object as PropType<AiChatFootprintPartProps>,
    /**
     * Extra properties forwarded to the agent (AG-UI `forwardedProps`) with every message, for
     * example the UI mode or the tagging session. Read when the message is sent, so a host can
     * keep it up to date (a computed prop, for example).
     */
    forwardedProps: Object as PropType<Record<string, unknown>>,
  },
  setup(props) {
    const $x = use$x()
    const { messages: chatMessages, status, footprints } = useState('aiChat')

    const promptRef = ref<InstanceType<typeof AiChatPrompt>>()

    /** The `ui` of the messages part, with the `content` of the component's own `ui` added. */
    const messagesUi = computed<AiChatMessagesUi | undefined>(() =>
      props.ui?.content
        ? { ...props.messages?.ui, content: [props.messages?.ui?.content, props.ui.content] }
        : props.messages?.ui,
    )

    const hasMessages = computed(() => chatMessages.value.some(isVisibleChatMessage))
    const sending = computed(() => status.value === 'running')
    const streaming = sending

    /**
     * Emits `UserSentAChatMessage` with the content the user typed in the prompt, and the
     * `forwardedProps` prop, if set.
     *
     * @param content - The content of the message.
     * @internal
     */
    function sendMessage(content: string): void {
      const input: AiChatMessageInput = props.forwardedProps
        ? { content, parameters: { forwardedProps: props.forwardedProps } }
        : content
      $x.emit('UserSentAChatMessage', input, { target: promptRef.value?.inputElement })
    }

    /**
     * Emits `UserClickedStopAiChat`, to stop the run in progress.
     *
     * @internal
     */
    function stopChat(): void {
      $x.emit('UserClickedStopAiChat', undefined, { target: promptRef.value?.inputElement })
    }

    return {
      promptRef,
      chatMessages,
      footprints,
      messagesUi,
      hasMessages,
      sending,
      streaming,
      sendMessage,
      stopChat,
    }
  },
})
</script>
