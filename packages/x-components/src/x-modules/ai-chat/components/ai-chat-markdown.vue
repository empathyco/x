<template>
  <div class="x-ai-chat-markdown" :class="ui?.root" data-test="ai-chat-markdown">
    <template v-for="(block, index) in blocks" :key="index">
      <div
        v-if="block.failed"
        class="x-ai-chat-markdown-block"
        :class="ui?.block"
        style="white-space: pre-wrap"
        data-test="ai-chat-markdown-block"
      >
        {{ block.text }}
      </div>
      <!-- The renderer is responsible for sanitizing its HTML. -->
      <div
        v-else
        class="x-ai-chat-markdown-block"
        :class="ui?.block"
        data-test="ai-chat-markdown-block"
        v-html="block.html"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import type { PropType } from 'vue'
import type { AiChatMarkdownUi } from './ui.types'
import { useAiChatMarkdownRenderer } from '../markdown/context'
import { useMarkdownBlocks } from '../markdown/use-markdown-blocks'

/**
 * Renders the Markdown of the agent as HTML. The text is split in blocks and only the last one is
 * rendered again with each chunk when `streaming` is `true`, closing its open syntax (bold, code,
 * tables...) so the unfinished Markdown is not shown.
 *
 * The HTML comes from the renderer that is provided under `AI_CHAT_MARKDOWN_RENDERER_KEY`, or
 * from the default one, that escapes the raw HTML and the unsafe links. If the renderer fails,
 * the block is shown as plain text.
 *
 * @public
 */
defineOptions({ name: 'AiChatMarkdown' })

const props = defineProps({
  /** The Markdown to render. */
  content: {
    type: String,
    required: true,
  },
  /** Whether the content is still being received, so its last block has to be closed. */
  streaming: {
    type: Boolean,
    default: false,
  },
  /** Render the links (`true`) or only their text (`false`). */
  allowLinks: {
    type: Boolean,
    default: true,
  },
  /** Render the images (`true`) or only their alt text (`false`). */
  allowImages: {
    type: Boolean,
    default: false,
  },
  /** The classes to add to the elements of the component. */
  ui: Object as PropType<AiChatMarkdownUi>,
})

const blocks = useMarkdownBlocks({
  renderer: useAiChatMarkdownRenderer(),
  content: () => props.content,
  streaming: () => props.streaming,
  allowLinks: () => props.allowLinks,
  allowImages: () => props.allowImages,
})
</script>

<style lang="css">
/*
 * Structural rules only, without layer, colors or typography. Zero specificity (`:where`), so any
 * project class overrides them, and they win over the utilities and components layers.
 */

/* The margins of the first and last element of the message belong to the chat spacing. */
:where(.x-ai-chat-markdown-block:first-child > :first-child) {
  margin-top: 0;
}

:where(.x-ai-chat-markdown-block:last-child > :last-child) {
  margin-bottom: 0;
}

/* A wide table scrolls inside its container, not the whole list of messages. */
:where(.x-ai-chat-markdown-table) {
  max-width: 100%;
  overflow-x: auto;
}
</style>
