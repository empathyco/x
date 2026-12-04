<template>
  <Transition name="x-ai-chat-modal-">
    <section
      v-if="isChatOpen"
      ref="rootElement"
      class="x-ai-chat-modal"
      :class="ui?.root"
      role="dialog"
      aria-modal="true"
      :aria-label="ariaLabel"
      tabindex="-1"
      data-test="ai-chat-modal"
      @keydown.esc.stop="closeChat"
    >
      <header class="x-ai-chat-modal-header" :class="ui?.header">
        <button
          type="button"
          class="x-ai-chat-modal-back-button"
          :class="ui?.backButton"
          data-test="ai-chat-modal-back-button"
          @click="closeChat"
        >
          <slot name="back-button" v-bind="{ query, totalResults }">
            <span class="x-ai-chat-modal-back-button-text" :class="ui?.backButtonText">
              {{ backButtonText }}
            </span>
            <span
              v-if="query"
              class="x-ai-chat-modal-search-context"
              :class="ui?.searchContext"
              data-test="ai-chat-modal-search-context"
            >
              {{ searchContext }}
            </span>
          </slot>
        </button>
        <slot name="header-extra" />
      </header>
      <div class="x-ai-chat-modal-content" :class="ui?.content" data-test="ai-chat-modal-content">
        <slot />
      </div>
    </section>
  </Transition>
</template>

<script lang="ts">
import type { PropType } from 'vue'
import type { AiChatModalUi } from './ui.types'
import { useEventListener } from '@vueuse/core'
import { computed, defineComponent, nextTick, ref, watch } from 'vue'
import { use$x } from '../../../composables/use-$x'
import { useState } from '../../../composables/use-state'
import { aiChatXModule } from '../x-module'
import { fillTextTemplate } from './text-template'

/**
 * Renders the fullscreen frame of the AI chat while it is open: a header with a button to go
 * back to the results, that shows the current query and its total results, and the chat itself,
 * passed through the default slot (usually the `AiChat` component).
 *
 * The back button and the Esc key close the chat (`UserClosedAiChat`), which goes back to the
 * results with the dock open. When it opens, the focus moves to the dialog. The Esc key pressed
 * inside the dialog does not reach its containers, so it does not close a modal that contains it.
 *
 * Every text is a prop, and every part can be replaced through its slot: the `back-button` slot
 * replaces the content of the back button (it receives the `query` and the `totalResults`), and
 * the `header-extra` slot adds content to the header, for example a cart count.
 *
 * The animations only run when the user has not asked for reduced motion.
 *
 * @public
 */
export default defineComponent({
  name: 'AiChatModal',
  xModule: aiChatXModule.name,
  props: {
    /** Text of the button that goes back to the results. */
    backButtonText: {
      type: String,
      default: 'Back to results',
    },
    /**
     * The current search, shown in the back button when there is a query. The `{query}` and
     * `{totalResults}` placeholders are replaced by them.
     */
    searchContextText: {
      type: String,
      default: '“{query}” · {totalResults}',
    },
    /** Accessible name of the dialog. */
    ariaLabel: {
      type: String,
      default: 'AI Mode',
    },
    /** The classes to add to the elements of the component. */
    ui: Object as PropType<AiChatModalUi>,
  },
  setup(props) {
    const $x = use$x()
    const { isChatOpen, query, searchTotalResults: totalResults } = useState('aiChat')

    const rootElement = ref<HTMLElement>()

    const searchContext = computed(() =>
      fillTextTemplate(props.searchContextText, {
        query: query.value,
        totalResults: totalResults.value,
      }),
    )

    /**
     * Emits `UserClosedAiChat`, to go back to the results.
     *
     * @internal
     */
    function closeChat(): void {
      void $x.emit('UserClosedAiChat', undefined, { target: rootElement.value })
    }

    // The Esc key pressed inside the dialog is handled by its own listener. This one handles it
    // when the focus is outside, for example after the user clicked a non-focusable element.
    useEventListener(
      () => (typeof window === 'undefined' ? undefined : window),
      'keydown',
      (event: KeyboardEvent) => {
        if (isChatOpen.value && event.key === 'Escape') {
          closeChat()
        }
      },
    )

    watch(
      isChatOpen,
      async open => {
        if (open) {
          await nextTick()
          rootElement.value?.focus({ preventScroll: true })
        }
      },
      { immediate: true },
    )

    return { rootElement, isChatOpen, query, totalResults, searchContext, closeChat }
  },
})
</script>

<style lang="css">
/* Zero specificity (`:where`), so any project class overrides it. */
:where(.x-ai-chat-modal) {
  position: fixed;
  inset: 0;
  z-index: var(--x-ai-chat-modal-z-index, 10);
  display: flex;
  flex-direction: column;
  padding-top: env(safe-area-inset-top, 0px);
  background: var(--x-ai-chat-modal-background, #fff);
}

:where(.x-ai-chat-modal:focus) {
  /* It only gets the focus when it opens, to move it into the dialog. */
  outline: none;
}

:where(.x-ai-chat-modal-header) {
  display: flex;
  flex: none;
  align-items: center;
}

:where(.x-ai-chat-modal-back-button) {
  display: inline-flex;
  align-items: center;
  min-width: 0;
}

:where(.x-ai-chat-modal-search-context) {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

:where(.x-ai-chat-modal-content) {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
}

@media (prefers-reduced-motion: no-preference) {
  .x-ai-chat-modal--enter-active,
  .x-ai-chat-modal--leave-active {
    transition: opacity 0.25s ease-in-out;
  }

  .x-ai-chat-modal--enter-from,
  .x-ai-chat-modal--leave-to {
    opacity: 0;
  }
}
</style>
