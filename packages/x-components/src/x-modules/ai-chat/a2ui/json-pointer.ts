/** Keys that are never read nor written, to not touch the prototypes. */
const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype'])

/**
 * Splits a JSON Pointer (RFC 6901) into its unescaped segments.
 *
 * @param pointer - The pointer. I.e. `/products/0/name`.
 * @returns The segments, or `undefined` if the pointer is not valid.
 * @internal
 */
export function parseJsonPointer(pointer: string): string[] | undefined {
  if (pointer === '' || pointer === '/') {
    return []
  }
  if (!pointer.startsWith('/')) {
    return undefined
  }
  return pointer
    .slice(1)
    .split('/')
    .map(segment => segment.replace(/~1/g, '/').replace(/~0/g, '~'))
}

/**
 * Escapes a segment to be part of a JSON Pointer.
 *
 * @param segment - The segment to escape.
 * @returns The escaped segment.
 * @internal
 */
export function escapeJsonPointerSegment(segment: string | number): string {
  return String(segment).replace(/~/g, '~0').replace(/\//g, '~1')
}

/**
 * Joins a base JSON Pointer with a path. An absolute path (starting with `/`) ignores the base,
 * and an empty path or `.` is the base itself.
 *
 * @param basePath - The pointer of the scope. I.e. the item of a template: `/products/2`.
 * @param path - The absolute path, or relative to the base.
 * @returns The absolute JSON Pointer.
 * @internal
 */
export function resolveJsonPointer(basePath: string, path: string): string {
  if (path.startsWith('/')) {
    return path
  }
  const base = basePath.length > 1 && basePath.endsWith('/') ? basePath.slice(0, -1) : basePath
  if (path === '' || path === '.') {
    return base || '/'
  }
  return `${base === '/' ? '' : base}/${path}`
}

/**
 * Checks if a value can be traversed by a JSON Pointer.
 *
 * @param value - The value to check.
 * @returns True if it is an object or an array.
 */
function isContainer(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

/**
 * Gets the value that a JSON Pointer points to.
 *
 * @param root - The document.
 * @param pointer - The JSON Pointer.
 * @returns The value, or `undefined` if the pointer is not valid or there is nothing there.
 * @internal
 */
export function getByJsonPointer(root: unknown, pointer: string): unknown {
  const segments = parseJsonPointer(pointer)
  if (!segments) {
    return undefined
  }
  let current = root
  for (const segment of segments) {
    if (!isContainer(current) || UNSAFE_KEYS.has(segment)) {
      return undefined
    }
    if (!Object.prototype.hasOwnProperty.call(current, segment)) {
      return undefined
    }
    current = current[segment]
  }
  return current
}

/**
 * Deeply clones a JSON value, skipping the keys that could pollute a prototype. The values of the
 * agent are cloned before storing them, so the data model never shares them with its source.
 *
 * @param value - The value to clone.
 * @returns The clone.
 * @internal
 */
export function cloneJson<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map(cloneJson) as T
  }
  if (isContainer(value)) {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([key]) => !UNSAFE_KEYS.has(key))
        .map(([key, item]) => [key, cloneJson(item)]),
    ) as T
  }
  return value
}

/**
 * Sets (or removes if the value is `undefined`) the value that a JSON Pointer points to, creating
 * the containers on the way. It does not mutate the document: it returns the new one.
 *
 * @param root - The document.
 * @param pointer - The JSON Pointer.
 * @param value - The new value. The key is removed if it is `undefined`.
 * @returns The new document, or the same one if the pointer is not valid.
 * @internal
 */
export function setByJsonPointer(root: unknown, pointer: string, value: unknown): unknown {
  const segments = parseJsonPointer(pointer)
  if (!segments || segments.some(segment => UNSAFE_KEYS.has(segment))) {
    return root
  }
  return setSegments(root, segments, value === undefined ? undefined : cloneJson(value))
}

/**
 * Sets a value in a copy of the container, following the segments.
 *
 * @param node - The current container (or any value, that is replaced by a new container).
 * @param segments - The remaining segments.
 * @param value - The value to set.
 * @returns The new container, or the value if there are no segments left.
 */
function setSegments(node: unknown, segments: string[], value: unknown): unknown {
  if (segments.length === 0) {
    return value
  }
  const [segment, ...rest] = segments
  const container: Record<string, unknown> | unknown[] = Array.isArray(node)
    ? [...(node as unknown[])]
    : isContainer(node)
      ? { ...node }
      : /^\d+$/.test(segment) || segment === '-'
        ? []
        : {}
  const key = Array.isArray(container) && segment === '-' ? String(container.length) : segment
  if (Array.isArray(container) && !(/^\d+$/.test(key) && Number(key) <= container.length)) {
    // Only the items of the array and the next one can be set: no holes, no other properties.
    return container
  }
  const current = (container as Record<string, unknown>)[key]
  if (rest.length === 0 && value === undefined) {
    if (Array.isArray(container)) {
      container.splice(Number(key), 1)
    } else {
      Reflect.deleteProperty(container, key)
    }
    return container
  }
  ;(container as Record<string, unknown>)[key] = setSegments(current, rest, value)
  return container
}
