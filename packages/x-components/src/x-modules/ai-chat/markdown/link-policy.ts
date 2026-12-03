const ALLOWED_SCHEMES = new Set(['http', 'https', 'mailto'])
const SCHEME_REGEX = /^([a-z][a-z0-9+.-]*):/

/**
 * Checks if the text has spaces or control characters.
 *
 * @param text - The text.
 * @returns `true` if it has any.
 */
function hasForbiddenCharacters(text: string): boolean {
  return Array.from(text).some(char => {
    const code = char.charCodeAt(0)
    return code <= 32 || (code >= 127 && code <= 159)
  })
}

/**
 * Checks if a URL of a link or an image can be rendered. It only accepts the `http`, `https` and
 * `mailto` protocols, and the relative URLs (`/page`, `./page`, `page`, `#id`, `?q=a`). It
 * rejects the URLs of another host without protocol (`//host`), the unknown protocols and the
 * URLs with spaces or control characters.
 *
 * @param url - The URL, already normalized by the Markdown parser.
 * @returns `true` if the URL is allowed.
 *
 * @internal
 */
export function isAllowedMarkdownUrl(url: string): boolean {
  const value = url.toLowerCase()
  if (!value || hasForbiddenCharacters(value)) {
    return false
  }
  const scheme = SCHEME_REGEX.exec(value)?.[1]
  if (scheme) {
    return ALLOWED_SCHEMES.has(scheme)
  }
  // A URL without protocol is relative, but `//host` is interpreted by the browsers as a URL of
  // another host. (The parser encodes the backslashes before this check, so `/\host` is a path.)
  return !value.startsWith('//')
}
