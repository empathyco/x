/**
 * Warns about a problem of the content of the agent (A2UI or Markdown). It only logs in
 * development, as the renderer must never break the chat nor fill the console of the users.
 *
 * @param message - The message to log.
 * @param details - Extra data to log with the message.
 * @internal
 */
export function warnAiChat(message: string, ...details: unknown[]): void {
  let isDevelopment = false
  try {
    // eslint-disable-next-line node/prefer-global/process
    isDevelopment = process.env.NODE_ENV !== 'production'
  } catch {
    // `process` is not defined (it was not replaced by the bundler): do not log.
  }
  if (isDevelopment) {
    console.warn(`[ai-chat] ${message}`, ...details)
  }
}
