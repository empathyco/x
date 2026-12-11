<template>
  <main class="ai-chat-demo">
    <h1>AI chat demo</h1>
    <form class="ai-chat-demo__config" @submit.prevent>
      <label class="ai-chat-demo__field">
        <span>Instance</span>
        <input v-model="instance" type="text" data-test="ai-chat-demo-instance" />
      </label>
      <label class="ai-chat-demo__field">
        <span>Lang</span>
        <input v-model="lang" type="text" data-test="ai-chat-demo-lang" />
      </label>
      <fieldset class="ai-chat-demo__pivots">
        <legend>More <code>pivots</code></legend>
        <div v-for="(pivot, index) in extraPivots" :key="index" class="ai-chat-demo__pivot-row">
          <input
            v-model="pivot.key"
            type="text"
            placeholder="key"
            data-test="ai-chat-demo-pivot-key"
          />
          <input
            v-model="pivot.value"
            type="text"
            placeholder="value"
            data-test="ai-chat-demo-pivot-value"
          />
          <button
            type="button"
            aria-label="Remove pivot"
            data-test="ai-chat-demo-remove-pivot"
            @click="removePivot(index)"
          >
            ✕
          </button>
        </div>
        <button type="button" data-test="ai-chat-demo-add-pivot" @click="addPivot">
          + Add pivot
        </button>
      </fieldset>
      <p class="ai-chat-demo__forwarded-props" data-test="ai-chat-demo-forwarded-props">
        <code>forwardedProps</code>: {{ forwardedProps }}
      </p>
    </form>
    <AiChat
      class="ai-chat-demo__chat"
      welcome-text="Ask me anything."
      :disclaimer-text="`Talking to the real \`${instance}\` agent.`"
      placeholder="Ask something…"
      :forwarded-props="forwardedProps"
      :ui="{ content: 'xds:prose' }"
      :steps="{ toolLabels }"
      :footprint="{ routeLabels }"
      :a2ui="{ catalog: { Row: AiChatDemoRow } }"
      data-test="ai-chat-demo"
    >
      <template #result="{ result }">
        <AiChatDemoResult :result="result" />
      </template>
    </AiChat>
  </main>
</template>

<script setup lang="ts">
import type { SnippetConfig } from '@x/x-installer'
import type { AgUiCustomEventHandler } from '@x/x-modules/ai-chat'
import { DefaultSessionService } from '@empathyco/x-utils'
import { useState } from '@x/composables'
import { XPlugin } from '@x/plugins'
import { AiChat } from '@x/x-modules/ai-chat'
import { computed, inject, reactive, ref, watch } from 'vue'
import AiChatDemoResult from './AiChatDemoResult.vue'
import AiChatDemoRow from './AiChatDemoRow.vue'

/**
 * Demo page of the `AiChat` component (ENG-2775), wired to the real `aiChat` agent, with no
 * mocked adapter: the `platformAdapter` installed for the whole demo app (see `base-config.ts`)
 * is used as is.
 *
 * The instance and the `lang` default to the demo's own snippet config, and the form lets a
 * developer override them (and add more `pivots`) to try another instance without touching the
 * rest of the demo: only the AI chat module's own `instance` extra param is set (see
 * `getAiChatServiceUrl`), not the global snippet config.
 *
 * The products of the answers are rendered with the `#result` slot (`AiChatDemoResult`), and the
 * A2UI catalog gets an extra `Row` component (`AiChatDemoRow`) through the `a2ui` prop.
 *
 * `forwardedProps` carries `mode` and the tagging session at the root, and every search extra
 * param (`instance`, `lang`, and whatever is added in the form) in `pivots`.
 *
 * @public
 */
defineOptions({ name: 'AiChatDemo' })

const snippetConfig = inject<SnippetConfig>('snippetConfig')
const { consent } = useState('tagging')

const instance = ref(snippetConfig?.instance ?? 'empathy')
const lang = ref(snippetConfig?.lang ?? 'en')
const extraPivots = reactive<Array<{ key: string; value: string }>>([])

/** Adds an empty row to {@link extraPivots}. */
function addPivot(): void {
  extraPivots.push({ key: '', value: '' })
}

/**
 * Removes the row at the given index from {@link extraPivots}.
 *
 * @param index - The index of the row to remove.
 */
function removePivot(index: number): void {
  extraPivots.splice(index, 1)
}

const pivots = computed<Record<string, string>>(() => ({
  instance: instance.value,
  lang: lang.value,
  ...Object.fromEntries(
    extraPivots.filter(pivot => pivot.key.length > 0).map(pivot => [pivot.key, pivot.value]),
  ),
}))

const forwardedProps = computed(() => ({
  mode: 'agent',
  pivots: pivots.value,
  ...(consent.value && { tagging: { session: DefaultSessionService.instance.getSessionId() } }),
}))

/** Labels of the tools of the agent, shown in the steps of each answer. */
const toolLabels = {
  docs_search: 'Searching the knowledge base',
  catalog_search: 'Searching the catalog',
  catalog_semantic: 'Looking for similar products',
  list_documents: 'Exploring collections',
  fetch_chunks: 'Reading documents',
  grep_chunks: 'Searching the documents',
}

