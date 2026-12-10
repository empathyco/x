import type { XComponentsAdapter } from '@empathyco/x-types'
import { interpolate } from '@empathyco/x-adapter'
import { platformAdapter } from '@empathyco/x-adapter-platform'
import { createMockAiChatAdapter } from './mock-agent/mock-agent'

/**
 * The agent of the AI chat of the demo, from the `VITE_AI_CHAT_AGENT_URL` env variable:
 *
 * - Not set: the mock agent (`mock-agent/`), with deterministic fixtures and no network, so the
 *   demo works offline.
 * - `platform`: the real agent of the platform adapter, built from the `instance` extra param.
 * - Any other value: the base URL of a real AG-UI agent, for example a local one
 *   (`http://localhost:8000/open/agent/v1`). The requests go to `<url>/<instance>/agui` and
 *   `<url>/<instance>/suggestions/followup`, as in the platform.
 *
 * @example
 * ```sh
 * VITE_AI_CHAT_AGENT_URL=platform pnpm run serve:demo
 * ```
 */
export const aiChatAgentUrl = import.meta.env.VITE_AI_CHAT_AGENT_URL?.trim() || undefined

/** Whether the AI chat of the demo talks to the mock agent. */
export const isMockAiChatAgent = !aiChatAgentUrl

/**
 * Gets the `aiChat` and `aiChatFollowups` endpoints of the demo, from {@link aiChatAgentUrl}.
 *
 * @returns The endpoints, to replace the ones of the adapter.
 */
function getAiChatEndpoints(): Pick<XComponentsAdapter, 'aiChat' | 'aiChatFollowups'> {
  if (!aiChatAgentUrl) {
    return createMockAiChatAdapter()
  }
  if (aiChatAgentUrl === 'platform') {
    return {}
  }
  const baseUrl = aiChatAgentUrl.replace(/\/+$/, '')
  return {
    aiChat: platformAdapter.aiChat.extends({
      endpoint: from => interpolate(`${baseUrl}/{extraParams.instance}/agui`, from),
    }),
    aiChatFollowups: platformAdapter.aiChatFollowups.extends({
      endpoint: from => interpolate(`${baseUrl}/{extraParams.instance}/suggestions/followup`, from),
    }),
  }
}

/** The `aiChat` and `aiChatFollowups` endpoints of the demo. */
export const demoAiChatEndpoints = getAiChatEndpoints()
