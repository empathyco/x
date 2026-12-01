import type { Interrupt, Message, ResumeEntry } from '@ag-ui/client'

/**
 * Removes the tool calls that never got a result from the given messages, and the assistant
 * messages that are left empty.
 *
 * @remarks A run that is stopped or fails during a tool call leaves the call with incomplete
 * arguments and no `tool` result message. Many LLM backends reject a history like that, so it is
 * repaired before the next run. Only the messages of that run are repaired.
 *
 * @param messages - The messages of the conversation.
 * @param repairableIds - Ids of the messages that can be repaired (the ones of the failed run).
 * @returns The repaired messages, or the same array if nothing changed.
 * @internal
 */
export function removeIncompleteToolCalls(
  messages: readonly Message[],
  repairableIds: ReadonlySet<string>,
): readonly Message[] {
  const answered = new Set(
    messages.flatMap(message => (message.role === 'tool' ? [message.toolCallId] : [])),
  )
  let changed = false
  const repaired = messages.flatMap<Message>(message => {
    if (
      message.role !== 'assistant' ||
      !repairableIds.has(message.id) ||
      !message.toolCalls?.some(({ id }) => !answered.has(id))
    ) {
      return [message]
    }
    changed = true
    const toolCalls = message.toolCalls.filter(({ id }) => answered.has(id))
    if (toolCalls.length === 0 && !message.content) {
      return []
    }
    const { toolCalls: _removed, ...rest } = message
    return [toolCalls.length > 0 ? { ...rest, toolCalls } : rest]
  })
  return changed ? repaired : messages
}

/**
 * Completes the `resume` of a run with the pending interrupts it does not address, cancelling
 * them.
 *
 * @remarks The AG-UI client refuses to run while an interrupt is pending and not addressed, so a
 * new message would lock the conversation. Sending a new message means the user moved on, so the
 * pending interrupts are cancelled.
 *
 * @param pendingInterrupts - The pending interrupts of the thread.
 * @param resume - The resume entries given for the run, if any.
 * @returns The resume entries to send, or `undefined` if there is nothing to resume.
 * @internal
 */
export function cancelUnaddressedInterrupts(
  pendingInterrupts: readonly Interrupt[],
  resume: readonly ResumeEntry[] = [],
): ResumeEntry[] | undefined {
  const addressed = new Set(resume.map(({ interruptId }) => interruptId))
  const cancelled = pendingInterrupts
    .filter(({ id }) => !addressed.has(id))
    .map(({ id }): ResumeEntry => ({ interruptId: id, status: 'cancelled' }))
  const entries = [...resume, ...cancelled]
  return entries.length > 0 ? entries : undefined
}
