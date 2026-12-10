<template>
  <main class="ai-chat-demo">
    <h1>AI chat demo</h1>
    <section v-if="isMockAiChatAgent" class="ai-chat-demo__agent" data-test="ai-chat-demo-agent">
      <p>
        Talking to the <strong>mock agent</strong>: no network, the same answer to the same
        question. Set <code>VITE_AI_CHAT_AGENT_URL</code> to talk to a real one.
      </p>
      <div class="ai-chat-demo__scenarios">
        <button
          v-for="scenario in mockScenarios"
          :key="scenario.name"
          type="button"
          :disabled="status === 'running'"
          data-test="ai-chat-demo-scenario"
          @click="ask(scenario.example)"
        >
          {{ scenario.name }}
        </button>
      </div>
    </section>
    <form v-else class="ai-chat-demo__config" @submit.prevent>
      <p data-test="ai-chat-demo-agent">
        Talking to the real agent: <code>{{ aiChatAgentUrl }}</code>
      </p>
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
    <p
      v-if="status === 'error'"
      class="ai-chat-demo__error"
      role="alert"
      data-test="ai-chat-demo-error"
    >
      The run failed: {{ error?.message
      }}<template v-if="error?.code"> ({{ error.code }})</template>
    </p>
    <AiChat
      class="ai-chat-demo__chat"
      welcome-text="Ask me anything."
      :disclaimer-text="
        isMockAiChatAgent ? 'Answers of the mock agent.' : `Talking to the \`${instance}\` agent.`
      "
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
import { use$x, useState } from '@x/composables'
import { XPlugin } from '@x/plugins'
import { AiChat } from '@x/x-modules/ai-chat'
import { computed, inject, reactive, ref, watch } from 'vue'
import { aiChatAgentUrl, isMockAiChatAgent } from './ai-chat-agent'
import AiChatDemoResult from './AiChatDemoResult.vue'
import AiChatDemoRow from './AiChatDemoRow.vue'
import { mockScenarios } from './mock-agent/fixtures'

/**
 * Demo page of the `AiChat` component. By default it talks to the mock AG-UI agent of
 * `mock-agent/`, which answers with deterministic fixtures and no network: text, tool calls,
 * the product fences of the temporary transport, an A2UI surface with `Result` nodes, and an
 * error. The `VITE_AI_CHAT_AGENT_URL` env variable points it to a real agent instead (see
 * `ai-chat-agent.ts`).
 *
 * The products of the answers are rendered with the `#result` slot (`AiChatDemoResult`), and the
 * A2UI catalog gets an extra `Row` component (`AiChatDemoRow`) through the `a2ui` prop.
 *
 * With a real agent, the instance and the `lang` default to the demo's own snippet config, and the
 * form lets a developer override them (and add more `pivots`) to try another instance without
 * touching the rest of the demo: only the AI chat module's own `instance` extra param is set, not
 * the global snippet config.
 *
 * `forwardedProps` carries `mode` and the tagging session at the root, and every search extra
 * param (`instance`, `lang`, and whatever is added in the form) in `pivots`.
 *
 * @public
 */
defineOptions({ name: 'AiChatDemo' })

const snippetConfig = inject<SnippetConfig>('snippetConfig')
const $x = use$x()
const { consent } = useState('tagging')
const { status, error } = useState('aiChat')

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

/**
 * Asks a question to the agent, as the prompt does.
 *
 * @param question - The question.
 */
function ask(question: string): void {
  void $x.emit('UserSentAChatMessage', {
    content: question,
    parameters: { forwardedProps: forwardedProps.value },
  })
}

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
    // `env` is set, so the platform adapter targets the production agent.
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

.ai-chat-demo__agent {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  border: 1px solid #d9d9d9;
  border-radius: 8px;
}

.ai-chat-demo__agent p {
  margin: 0;
}

.ai-chat-demo__scenarios {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.ai-chat-demo__scenarios button {
  padding: 4px 12px;
  border: 1px solid #0b74de;
  border-radius: 9999px;
  background: #fff;
  color: #0b74de;
  font: inherit;
  cursor: pointer;
}

.ai-chat-demo__scenarios button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.ai-chat-demo__error {
  margin: 0;
  padding: 8px 12px;
  border-radius: 8px;
  background: #fdecea;
  color: #c62828;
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
