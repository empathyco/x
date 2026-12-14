<template>
  <div class="ai-chat-demo-row" data-test="ai-chat-demo-row">
    <slot />
  </div>
</template>

<script setup lang="ts">
/**
 * An extra component of the A2UI catalog of the demo: `Row` lays out its children (the `Result`
 * nodes of the agent) in a horizontal list that scrolls. It is added through the `a2ui` prop of
 * `AiChat`: `:a2ui="{ catalog: { Row: AiChatDemoRow } }"`.
 *
 * It declares no props, so the properties of the node, which come from the agent, never reach the
 * DOM.
 */
defineOptions({ name: 'AiChatDemoRow', inheritAttrs: false })
</script>

<style lang="css" scoped>
.ai-chat-demo-row {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 4px;
}
</style>
