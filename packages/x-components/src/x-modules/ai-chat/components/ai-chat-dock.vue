<template>
  <Transition name="x-ai-chat-dock-">
    <section
      v-if="isVisible"
      class="x-ai-chat-dock"
      :class="ui?.root"
      :aria-label="ariaLabel"
      data-test="ai-chat-dock"
      @keydown.esc.stop="closeDock"
    >
      <div class="x-ai-chat-dock-card" :class="ui?.card">
        <button
          type="button"
          class="x-ai-chat-dock-close-button"
          :class="ui?.closeButton"
          :aria-label="closeButtonLabel"
          data-test="ai-chat-dock-close-button"
          @click="closeDock"
        >
          <slot name="close-button">✕</slot>
        </button>
        <slot name="question" v-bind="{ question, query }">
          <p
            class="x-ai-chat-dock-question"
            :class="ui?.question"
            data-test="ai-chat-dock-question"
          >
            {{ question }}
          </p>
        </slot>
        <slot v-bind="{ query, sending, ask }" />
        <form
          class="x-ai-chat-dock-form"
          :class="ui?.form"
          autocomplete="off"
          data-test="ai-chat-dock-form"
          @submit.prevent="submit"
        >
          <input
            ref="inputElement"
            v-model="draft"
            type="text"
            class="x-ai-chat-dock-input"
            :class="ui?.input"
            :placeholder="placeholder"
            :aria-label="placeholder"
            enterkeyhint="send"
            dir="auto"
            data-test="ai-chat-dock-input"
          />
          <button
            v-if="lastQuestion"
            type="button"
            class="x-ai-chat-dock-repeat-button"
            :class="ui?.repeatButton"
            :aria-label="repeatButtonLabel"
            :title="lastQuestion"
            :disabled="sending"
            data-test="ai-chat-dock-repeat-button"
            @click="ask(lastQuestion)"
          >
            <slot name="repeat-button">↻</slot>
          </button>
          <button
            type="submit"
            class="x-ai-chat-dock-send-button"
            :class="ui?.sendButton"
            :aria-label="sendButtonLabel"
            :disabled="sending || !canSend"
            data-test="ai-chat-dock-send-button"
          >
            <slot name="send-button">→</slot>
          </button>
        </form>
      </div>
    </section>
  </Transition>
</template>

<script lang="ts">
import type { PropType } from 'vue'
import type { AiChatMessageInput } from '../store/types'
import type { AiChatDockUi } from './ui.types'
import { computed, defineComponent, nextTick, ref, watch } from 'vue'
import { use$x } from '../../../composables/use-$x'
import { useState } from '../../../composables/use-state'
import { aiChatXModule } from '../x-module'
import { getMessageText, isVisibleChatMessage } from './message-text'
import { fillTextTemplate } from './text-template'

/**
 * Renders a floating card over the results, while the dock is open and the fullscreen chat is
 * closed: a question about the current query (or a generic one, without a query), an input and
 * a button to ask the last question of the conversation again.
 *
 * Asking a question sends it to the agent (`UserSentAChatMessage`) and opens the fullscreen chat
 * (`UserOpenedAiChat`), which closes the dock. The close button and the Esc key close the dock
 * (`UserClosedAiChatDock`). When the dock opens, its input gets the focus only on devices that
 * match `autofocusMedia` (desktop by default): on touch devices the keyboard would cover the dock.
 *
 * Every text is a prop, and every part can be replaced through its slot. The default slot is
 * rendered between the question and the form, for extra content such as suggested questions: it
 * receives the current `query`, whether a run is in progress (`sending`) and the `ask(question)`
 * function to call.
 *
 * The animations only run when the user has not asked for reduced motion.
 *
 * @public
 */
