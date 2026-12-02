import type { ActivityMessage } from '@ag-ui/client'
import { AI_CHAT_A2UI_ACTIVITY_TYPE } from './types'

/**
 * Gets the A2UI operations of an activity message of the agent. They are the `operations` of its
 * content.
 *
 * @param activity - The activity message.
 * @returns The operations, or none if the activity is not an A2UI surface.
 * @public
 */
export function getA2uiOperations(activity: ActivityMessage): unknown[] {
  const { operations } = activity.content as { operations?: unknown }
  return activity.activityType === AI_CHAT_A2UI_ACTIVITY_TYPE && Array.isArray(operations)
    ? (operations as unknown[])
    : []
}
