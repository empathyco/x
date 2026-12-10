<template>
  <AiChatDock
    :ui="{
      card: 'xds:grid xds:gap-12 xds:rounded-lg xds:border xds:border-neutral-25 xds:bg-neutral-0 xds:p-16 xds:shadow-xl',
      closeButton: 'xds:button xds:button-circle xds:button-ghost xds:button-sm',
      question: 'xds:m-0 xds:pe-40 xds:text1-lg',
      form: 'xds:input-group xds:input-group-lead xds:w-full',
      input: 'xds:input',
      repeatButton: 'xds:input-group-button xds:input-group-button-ghost',
      sendButton: 'xds:input-group-button xds:input-group-button-primary',
    }"
  >
    <template #close-button><CrossIcon /></template>
    <template #send-button><ArrowRightIcon /></template>
  </AiChatDock>
  <AiChatModal
    :ui="{
      root: 'xds:bg-neutral-0',
      header: 'xds:gap-12 xds:border-b xds:border-neutral-25 xds:px-24 xds:py-12',
      backButton: 'xds:button xds:button-outlined xds:gap-8',
      searchContext: 'xds:text-neutral-50 xds:font-normal',
    }"
  >
    <template #header-extra>
      <span class="xds:ms-auto xds:text1-sm xds:text-neutral-50">{{ instance }} agent</span>
    </template>
    <AiChat
      welcome-text="Ask anything about your purchase."
      disclaimer-text="The AI can make mistakes."
      placeholder="Ask a question or try an idea"
      :forwarded-props="forwardedProps"
      :a2ui="{ catalog: { Row: AiChatDemoRow } }"
      :steps="{
        toolLabels,
        ui: {
          root: 'xds:text1-sm xds:text-neutral-50',
          list: 'xds:m-0 xds:mt-4 xds:list-none xds:border-s xds:border-neutral-25 xds:ps-12',
          step: 'xds:flex xds:items-center xds:gap-8 xds:py-2',
          stepQuery: 'xds:text-neutral-100',
        },
      }"
      :footprint="{
        routeLabels,
        ui: { root: 'xds:flex xds:flex-wrap xds:gap-x-16 xds:text1-sm xds:text-neutral-50' },
      }"
      :followups="{
        ui: {
          root: 'xds:m-0 xds:flex xds:flex-wrap xds:gap-8 xds:p-0',
          item: 'xds:flex xds:max-w-full xds:list-none',
          followup: 'xds:button xds:button-outlined xds:button-sm xds:rounded-full',
        },
      }"
      :ui="{
        root: 'xds:mx-auto xds:flex xds:min-h-0 xds:w-full xds:max-w-[864px] xds:flex-1 xds:flex-col xds:gap-12 xds:p-24',
        welcome: 'xds:text1 xds:text-neutral-50',
        disclaimer: 'xds:text1-sm xds:text-center xds:text-neutral-50',
      }"
      :messages="{
        ui: {
          root: 'xds:flex xds:min-h-0 xds:flex-1 xds:flex-col xds:gap-12 xds:overflow-y-auto',
          message: 'xds:max-w-[80%] xds:rounded-md xds:px-12 xds:py-8',
          userMessage: 'xds:self-end xds:bg-neutral-100 xds:text-neutral-0',
          assistantMessage: 'xds:self-start xds:bg-neutral-10',
        },
      }"
      :prompt="{
        ui: {
          root: 'xds:input-group xds:input-group-lead xds:w-full',
          input: 'xds:input xds:resize-none',
          sendButton: 'xds:input-group-button xds:input-group-button-primary',
          stopButton: 'xds:input-group-button xds:input-group-button-primary',
        },
      }"
    >
      <template #result="{ result }">
        <AiChatDemoResult :result="result" />
      </template>
    </AiChat>
  </AiChatModal>
</template>

<script setup lang="ts">
import type { SnippetConfig } from '@x/x-installer'
import type { AgUiCustomEventHandler } from '@x/x-modules/ai-chat'
import { DefaultSessionService } from '@empathyco/x-utils'
import { ArrowRightIcon, CrossIcon } from '@x/components'
import { useState } from '@x/composables'
import { XPlugin } from '@x/plugins'
import { AiChat, AiChatDock, AiChatModal } from '@x/x-modules/ai-chat'
import { computed, inject, watch } from 'vue'
import AiChatDemoResult from '../ai-chat/AiChatDemoResult.vue'
import AiChatDemoRow from '../ai-chat/AiChatDemoRow.vue'

/**
 * The AI chat of the home: the dock that the `AiChatButton` of the search box opens, and the
 * fullscreen chat it asks to. Styled with the `ui` prop of every component and the design system.
 * It talks to the mock agent of the AI chat demo, unless `VITE_AI_CHAT_AGENT_URL` is set (see
 * `ai-chat/ai-chat-agent.ts`).
 */
defineOptions({ name: 'HomeAiChat' })

const snippetConfig = inject<SnippetConfig>('snippetConfig')
const { consent } = useState('tagging')
const { params: extraParams } = useState('extraParams')
const { params: aiChatParams } = useState('aiChat')

/** The instance of the agent: the one of the demo, or the `aiChatInstance` URL param. */
const instance =
  new URLSearchParams(window.location.search).get('aiChatInstance') ??
  snippetConfig?.instance ??
  'empathy'

/** As in the AI chat demo: `mode` and the tagging session, and the extra params in `pivots`. */
const forwardedProps = computed(() => ({
  mode: 'agent',
  pivots: { ...extraParams.value, instance },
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
 * run, as the AI chat demo does.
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
  aiChatParams,
  ({ env, ...params }) => {
    // The AI chat module gets the extra params of the demo, `env: 'staging'` included, but the
    // staging agent does not accept requests from the demo. Without `env`, the adapter targets the
    // production agent, as the AI chat demo does.
    if (env !== undefined || params.instance !== instance) {
      XPlugin.store.commit('x/aiChat/setParams', { ...params, instance })
    }
  },
  { immediate: true },
)
</script>
