/**
 * Version of the A2UI protocol that the AI chat renderer implements.
 *
 * @internal
 */
export const A2UI_PROTOCOL_VERSION = 'v0.9'

/**
 * Type of the AG-UI activity messages that carry the A2UI operations of a surface.
 *
 * @internal
 */
export const AI_CHAT_A2UI_ACTIVITY_TYPE = 'a2ui-surface'

/**
 * A component of an A2UI surface, as the agent sends it: a flat node with the `id` of the
 * component, the name of the catalog `component`, and its properties.
 *
 * @internal
 */
export interface A2uiComponentNode {
  /** Unique identifier of the component in its surface. The root one is `root`. */
  id: string
  /** Name of the component in the catalog of the surface. */
  component: string
  /** Properties of the component: literals, data bindings or the ids of its children. */
  [property: string]: unknown
}

/**
 * Reference to a value of the data model of a surface.
 *
 * @internal
 */
export interface A2uiDataBinding {
  /** JSON Pointer to the value. Relative to the item of the template if it does not start with `/`. */
  path: string
}

/**
 * Template that generates a child for each item of a list of the data model.
 *
 * @internal
 */
export interface A2uiChildTemplate {
  /** Component used as the template of each child. */
  componentId: string
  /** JSON Pointer to the list of the data model. */
  path: string
}

/**
 * The children of a component: a static list of ids, or a template over a list of the data model.
 *
 * @internal
 */
export type A2uiChildList = string[] | A2uiChildTemplate

/**
 * A surface of A2UI, built from the operations sent by the agent.
 *
 * @internal
 */
export interface A2uiSurface {
  /** Unique identifier of the surface. */
  surfaceId: string
  /** Identifier of the catalog that the agent used to build the surface. */
  catalogId: string
  /** Components of the surface by id. */
  components: Readonly<Record<string, A2uiComponentNode>>
  /** Data model of the surface, where the data bindings point to. */
  dataModel: unknown
}
