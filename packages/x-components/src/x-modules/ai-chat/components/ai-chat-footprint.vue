<template>
  <div
    v-if="hasContent"
    class="x-ai-chat-footprint"
    :class="ui?.root"
    data-test="ai-chat-footprint"
  >
    <slot v-bind="{ footprint }">
      <span
        v-if="footprint.route"
        class="x-ai-chat-footprint-route"
        :class="ui?.route"
        data-test="ai-chat-footprint-route"
      >
        {{ routeText(getRouteLabel(footprint.route)) }}
      </span>
      <span
        v-if="isNumber(footprint.durationMs)"
        class="x-ai-chat-footprint-duration"
        :class="ui?.duration"
        data-test="ai-chat-footprint-duration"
      >
        {{ durationText(footprint.durationMs) }}
      </span>
      <span
        v-if="isNumber(footprint.tokens)"
        class="x-ai-chat-footprint-tokens"
        :class="ui?.tokens"
        data-test="ai-chat-footprint-tokens"
      >
        {{ tokensText(footprint.tokens) }}
      </span>
    </slot>
  </div>
</template>

<script setup lang="ts">
import type { PropType } from 'vue'
import type { AiChatRunFootprint } from '../store/types'
import type { AiChatFootprintUi } from './ui.types'
import { computed } from 'vue'

/**
 * Renders the footprint of a run of the agent once it ends: the route it took, how long it
 * lasted and the tokens it used. Each one is only rendered when it is known, and nothing is
 * rendered when none of them is.
 *
 * The label of a route comes from the `routeLabels` prop, by route name, with the name as
 * fallback. Every text is built by a function prop, so it can be translated and formatted by the
 * project.
 *
 * @public
 */
defineOptions({ name: 'AiChatFootprint' })

const props = defineProps({
  /** The footprint of the run. */
  footprint: {
    type: Object as PropType<AiChatRunFootprint>,
    required: true,
  },
  /** The labels of the routes, by route name. A route without label shows its name. */
  routeLabels: {
    type: Object as PropType<Record<string, string>>,
    default: () => ({}),
  },
  /** Builds the text of the route from its label. */
  routeText: {
    type: Function as PropType<(label: string) => string>,
    default: (label: string) => `${label} mode`,
  },
  /** Builds the text of the duration from the milliseconds the run lasted. */
  durationText: {
    type: Function as PropType<(durationMs: number) => string>,
    default: (durationMs: number) => `${(durationMs / 1000).toFixed(1)} s`,
  },
  /** Builds the text of the tokens from the tokens the run used. */
  tokensText: {
    type: Function as PropType<(tokens: number) => string>,
    default: (tokens: number) => `${tokens.toLocaleString()} tokens`,
  },
  /** The classes to add to the elements of the component. */
  ui: Object as PropType<AiChatFootprintUi>,
})

/**
 * Whether a value is a finite number.
 *
 * @param value - The value to check.
 * @returns `true` when the value is a finite number.
 * @internal
 */
function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

/** Whether the footprint has anything to render. */
const hasContent = computed(
  () =>
    !!props.footprint.route ||
    isNumber(props.footprint.durationMs) ||
    isNumber(props.footprint.tokens),
)

/**
 * Gets the label of a route, or its name when it has no label.
 *
 * @param route - The name of the route.
 * @returns The label of the route.
 * @internal
 */
function getRouteLabel(route: string): string {
  return Object.prototype.hasOwnProperty.call(props.routeLabels, route)
    ? props.routeLabels[route]
    : route
}
</script>