export default defineComponent({
  name: 'AiChatDock',
  xModule: aiChatXModule.name,
  props: {
    /** Question shown when there is a query. The `{query}` placeholder is replaced by it. */
    questionText: {
      type: String,
      default: 'What would you like to know about “{query}”?',
    },
    /** Question shown when there is no query. */
    emptyQuestionText: {
      type: String,
      default: 'How can I help you?',
    },
    /** Placeholder of the input, also its accessible name. */
    placeholder: {
      type: String,
      default: 'Ask something about these results…',
    },
    /** Accessible name of the dock. */
    ariaLabel: {
      type: String,
      default: 'AI Mode',
    },
    /** Accessible name of the close button. */
    closeButtonLabel: {
      type: String,
      default: 'Close',
    },
    /** Accessible name of the button that asks the last question again. */
    repeatButtonLabel: {
      type: String,
      default: 'Ask the last question again',
    },
    /** Accessible name of the send button. */
    sendButtonLabel: {
      type: String,
      default: 'Ask',
    },
    /**
     * Media query the device must match for the input to get the focus when the dock opens. An
     * empty string never focuses it.
     */
    autofocusMedia: {
      type: String,
      default: '(hover: hover) and (pointer: fine)',
    },
    /**
     * Extra properties forwarded to the agent (AG-UI `forwardedProps`) with the question, as in
     * the `AiChat` component.
     */
    forwardedProps: Object as PropType<Record<string, unknown>>,
    /** The classes to add to the elements of the component. */
    ui: Object as PropType<AiChatDockUi>,
  },
  setup(props) {
    const $x = use$x()
    const { isDockOpen, isChatOpen, query, messages, status } = useState('aiChat')

    const inputElement = ref<HTMLInputElement>()
    const draft = ref('')

    const isVisible = computed(() => isDockOpen.value && !isChatOpen.value)
    const sending = computed(() => status.value === 'running')
    const canSend = computed(() => draft.value.trim().length > 0)

    const question = computed(() =>
      query.value
        ? fillTextTemplate(props.questionText, { query: query.value })
        : props.emptyQuestionText,
    )

    /** The text of the last message of the user, to ask it again. */
    const lastQuestion = computed(() => {
      const userMessages = messages.value
        .filter(isVisibleChatMessage)
        .filter(message => message.role === 'user')
      const lastMessage = userMessages[userMessages.length - 1]
      return lastMessage ? getMessageText(lastMessage).trim() : ''
    })

    /**
     * Sends the question to the agent and opens the fullscreen chat, unless a run is in progress
     * or the question is blank.
     *
     * @param content - The question to ask.
     * @internal
     */
    function ask(content: string): void {
      const trimmed = content.trim()
      if (sending.value || !trimmed) {
        return
      }
      const input: AiChatMessageInput = props.forwardedProps
        ? { content: trimmed, parameters: { forwardedProps: props.forwardedProps } }
        : trimmed
      const metadata = { target: inputElement.value }
      void $x.emit('UserSentAChatMessage', input, metadata)
      void $x.emit('UserOpenedAiChat', undefined, metadata)
    }

    /**
     * Asks the question the user typed, and clears the input.
     *
     * @internal
     */
    function submit(): void {
      if (sending.value || !canSend.value) {
        return
      }
      const content = draft.value
      draft.value = ''
      ask(content)
    }

    /**
     * Emits `UserClosedAiChatDock`, to close the dock.
     *
     * @internal
     */
    function closeDock(): void {
      void $x.emit('UserClosedAiChatDock', undefined, { target: inputElement.value })
    }

    /**
     * Whether the device matches the `autofocusMedia` prop.
     *
     * @returns `true` when the input must get the focus.
     * @internal
     */
    function shouldAutofocus(): boolean {
      return (
        !!props.autofocusMedia &&
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia(props.autofocusMedia).matches
      )
    }

    watch(
      isVisible,
      async visible => {
        if (!visible || !shouldAutofocus()) {
          return
        }
        await nextTick()
        inputElement.value?.focus({ preventScroll: true })
      },
      { immediate: true },
    )

    return {
      inputElement,
      draft,
      isVisible,
      sending,
      canSend,
      query,
      question,
      lastQuestion,
      ask,
      submit,
      closeDock,
    }
  },
})
</script>

<style lang="css">
/* Zero specificity (`:where`), so any project class overrides it. */
:where(.x-ai-chat-dock) {
  position: fixed;
  inset-inline: 0;
  bottom: var(--x-ai-chat-dock-bottom, calc(16px + env(safe-area-inset-bottom, 0px)));
  z-index: var(--x-ai-chat-dock-z-index, 10);
  width: var(--x-ai-chat-dock-width, min(760px, calc(100% - 32px)));
  margin-inline: auto;
}

:where(.x-ai-chat-dock-card) {
  position: relative;
}

:where(.x-ai-chat-dock-close-button) {
  position: absolute;
  top: 8px;
  inset-inline-end: 8px;
}

:where(.x-ai-chat-dock-form) {
  display: flex;
  align-items: center;
}

:where(.x-ai-chat-dock-input) {
  flex: 1 1 auto;
  min-width: 0;
}

@media (prefers-reduced-motion: no-preference) {
  .x-ai-chat-dock--enter-active,
  .x-ai-chat-dock--leave-active {
    transition:
      transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1),
      opacity 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
  }

  .x-ai-chat-dock--enter-from,
  .x-ai-chat-dock--leave-to {
    transform: translateY(40px);
    opacity: 0;
  }
}
</style>
