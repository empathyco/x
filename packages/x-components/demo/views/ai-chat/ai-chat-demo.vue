<template>
  <main class="ai-chat-demo">
    <h1>AI chat demo</h1>
    <p>
      The agent is mocked (see <code>mock-ai-chat-adapter.ts</code>): it streams back a canned
      Markdown answer to any question, so <code>AiChat</code> (ENG-2775) can be tried end to end,
      with the Markdown renderer and the AG-UI store already built (ENG-2774, ENG-2772). Send a
      question, and click <strong>Stop</strong> while it is still answering to see the run end.
    </p>
    <AiChat
      class="ai-chat-demo__chat"
      welcome-text="Ask me anything about the x-components demo."
      disclaimer-text="Mocked agent: the answer is always the same canned Markdown text."
      placeholder="Ask something…"
      data-test="ai-chat-demo"
    />
  </main>
</template>

<script setup lang="ts">
import { XPlugin } from '@x/plugins'
import { AiChat } from '@x/x-modules/ai-chat'
import { onMounted } from 'vue'
import { mockAiChatAdapter } from './mock-ai-chat-adapter'

/**
 * Demo page of the `AiChat` component (ENG-2775), with a mocked `aiChat` adapter so the chat can
 * be tried without a real agent: see {@link mockAiChatAdapter}.
 *
 * @public
 */
defineOptions({ name: 'AiChatDemo' })

onMounted(() => {
  // Overrides the `aiChat` endpoint of the installed adapter with the mocked one, so this demo
  // page does not need a real agent. Dev-only: this route is not registered in production.
  Object.assign(XPlugin.adapter, { aiChat: mockAiChatAdapter })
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
