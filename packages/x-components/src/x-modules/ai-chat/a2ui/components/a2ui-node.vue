<script lang="ts">
import type { Component, VNode } from 'vue'
import type { A2uiChildReference } from '../resolve'
import { camelize, defineComponent, h, inject, onErrorCaptured } from 'vue'
import { warnAiChat } from '../../log'
import { A2UI_RENDER_CONTEXT } from '../context'
import { resolveChildren, resolveDynamicValue } from '../resolve'

/** Maximum depth of components, so a component that contains itself does not freeze the chat. */
const MAX_DEPTH = 32

/**
 * Gets the names of the props that a component of the catalog declares.
 *
 * @param component - The component of the catalog.
 * @returns The names of its props, in camel case.
 */
function getDeclaredProps(component: Component): Set<string> {
  const props = (component as { props?: unknown }).props
  const names = Array.isArray(props)
    ? (props as string[])
    : typeof props === 'object' && props !== null
      ? Object.keys(props)
      : []
  return new Set(names.map(camelize))
}

/**
 * Renders a component of an A2UI surface with the component of the catalog that its `component`
 * name points to. It renders nothing if the component does not exist, is unknown, or fails: the
 * chat must never break because of the content of the agent.
 *
 * @internal
 */
const A2uiNode = defineComponent({
  name: 'AiChatA2uiNode',
  props: {
    /** Id of the component to render. */
    id: { type: String, required: true },
    /** JSON Pointer of the item of the data model that the component is rendered for. */
    scope: { type: String, default: '' },
    /** Number of components that contain this one. */
    depth: { type: Number, default: 0 },
  },
  setup(props) {
    const getContext = inject(A2UI_RENDER_CONTEXT)

    onErrorCaptured((error, _instance, info) => {
      warnAiChat(`The component "${props.id}" failed (${info}).`, error)
      // The failing component renders nothing, and the error does not go any further.
      return false
    })

    return (): VNode | null => {
      const context = getContext?.()
      if (!context || props.depth > MAX_DEPTH) {
        warnAiChat(`The component "${props.id}" is too deep, or it is out of a surface.`)
        return null
      }
      const { surface, catalog } = context
      const node = surface.components[props.id]
      if (!node) {
        warnAiChat(`The component "${props.id}" does not exist in the surface.`)
        return null
      }
      const component = Object.prototype.hasOwnProperty.call(catalog, node.component)
        ? catalog[node.component]
        : undefined
      if (!component) {
        warnAiChat(`The component "${node.component}" is not in the catalog.`)
        return null
      }

      const { id: _id, component: _name, children, ...properties } = node
      // The properties come from the agent: only the ones that the component declares as props are
      // passed. Anything else (`innerHTML`, `style`, `class`, `onClick`...) would fall through as an
      // attribute of its root element, and the agent could inject HTML or styles in the page.
      const declaredProps = getDeclaredProps(component)
      const resolvedProperties = Object.fromEntries(
        Object.entries(properties)
          .filter(([name]) => declaredProps.has(camelize(name)))
          .map(([name, value]) => [
            name,
            resolveDynamicValue(value, surface.dataModel, props.scope),
          ]),
      )
      const childReferences: A2uiChildReference[] = resolveChildren(
        children,
        surface.dataModel,
        props.scope,
      )
      return h(component, resolvedProperties, {
        default: () =>
          childReferences.map(({ id, scope }, index) =>
            h(A2uiNode, { key: `${id}${scope}${index}`, id, scope, depth: props.depth + 1 }),
          ),
      })
    }
  },
})

export default A2uiNode
</script>
