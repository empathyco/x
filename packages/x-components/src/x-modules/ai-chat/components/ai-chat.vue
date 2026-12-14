<template>
  <div ref="rootRef" class="x-ai-chat" :class="ui?.root" tabindex="-1" data-test="ai-chat">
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
        ref="messagesRef"
        class="x-ai-chat-messages"
        :messages="chatMessages"
        :streaming="streaming"
        :footprints="footprints"
        :steps="steps"
        :footprint="footprint"
        :a2ui="a2ui"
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
        <template v-if="$slots.result" #result="slotProps">
          <slot name="result" v-bind="slotProps" />
        </template>
        <template v-if="$slots.steps" #steps="slotProps">
          <slot name="steps" v-bind="slotProps" />
        </template>
        <template v-if="$slots.footprint" #footprint="slotProps">
          <slot name="footprint" v-bind="slotProps" />
        </template>
        <template #footer>
          <slot
            v-if="visibleFollowups.length"
            name="followups"
            v-bind="{ followups: visibleFollowups, select: selectFollowup }"
          >
            <AiChatFollowups
              :followups="visibleFollowups"
              :label="followupsLabel"
              :ui="followups?.ui"
              @select="selectFollowup"
            >
              <template v-if="$slots.followup" #followup="slotProps">
                <slot name="followup" v-bind="slotProps" />
              </template>
            </AiChatFollowups>
          </slot>
        </template>
      </AiChatMessages>
    </slot>
    <!-- The `messages` part was replaced, so the follow-ups are rendered right after it. -->
    <template v-if="$slots.messages && visibleFollowups.length">
      <slot name="followups" v-bind="{ followups: visibleFollowups, select: selectFollowup }">
        <AiChatFollowups
          :followups="visibleFollowups"
          :label="followupsLabel"
          :ui="followups?.ui"
          @select="selectFollowup"
        >
          <template v-if="$slots.followup" #followup="slotProps">
            <slot name="followup" v-bind="slotProps" />
          </template>
        </AiChatFollowups>
      </slot>
    </template>
    <slot name="prompt" v-bind="{ sending, send: sendMessage, stop: stopChat, focus: focusPrompt }">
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
import type { AiChatFollowup } from '@empathyco/x-types'
import type { PropType } from 'vue'
import type { AiChatMessageInput } from '../store/types'
import type {
  AiChatA2uiPartProps,
  AiChatFollowupsUi,
  AiChatFootprintPartProps,
  AiChatMessagesUi,
  AiChatPartProps,
  AiChatPromptUi,
  AiChatStepsPartProps,
  AiChatUi,
} from './ui.types'
import { computed, defineComponent, ref, watch } from 'vue'
import { use$x } from '../../../composables/use-$x'
import { useState } from '../../../composables/use-state'
import { aiChatXModule } from '../x-module'
import AiChatFollowups from './ai-chat-followups.vue'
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
 * The products of the answers are A2UI `Result` nodes, rendered with the `result` slot, which
 * receives the `result` (mapped with the AI chat result schema of the adapter). Use the result card
 * of the project there, so the products look and behave as in the search results. The `a2ui` prop
 * sets the props of the surfaces: extra components of the catalog, its id and its `ui`.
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
 * When the last run finishes, the follow-up questions of the conversation are rendered
 * ({@link AiChatFollowups}) after the last message, inside the list. Selecting one emits
 * `UserSelectedAnAiChatFollowup` and sends its prompt as a message. The `followups` slot replaces
 * the whole part (it receives the `followups` and the `select(followup)` function), and the
 * `followup` slot the content of each one. If the `messages` slot is replaced, they are rendered
 * right after it.
 *
 * The classes of the component's own elements are set with the `ui` prop; the classes of the
 * `messages`, `followups` and `prompt` parts are set with the `ui` of the `messages`, `followups`
 * and `prompt` props, for example `:prompt="{ ui: { input: '…' } }"`.
 *
 * @public
 */
export default defineComponent({
  name: 'AiChat',
  xModule: aiChatXModule.name,
  components: { AiChatFollowups, AiChatMessages, AiChatPrompt },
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
    /** The accessible name of the list of follow-up questions. */
    followupsLabel: String,
    /**
     * The classes of the `AiChatFollowups` part, for example `:followups="{ ui: { followup: '…' } }"`.
     */
    followups: Object as PropType<AiChatPartProps<AiChatFollowupsUi>>,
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
     * The props of the A2UI surfaces of the answers (`AiChatA2uiSurface`), for example
     * `:a2ui="{ catalog: { Row }, ui: { result: '…' } }"`.
     */
    a2ui: Object as PropType<AiChatA2uiPartProps>,
    /**
     * Extra properties forwarded to the agent (AG-UI `forwardedProps`) with every message, for
     * example the UI mode or the tagging session. Read when the message is sent, so a host can
     * keep it up to date (a computed prop, for example).
     */
    forwardedProps: Object as PropType<Record<string, unknown>>,
  },
  setup(props) {
    const $x = use$x()
    const {
      messages: chatMessages,
      status,
      followups: chatFollowups,
      footprints,
    } = useState('aiChat')

    const rootRef = ref<HTMLElement>()
    const promptRef = ref<InstanceType<typeof AiChatPrompt>>()
    const messagesRef = ref<InstanceType<typeof AiChatMessages>>()

    /** The `ui` of the messages part, with the `content` of the component's own `ui` added. */
    const messagesUi = computed<AiChatMessagesUi | undefined>(() =>
      props.ui?.content
        ? { ...props.messages?.ui, content: [props.messages?.ui?.content, props.ui.content] }
        : props.messages?.ui,
    )

    const hasMessages = computed(() => chatMessages.value.some(isVisibleChatMessage))
    const sending = computed(() => status.value === 'running')
    const streaming = sending
    // The store already empties the follow-ups when a run is not finished. This is a second guard.
    const visibleFollowups = computed(() =>
      status.value === 'finished' ? chatFollowups.value : [],
    )

    // The follow-ups are rendered at the end of the list, so keep following it when they appear.
    watch(visibleFollowups, () => messagesRef.value?.scrollToBottomIfFollowing(), {
      flush: 'post',
    })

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
     * Sends the prompt of the follow-up the user selected as a chat message, emitting
     * `UserSelectedAnAiChatFollowup` first, and moves the focus to the prompt input, as the
     * follow-ups disappear while the answer is received.
     *
     * @param followup - The selected follow-up.
     * @param event - The click event of the picked button, used as the event target.
     * @internal
     */
    function selectFollowup(followup: AiChatFollowup, event?: Event): void {
      const target = (event?.currentTarget as HTMLElement | null) ?? promptRef.value?.inputElement
      $x.emit('UserSelectedAnAiChatFollowup', followup, { target })
      sendMessage(followup.prompt)
      focusPrompt()
    }

    /**
     * Moves the focus to the prompt input. When the `prompt` slot replaces it, the focus goes to
     * the root element, so it is not lost to the `body` when the picked follow-up disappears. A
     * custom prompt can call the `focus` of its slot props to focus its own input instead.
     *
     * @internal
     */
    function focusPrompt(): void {
      const input = promptRef.value?.inputElement
      ;(input ?? rootRef.value)?.focus()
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
      rootRef,
      focusPrompt,
      promptRef,
      messagesRef,
      chatMessages,
      visibleFollowups,
      footprints,
      messagesUi,
      hasMessages,
      sending,
      streaming,
      sendMessage,
      selectFollowup,
      stopChat,
    }
  },
})
</script>
