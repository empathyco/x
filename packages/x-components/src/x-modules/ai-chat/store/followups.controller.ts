import type { AiChatFollowup } from '@empathyco/x-types'
import type { AiChatState } from './types'
import { XPlugin } from '../../../plugins'
import { warnAiChat } from '../log'
import { canRequestFollowups, getFollowupsKey, getMaxFollowups, limitFollowups } from './utils'

/**
 * How the controller reads and writes the state of the module, so it works for both backends.
 *
 * @internal
 */
export interface AiChatFollowupsControllerOptions {
  /** Gets the current state of the module. */
  getState: () => AiChatState
  /** Sets the follow-ups of the state. */
  setFollowups: (followups: AiChatFollowup[]) => void
}

/**
 * The abort controllers of the follow-ups requests in flight, by the object that owns them (the
 * store).
 *
 * @internal
 */
const requestsByOwner = new WeakMap<object, AbortController>()

/** Whether the missing endpoint has already been reported. */
let hasWarnedMissingEndpoint = false

/**
 * Resets the warning of the missing endpoint. Only for tests.
 *
 * @internal
 */
export function resetFollowupsWarning(): void {
  hasWarnedMissingEndpoint = false
}

/**
 * Requests the follow-ups of the conversation through the
 * {@link XPlugin.adapter.aiChatFollowups | aiChatFollowups adapter} and saves them, if the
 * conversation has not moved on when the response arrives. A request in flight of the same owner
 * is aborted first.
 *
 * @remarks The adapter of the platform resolves a cancelled request with no follow-ups instead of
 * rejecting it, so the result is also checked against the state it was requested for.
 *
 * @param owner - The object that owns the request (the store). It must be stable across calls.
 * @param options - How to read and write the state.
 * @returns A promise that resolves when the request ends.
 * @internal
 */
export async function requestAiChatFollowups(
  owner: object,
  { getState, setFollowups }: AiChatFollowupsControllerOptions,
): Promise<void> {
  abortAiChatFollowups(owner)

  const requestState = getState()
  if (!canRequestFollowups(requestState)) {
    return
  }
  const endpoint = XPlugin.adapter.aiChatFollowups
  if (!endpoint) {
    if (!hasWarnedMissingEndpoint) {
      hasWarnedMissingEndpoint = true
      warnAiChat('The adapter has no `aiChatFollowups` endpoint, so there are no follow-ups.')
    }
    return
  }

  const controller = new AbortController()
  const { signal } = controller
  requestsByOwner.set(owner, controller)
  const key = getFollowupsKey(requestState)
  const max = getMaxFollowups(requestState)
  const isCurrent = () => {
    const state = getState()
    return !signal.aborted && state.status === 'finished' && getFollowupsKey(state) === key
  }

  try {
    const response = await endpoint(
      { conversationId: requestState.threadId, extraParams: requestState.params },
      { properties: { signal } },
    )
    if (isCurrent()) {
      setFollowups(limitFollowups(response?.followups, max))
    }
  } catch (error) {
    if (isCurrent()) {
      setFollowups([])
      warnAiChat('The follow-ups request failed.', error)
    }
  } finally {
    if (requestsByOwner.get(owner) === controller) {
      requestsByOwner.delete(owner)
    }
  }
}

/**
 * Aborts the follow-ups request in flight of the given owner, if any.
 *
 * @param owner - The owner of the request.
 * @internal
 */
export function abortAiChatFollowups(owner: object): void {
  requestsByOwner.get(owner)?.abort()
  requestsByOwner.delete(owner)
}
