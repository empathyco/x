import type { A2uiChildList, A2uiDataBinding } from './types'
import { warnAiChat } from '../log'
import { escapeJsonPointerSegment, getByJsonPointer, resolveJsonPointer } from './json-pointer'

/** Maximum number of children that a template generates, so a huge list cannot freeze the chat. */
export const A2UI_MAX_TEMPLATE_CHILDREN = 100

/**
 * A child to render: the component and the scope of the data model it is rendered with.
 *
 * @internal
 */
export interface A2uiChildReference {
  /** Id of the component of the child. */
  id: string
  /** JSON Pointer of the item of the template that the child is rendered for. */
  scope: string
}

/**
 * Checks if a value is a data binding: an object with only a `path`.
 *
 * @param value - The value to check.
 * @returns True if the value is a data binding.
 * @internal
 */
export function isDataBinding(value: unknown): value is A2uiDataBinding {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    Object.keys(value).length === 1 &&
    typeof (value as A2uiDataBinding).path === 'string'
  )
}

/** Maximum depth of the values that are resolved, so a huge literal cannot freeze the chat. */
const MAX_VALUE_DEPTH = 8

/**
 * Resolves the value of a property of a component. Data bindings are replaced by the value that
 * their path points to, and anything else is a literal. The bindings inside literal objects and
 * arrays are resolved too.
 *
 * @param value - The value of the property.
 * @param dataModel - The data model of the surface.
 * @param scope - The JSON Pointer that relative paths are resolved from.
 * @returns The value of the property.
 * @internal
 */
export function resolveDynamicValue(value: unknown, dataModel: unknown, scope: string): unknown {
  return resolveValue(value, dataModel, scope, 0)
}

/**
 * Resolves a value, and the values inside it.
 *
 * @param value - The value to resolve.
 * @param dataModel - The data model of the surface.
 * @param scope - The JSON Pointer that relative paths are resolved from.
 * @param depth - The depth of the value inside the property.
 * @returns The resolved value.
 */
function resolveValue(value: unknown, dataModel: unknown, scope: string, depth: number): unknown {
  if (typeof value !== 'object' || value === null || depth > MAX_VALUE_DEPTH) {
    return value
  }
  if (isDataBinding(value)) {
    return getByJsonPointer(dataModel, resolveJsonPointer(scope, value.path))
  }
  if (Array.isArray(value)) {
    return value.map(item => resolveValue(item, dataModel, scope, depth + 1))
  }
  if ('call' in value) {
    warnAiChat('Function calls are not supported.', value)
    return undefined
  }
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [
      key,
      resolveValue(item, dataModel, scope, depth + 1),
    ]),
  )
}

/**
 * Resolves the children of a component: the static ids, or one child per item of the list of the
 * template.
 *
 * @param children - The `children` property of the component.
 * @param dataModel - The data model of the surface.
 * @param scope - The scope of the component.
 * @returns The children to render.
 * @internal
 */
export function resolveChildren(
  children: unknown,
  dataModel: unknown,
  scope: string,
): A2uiChildReference[] {
  if (Array.isArray(children)) {
    return (children as unknown[])
      .filter((id): id is string => typeof id === 'string')
      .map(id => ({ id, scope }))
  }
  if (typeof children === 'object' && children !== null) {
    const { componentId, path } = children as Partial<Exclude<A2uiChildList, string[]>>
    if (typeof componentId !== 'string' || typeof path !== 'string') {
      return []
    }
    const listPath = resolveJsonPointer(scope, path)
    const list = getByJsonPointer(dataModel, listPath)
    if (!Array.isArray(list)) {
      return []
    }
    return list.slice(0, A2UI_MAX_TEMPLATE_CHILDREN).map((_, index) => ({
      id: componentId,
      scope: `${listPath === '/' ? '' : listPath}/${escapeJsonPointerSegment(index)}`,
    }))
  }
  return []
}
