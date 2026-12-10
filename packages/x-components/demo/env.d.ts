/** The env variables of the demo, read from the environment or from a `.env.local` in `demo`. */
interface ImportMetaEnv {
  /** The agent of the AI chat (see `views/ai-chat/ai-chat-agent.ts`). Unset: the mock agent. */
  readonly VITE_AI_CHAT_AGENT_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
