/**
 * Checks if the code runs in development, so the warnings about problems of the integration or of
 * the content do not fill the console of the users in production.
 *
 * @returns True unless the bundler of the host replaced `NODE_ENV` with `production`, or `process`
 * is not defined (it was not replaced by the bundler).
 * @internal
 */
export function isDevelopment(): boolean {
  const nodeEnv = getNodeEnv()
  return nodeEnv !== null && nodeEnv !== 'production'
}

/**
 * Checks if the code runs in a test, where `NODE_ENV` is `test`.
 *
 * @returns True if the bundler (or Node) set `NODE_ENV` to `test`.
 * @internal
 */
export function isTestEnvironment(): boolean {
  return getNodeEnv() === 'test'
}

/**
 * Reads `NODE_ENV`.
 *
 * @returns The value of `NODE_ENV`, or `null` if `process` is not defined (it was not replaced by
 * the bundler).
 * @internal
 */
function getNodeEnv(): string | undefined | null {
  try {
    // eslint-disable-next-line node/prefer-global/process
    return process.env.NODE_ENV
  } catch {
    return null
  }
}
