<template>
  <main class="ai-chat-demo">
    <h1>AI chat demo</h1>
    <p>
      Talks to the real agent of instance <code>{{ instance }}</code> (the one already live on
      <a href="https://github.com/empathyco/empathy-x" target="_blank" rel="noopener noreferrer">
        empathy-x
      </a>
      's <code>wmf</code> site), through the same <code>aiChat</code> adapter endpoint a real host
      uses: no mock, and with the same <code>forwardedProps</code> (<code>mode</code>,
      <code>language</code>, the tagging session) that site sends. Override the instance with
      <code>?instance=…</code> in the URL. Send a question, and click <strong>Stop</strong> while it
      is still answering to see the run end.
    </p>
    <AiChat
      class="ai-chat-demo__chat"
      welcome-text="Ask me anything."
      :disclaimer-text="`Talking to the real \`${instance}\` agent.`"
      placeholder="Ask something…"
      :forwarded-props="forwardedProps"
      data-test="ai-chat-demo"
    />
  </main>
</template>

<script setup lang="ts">
import type { SnippetConfig } from '@x/x-installer'
import { DefaultSessionService } from '@empathyco/x-utils'
import { useState } from '@x/composables'
import { XPlugin } from '@x/plugins'
import { AiChat } from '@x/x-modules/ai-chat'
import { computed, inject, onMounted } from 'vue'

/**
 * Demo page of the `AiChat` component (ENG-2775), wired to the real `aiChat` agent of the given
 * instance (`wmf` by default, already live in `empathy-x`), with no mocked adapter: the
 * `platformAdapter` installed for the whole demo app (see `base-config.ts`) is used as is, and
 * only the AI chat module's own `instance` extra param is set, so the rest of the demo keeps
 * using its own instance.
 *
 * `forwardedProps` mirrors the ones `empathy-x`'s `wmf` site sends (see its `src/ai-chat/components/ai-chat.vue`):
 * `mode: 'agent'` (without it, the backend's classifier routes product questions to a fast path
 * with no catalog tools), the snippet's `language`, and the tagging session when consent was
 * given.
 *
 * @public
 */
defineOptions({ name: 'AiChatDemo' })

const instance = new URL(location.href).searchParams.get('instance') ?? 'wmf'
const snippetConfig = inject<SnippetConfig>('snippetConfig')
const { consent } = useState('tagging')

const forwardedProps = computed(() => ({
  mode: 'agent',
  language: snippetConfig?.lang,
  ...(consent.value && { tagging: { session: DefaultSessionService.instance.getSessionId() } }),
}))

onMounted(() => {
  // The `aiChat` request URL is built from the module's own `instance` extra param (see
  // `getAiChatServiceUrl`), set here instead of through the global snippet config so the rest of
  // the demo is unaffected. No `env` is set, so the adapter targets the production agent, the one
  // `wmf` runs against.
  XPlugin.store.commit('x/aiChat/setParams', { instance })
})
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

.x-ai-chat-welcome,
.x-ai-chat-disclaimer {
  color: #666;
  font-size: 0.875rem;
}
</style>
