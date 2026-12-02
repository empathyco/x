import type { Component } from 'vue'
import A2uiResult from './components/a2ui-result.vue'

/**
 * Identifier of the A2UI catalog that the AI chat renders by default. The agent sends it in the
 * `createSurface` operation of its surfaces.
 *
 * @public
 */
export const AI_CHAT_A2UI_CATALOG_ID = 'empathy/ai-mode/v1'

/**
 * The components that an A2UI surface can render, by the name that the agent uses in the
 * `component` property of its nodes. The Vue component receives the properties of the node (with
 * their data bindings already resolved) as props, and the children of the node in its default slot.
 *
 * @remarks The properties come from the agent, so only the ones that the component declares as props
 * are passed to it. A component must not spread its props or attributes into the DOM (for example
 * with `v-bind="$props"` or `v-html`), or the agent could inject HTML or styles in the page.
 *
 * @public
 */
export type A2uiCatalog = Readonly<Record<string, Component>>

/**
 * The default A2UI catalog of the AI chat. It only has `Result`, which renders the `#result` slot
 * with the result that the agent sends in its `result` property (an item of the `catalog.content`
 * of the search API), mapped with the AI chat result schema.
 *
 * @public
 */
export const aiChatA2uiCatalog: A2uiCatalog = Object.freeze({ Result: A2uiResult })