/** Labels of the routes of the agent, shown in the footprint of each answer. */
const routeLabels = { fast: 'Fast', agent: 'Agent' }

/**
 * Sets the footprint of the run from the `metadata` event the agent sends at the end of each
 * run. Only for this demo: the temporary transport of the module will do it (see #2223).
 */
const setFootprintFromMetadata: AgUiCustomEventHandler = event => {
  const value = event.value as
    | { path?: string; totalDurationMs?: number; tokensUsed?: { total?: number } }
    | undefined
  XPlugin.store.commit('x/aiChat/setRunFootprint', {
    route: value?.path,
    durationMs: value?.totalDurationMs,
    tokens: value?.tokensUsed?.total,
  })
}
XPlugin.store.commit('x/aiChat/mergeConfig', {
  customEventHandlers: { metadata: setFootprintFromMetadata },
})

watch(
  instance,
  newInstance => {
    // The `aiChat` request URL is built from the module's own `instance` extra param, set here
    // instead of through the global snippet config so the rest of the demo is unaffected. No
    // `env` is set, so the adapter targets the production agent.
    XPlugin.store.commit('x/aiChat/setParams', { instance: newInstance })
  },
  { immediate: true },
)
</script>

<style lang="css" scoped>
.ai-chat-demo {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 640px;
  margin: 0 auto;
  padding: 24px;
}

.ai-chat-demo__config {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  border: 1px solid #d9d9d9;
  border-radius: 8px;
}

.ai-chat-demo__field {
  display: flex;
  align-items: center;
  gap: 8px;
}

.ai-chat-demo__field span {
  width: 64px;
  flex: none;
}

.ai-chat-demo__field input {
  flex: 1 1 auto;
  padding: 4px 8px;
  border-radius: 6px;
  border: 1px solid #d9d9d9;
  font: inherit;
}

.ai-chat-demo__pivots {
  display: flex;
  flex-direction: column;
  gap: 8px;
  border: none;
  padding: 0;
  margin: 0;
}

.ai-chat-demo__pivot-row {
  display: flex;
  gap: 8px;
}

.ai-chat-demo__pivot-row input {
  flex: 1 1 auto;
  padding: 4px 8px;
  border-radius: 6px;
  border: 1px solid #d9d9d9;
  font: inherit;
}

.ai-chat-demo__forwarded-props {
  font-family: monospace;
  font-size: 0.75rem;
  color: #666;
  word-break: break-word;
}

.ai-chat-demo__chat {
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 70vh;
  border: 1px solid #d9d9d9;
  border-radius: 12px;
  padding: 16px;
}
</style>

<style lang="css">
.x-ai-chat-messages {
  flex: 1 1 auto;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.x-ai-chat-message {
  max-width: 80%;
  padding: 8px 12px;
  border-radius: 12px;
  line-height: 1.4;
}

.x-ai-chat-message--user {
  align-self: flex-end;
  background: #0b74de;
  color: #fff;
}

.x-ai-chat-message--assistant {
  align-self: flex-start;
  background: #f1f1f1;
  color: #1a1a1a;
}

.x-ai-chat-prompt {
  display: flex;
  gap: 8px;
}

.x-ai-chat-prompt-input {
  flex: 1 1 auto;
  resize: none;
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid #d9d9d9;
  font: inherit;
}

.x-ai-chat-prompt-send-button,
.x-ai-chat-prompt-stop-button {
  padding: 8px 16px;
  border-radius: 8px;
  border: none;
  background: #0b74de;
  color: #fff;
  cursor: pointer;
}

.x-ai-chat-prompt-send-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.x-ai-chat-prompt-stop-button {
  background: #c62828;
}

.x-ai-chat-followups-item {
  display: flex;
  max-width: 100%;
  margin: 0;
}

.x-ai-chat-followup {
  max-width: 100%;
  padding: 6px 14px;
  border: 1px solid #d9d9d9;
  border-radius: 9999px;
  background: #fff;
  color: #0b74de;
  font: inherit;
  text-align: start;
  overflow-wrap: anywhere;
  cursor: pointer;
}

.x-ai-chat-followup:hover {
  border-color: #0b74de;
  background: #f1f1f1;
}

.x-ai-chat-followup:focus-visible {
  outline: 2px solid #0b74de;
  outline-offset: 2px;
}

.x-ai-chat-steps,
.x-ai-chat-footprint {
  align-self: flex-start;
  color: #666;
  font-size: 0.8125rem;
}

.x-ai-chat-steps-list {
  margin: 4px 0 0;
  padding-inline-start: 12px;
  list-style: none;
  border-inline-start: 1px solid #d9d9d9;
}

.x-ai-chat-step {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 2px 0;
}

.x-ai-chat-step-icon {
  width: 14px;
  height: 14px;
}

.x-ai-chat-step-query {
  color: #1a1a1a;
}

.x-ai-chat-footprint {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 16px;
  font-size: 0.75rem;
}

.x-ai-chat-welcome,
.x-ai-chat-disclaimer {
  color: #666;
  font-size: 0.875rem;
}
</style>
