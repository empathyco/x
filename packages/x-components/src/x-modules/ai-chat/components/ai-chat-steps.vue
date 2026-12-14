<template>
  <details
    class="x-ai-chat-steps"
    :class="ui?.root"
    :open="open"
    data-test="ai-chat-steps"
    @toggle="handleToggle"
  >
    <summary
      class="x-ai-chat-steps-summary"
      :class="ui?.summary"
      :aria-busy="running ? 'true' : undefined"
      data-test="ai-chat-steps-summary"
    >
      <!-- @slot Replaces the whole content of the summary: its icon and its text. -->
      <slot name="summary" v-bind="{ steps, running }">
        <span
          class="x-ai-chat-steps-summary-icon"
          :class="ui?.summaryIcon"
          aria-hidden="true"
          data-test="ai-chat-steps-summary-icon"
        >
          <!-- @slot Replaces only the icon of the summary, that turns when the steps are open. -->
          <slot name="summary-icon" v-bind="{ steps, running, open }">
            <ChevronTinyRightIcon />
          </slot>
        </span>
        {{ running ? runningText : doneText(steps.length) }}
      </slot>
    </summary>
    <ol class="x-ai-chat-steps-list" :class="ui?.list" data-test="ai-chat-steps-list">
      <li
        v-for="step in steps"
        :key="step.id"
        class="x-ai-chat-step"
        :class="[
          ui?.step,
          {
            'x-ai-chat-step--active': isActive(step),
            'x-ai-chat-step--done': step.done,
            'x-ai-chat-step--error': !!step.error,
          },
        ]"
        data-test="ai-chat-step"
      >
        <slot
          name="step"
          v-bind="{ step, label: getLabel(step), query: getQuery(step), active: isActive(step) }"
        >
          <span
            class="x-ai-chat-step-icon"
            :class="ui?.stepIcon"
            aria-hidden="true"
            data-test="ai-chat-step-icon"
          >
            <SpinnerIcon v-if="isActive(step)" />
            <CheckTinyIcon v-else-if="step.done && !step.error" />
            <CrossTinyIcon v-else />
          </span>
          <span class="x-ai-chat-step-label" :class="ui?.stepLabel" data-test="ai-chat-step-label">
            {{ getLabel(step) }}
          </span>
          <span
            v-if="getQuery(step)"
            class="x-ai-chat-step-query"
            :class="ui?.stepQuery"
            dir="auto"
            data-test="ai-chat-step-query"
          >
            “{{ getQuery(step) }}”
          </span>
        </slot>
      </li>
    </ol>
  </details>
</template>

<script setup lang="ts">
import type { PropType } from 'vue'
import type { AgUiStep } from '../agui'
import type { AiChatStepsUi } from './ui.types'
import { ref, watch } from 'vue'
import {
  CheckTinyIcon,
  ChevronTinyRightIcon,
  CrossTinyIcon,
  SpinnerIcon,
} from '../../../components/icons'

/**
 * Renders the steps of a run of the agent: the tools it called, each one with its label and the
 * query it was called with. A step shows a spinner while it runs, a check once it is done, and a
 * cross when it failed or the run ended before its result arrived.
 *
 * The summary starts with an icon, a chevron, that turns 90° when the steps are open. Replace only
 * the icon with the `summary-icon` slot, which receives the `steps`, whether the run is `running`
 * and whether the steps are `open`, or the whole content of the summary (icon and text) with the
 * `summary` slot. Each step can be replaced with the `step` slot. The native marker of the
 * `summary` is hidden.
 *
 * The steps are open while the run is in progress, and folded once it ends. The user can open and
 * fold them at any time.
 *
 * The label of a tool comes from the `toolLabels` prop, by tool name, with the name as fallback.
 * The query is the `query` argument of the tool call, when it is a string.
 *
 * @public
 */
defineOptions({ name: 'AiChatSteps' })

const props = defineProps({
  /** The steps of the run, as returned by `getSteps` over its AG-UI messages. */
  steps: {
    type: Array as PropType<readonly AgUiStep[]>,
    required: true,
  },
  /** Whether the run is still in progress. */
  running: {
    type: Boolean,
    default: false,
  },
  /** The labels of the tools, by tool name. A tool without label shows its name. */
  toolLabels: {
    type: Object as PropType<Record<string, string>>,
    default: () => ({}),
  },
  /** The text of the summary while the run is in progress. */
  runningText: {
    type: String,
    default: 'Thinking…',
  },
  /** Builds the text of the summary once the run ends, from the number of steps. */
  doneText: {
    type: Function as PropType<(count: number) => string>,
    default: (count: number) => `${count} ${count === 1 ? 'step' : 'steps'}`,
  },
  /** The classes to add to the elements of the component. */
  ui: Object as PropType<AiChatStepsUi>,
})

/** Whether the steps are open: while the run is in progress, unless the user folds them. */
const open = ref(props.running)

watch(
  () => props.running,
  running => {
    open.value = running
  },
)

/**
 * Keeps {@link open} in sync when the user opens or folds the steps.
 *
 * @param event - The `toggle` event of the `details` element.
 * @internal
 */
function handleToggle(event: Event): void {
  open.value = (event.target as HTMLDetailsElement).open
}

/**
 * Gets the label of a step: the label of its tool, or the tool name.
 *
 * @param step - The step.
 * @returns The label of the step.
 * @internal
 */
function getLabel(step: AgUiStep): string {
  return Object.prototype.hasOwnProperty.call(props.toolLabels, step.name)
    ? props.toolLabels[step.name]
    : step.name
}

/**
 * Gets the query a step was called with: its `query` argument, when it is a non-empty string.
 *
 * @param step - The step.
 * @returns The query of the step, or `undefined`.
 * @internal
 */
function getQuery(step: AgUiStep): string | undefined {
  const query = step.args?.query
  return typeof query === 'string' && query.trim() !== '' ? query : undefined
}

/**
 * Whether a step is still running: its result has not arrived and the run is in progress.
 *
 * @param step - The step.
 * @returns `true` when the step is running.
 * @internal
 */
function isActive(step: AgUiStep): boolean {
  return props.running && !step.done
}
</script>

<style lang="css">
/* Zero specificity (`:where`), so any project class overrides it. */
:where(.x-ai-chat-steps-summary) {
  cursor: pointer;
}

/* The icon replaces the native marker. */
:where(.x-ai-chat-steps-summary) {
  list-style: none;
}

:where(.x-ai-chat-steps-summary)::-webkit-details-marker {
  display: none;
}

:where(.x-ai-chat-steps-summary-icon) {
  display: inline-flex;
}

/* The chevron turns to point down when the steps are open. */
:where(.x-ai-chat-steps[open] > .x-ai-chat-steps-summary .x-ai-chat-steps-summary-icon) {
  transform: rotate(90deg);
}

:where(.x-ai-chat-step--active .x-ai-chat-step-icon) {
  display: inline-flex;
  animation: x-ai-chat-step-spin 1s linear infinite;
}

@media (prefers-reduced-motion: reduce) {
  :where(.x-ai-chat-step--active .x-ai-chat-step-icon) {
    animation: none;
  }
}

@keyframes x-ai-chat-step-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
