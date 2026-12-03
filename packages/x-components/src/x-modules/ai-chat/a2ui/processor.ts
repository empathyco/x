import type { A2uiComponentNode, A2uiSurface } from './types'
import { warnAiChat } from '../log'
import { cloneJson, setByJsonPointer } from './json-pointer'
import { A2UI_PROTOCOL_VERSION } from './types'

/**
 * Checks if a value is a plain object.
 *
 * @param value - The value to check.
 * @returns True if the value is an object that is not an array.
 */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * Checks if a value is a component of A2UI: an object with an `id` and a `component` name.
 *
 * @param value - The value to check.
 * @returns True if the value is a component.
 */
function isComponentNode(value: unknown): value is A2uiComponentNode {
  return isRecord(value) && typeof value.id === 'string' && typeof value.component === 'string'
}

/**
 * Applies the operations of the agent to build its surfaces.
 *
 * The operations are replayed from the first one, so the result only depends on the operations,
 * and the agent can send them as a whole snapshot or patch them. Each message of the v0.9 protocol
 * is handled:
 * - `createSurface`: creates the surface with its catalog. A surface that already exists is not
 * created again until it is deleted.
 * - `updateComponents`: adds the components to the surface, or replaces the ones with the same id.
 * - `updateDataModel`: sets (or removes if there is no `value`) the data that its `path` points
 * to. Without `path` it is the whole data model.
 * - `deleteSurface`: removes the surface.
 *
 * The invalid messages, and the ones of a surface that does not exist, are ignored.
 *
 * @param operations - The operations (A2UI messages) of the agent, in order.
 * @returns The surfaces, by id.
 * @internal
 */
export function processA2uiOperations(operations: readonly unknown[]): Map<string, A2uiSurface> {
  const surfaces = new Map<string, A2uiSurface>()

  operations.forEach(operation => {
    if (!isRecord(operation) || operation.version !== A2UI_PROTOCOL_VERSION) {
      warnAiChat('Ignoring an A2UI operation of an unsupported version or shape.', operation)
      return
    }
    if (isRecord(operation.createSurface)) {
      createSurface(surfaces, operation.createSurface)
    } else if (isRecord(operation.updateComponents)) {
      updateComponents(surfaces, operation.updateComponents)
    } else if (isRecord(operation.updateDataModel)) {
      updateDataModel(surfaces, operation.updateDataModel)
    } else if (isRecord(operation.deleteSurface)) {
      const { surfaceId } = operation.deleteSurface
      if (typeof surfaceId === 'string') {
        surfaces.delete(surfaceId)
      }
    } else {
      warnAiChat('Ignoring an unknown A2UI operation.', operation)
    }
  })

  return surfaces
}

/**
 * Gets the surface of an operation, if it exists.
 *
 * @param surfaces - The surfaces.
 * @param surfaceId - The id of the surface of the operation.
 * @returns The surface, or `undefined` if the operation is invalid or the surface does not exist.
 */
function getSurface(
  surfaces: Map<string, A2uiSurface>,
  surfaceId: unknown,
): A2uiSurface | undefined {
  const surface = typeof surfaceId === 'string' ? surfaces.get(surfaceId) : undefined
  if (!surface) {
    warnAiChat('Ignoring an A2UI operation of a surface that was not created.', surfaceId)
  }
  return surface
}

/**
 * Applies a `createSurface` message.
 *
 * @param surfaces - The surfaces to add the new one to.
 * @param message - The content of the message.
 */
function createSurface(surfaces: Map<string, A2uiSurface>, message: Record<string, unknown>): void {
  const { surfaceId, catalogId } = message
  if (typeof surfaceId !== 'string' || typeof catalogId !== 'string') {
    warnAiChat('Ignoring a createSurface without surfaceId or catalogId.', message)
  } else if (surfaces.has(surfaceId)) {
    warnAiChat('Ignoring a createSurface of a surface that already exists.', surfaceId)
  } else {
    surfaces.set(surfaceId, { surfaceId, catalogId, components: {}, dataModel: {} })
  }
}

/**
 * Applies an `updateComponents` message.
 *
 * @param surfaces - The surfaces.
 * @param message - The content of the message.
 */
function updateComponents(
  surfaces: Map<string, A2uiSurface>,
  message: Record<string, unknown>,
): void {
  const surface = getSurface(surfaces, message.surfaceId)
  if (!surface || !Array.isArray(message.components)) {
    return
  }
  const components = { ...surface.components }
  message.components.forEach((component: unknown) => {
    if (isComponentNode(component)) {
      // Cloned, so the surface never shares the objects of the operations.
      components[component.id] = cloneJson(component)
    } else {
      warnAiChat('Ignoring an A2UI component without id or component name.', component)
    }
  })
  surfaces.set(surface.surfaceId, { ...surface, components })
}

/**
 * Applies an `updateDataModel` message.
 *
 * @param surfaces - The surfaces.
 * @param message - The content of the message.
 */
function updateDataModel(
  surfaces: Map<string, A2uiSurface>,
  message: Record<string, unknown>,
): void {
  const surface = getSurface(surfaces, message.surfaceId)
  if (!surface) {
    return
  }
  const path = typeof message.path === 'string' ? message.path : '/'
  const dataModel = setByJsonPointer(surface.dataModel, path, message.value)
  surfaces.set(surface.surfaceId, { ...surface, dataModel: dataModel ?? {} })
}
