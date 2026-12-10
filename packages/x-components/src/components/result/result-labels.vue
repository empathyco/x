<template>
  <div
    v-if="labels.length"
    class="x-result-labels"
    :class="[`x-result-labels--${position}`, { 'x-result-labels--over-image': isOverImage }]"
    :data-label-position="position"
    data-ui="result-labels"
    data-test="result-labels"
  >
    <span
      v-for="label in labels"
      :key="label.id"
      class="x-result-label"
      :class="[
        `x-result-label--${label.id}`,
        { 'x-result-label--with-image': !!label.image && !!getText(label) },
      ]"
      :data-label-id="label.id"
      data-ui="result-label"
      data-test="result-label"
    >
      <!--
        @slot Content of a label.
        @binding {ResultLabel} label - The label to render.
        @binding {string | undefined} text - The text of the label: its own text or the one of
        `texts`.
      -->
      <slot name="label" :label="label" :text="getText(label)">
        <img
          v-if="label.image"
          :src="label.image"
          :alt="getText(label) ? '' : (label.alt ?? '')"
          class="x-result-label__image"
          data-ui="result-label-image"
          data-test="result-label-image"
        />
        <span
          v-if="getText(label)"
          class="x-result-label__text"
          data-ui="result-label-text"
          data-test="result-label-text"
        >
          {{ getText(label) }}
        </span>
      </slot>
    </span>
  </div>
</template>

<script lang="ts">
import type {
  Result,
  ResultLabel,
  ResultLabelDefaultPosition,
  ResultLabelPosition,
} from '@empathyco/x-types'
import type { Dictionary } from '@empathyco/x-utils'
import type { PropType } from 'vue'
import { computed, defineComponent } from 'vue'

/** The position of the labels without a `position`. */
const DEFAULT_POSITION: ResultLabelDefaultPosition = 'image-top-start'

/** The shared positions drawn over the result image, at one of its corners. */
const IMAGE_POSITIONS: string[] = [
  'image-top-start',
  'image-top-end',
  'image-bottom-start',
  'image-bottom-end',
] satisfies ResultLabelPosition[]

/**
 * Renders the labels of a result (badges, ribbons…) for one position of the result card.
 *
 * The labels are built by the adapter into `result.labels`, most important first, and rendered
 * in that order. The project places one `ResultLabels` in its result card for each position it
 * uses, and styles the labels in its own CSS with the `data-ui` and `data-label-*` attributes
 * (or the `x-result-label--{id}` and `x-result-labels--{position}` classes). The place of the
 * labels over the image is set with CSS custom properties: `--x-result-labels-inset` (or
 * `--x-result-labels-inset-block` and `--x-result-labels-inset-inline`), `--x-result-labels-gap`
 * and `--x-result-labels-direction`.
 *
 * @public
 */
export default defineComponent({
  name: 'ResultLabels',
  props: {
    /** The result whose labels are rendered. */
    result: {
      type: Object as PropType<Result>,
      required: true,
    },
    /**
     * The position of the labels to render. The `image-top-start` (default), `image-top-end`,
     * `image-bottom-start` and `image-bottom-end` positions are drawn over the result image, at
     * that corner: the element that contains the component must be positioned (e.g.
     * `position: relative`). Any other position, shared (`before-title`, `after-title`) or of the project, is
     * rendered in the flow, where the result card places the component.
     */
    position: {
      type: String as PropType<ResultLabelPosition | (string & {})>,
      default: DEFAULT_POSITION,
    },
    /** The maximum number of labels to render. The first ones of the list are kept. */
    max: {
      type: Number,
      default: undefined,
    },
    /**
     * The texts of the labels without a text, already translated by the project: by id (e.g.
     * `{ new: 'New', outlet: 'Outlet' }`), or a function that receives the label and returns its
     * text, so it can use the `metadata` of the label (e.g. `"Ends on {date}"`).
     */
    texts: {
      type: [Object, Function] as PropType<
        Dictionary<string> | ((label: ResultLabel<string>) => string | undefined)
      >,
      default: undefined,
    },
  },
  setup(props) {
    /**
     * Returns the text of a label: its own text, or the one of `texts`.
     *
     * @param label - The label to get the text of.
     * @returns The text of the label, if any.
     */
    function getText(label: ResultLabel<string>): string | undefined {
      if (label.text) {
        return label.text
      }
      return typeof props.texts === 'function' ? props.texts(label) : props.texts?.[label.id]
    }

    /**
     * The labels of the result for the position, in order and cut by `max`. The labels with
     * nothing to render (no text, no image and no text by id) are skipped, so they don't take
     * a place of the `max`.
     */
    const labels = computed<ResultLabel<string>[]>(() => {
      const positionLabels = (props.result.labels ?? []).filter(
        label =>
          (label.position ?? DEFAULT_POSITION) === props.position &&
          (!!label.image || !!getText(label)),
      )
      return props.max === undefined ? positionLabels : positionLabels.slice(0, props.max)
    })

    /** Whether the position is drawn over the result image. */
    const isOverImage = computed(() => IMAGE_POSITIONS.includes(props.position))

    return { labels, getText, isOverImage }
  },
})
</script>

<style lang="css" scoped>
.x-result-labels {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: var(--x-result-labels-gap, 0);
}

.x-result-labels--over-image {
  position: absolute;
  z-index: 1;
  flex-direction: var(--x-result-labels-direction, column);
}

.x-result-labels--image-top-start {
  inset-block-start: var(--x-result-labels-inset-block, var(--x-result-labels-inset, 0));
  inset-inline-start: var(--x-result-labels-inset-inline, var(--x-result-labels-inset, 0));
}

.x-result-labels--image-top-end {
  inset-block-start: var(--x-result-labels-inset-block, var(--x-result-labels-inset, 0));
  inset-inline-end: var(--x-result-labels-inset-inline, var(--x-result-labels-inset, 0));
  align-items: flex-end;
  justify-content: flex-end;
}

.x-result-labels--image-bottom-start {
  inset-block-end: var(--x-result-labels-inset-block, var(--x-result-labels-inset, 0));
  inset-inline-start: var(--x-result-labels-inset-inline, var(--x-result-labels-inset, 0));
}

.x-result-labels--image-bottom-end {
  inset-block-end: var(--x-result-labels-inset-block, var(--x-result-labels-inset, 0));
  inset-inline-end: var(--x-result-labels-inset-inline, var(--x-result-labels-inset, 0));
  align-items: flex-end;
  justify-content: flex-end;
}

.x-result-label {
  display: inline-flex;
  align-items: center;
}

.x-result-label--with-image {
  display: inline-grid;
}

.x-result-label--with-image > .x-result-label__image,
.x-result-label--with-image > .x-result-label__text {
  grid-area: 1 / 1;
}

.x-result-label--with-image > .x-result-label__text {
  place-self: center;
}

.x-result-label__image {
  display: block;
  max-width: 100%;
}
</style>

<docs lang="mdx">
## Examples

The labels of a result are built by the adapter into `result.labels`, most important first. Each
label has an `id`, a `position` and a `text` and/or an `image`. The shared positions are
`image-top-start` (the default), `image-top-end`, `image-bottom-start`, `image-bottom-end`,
`before-title` and `after-title`.

### Basic example

The labels of the default position, `image-top-start`, are drawn over the result image. The
element that contains the component must be positioned.

```vue
<template>
  <div style="position: relative">
    <img :src="result.images[0]" :alt="result.name" />
    <ResultLabels :result="result" />
  </div>
</template>

<script setup>
import { ResultLabels } from '@empathyco/x-components'
const result = {
  id: 'jacket',
  modelName: 'Result',
  name: 'Jacket',
  images: ['https://picsum.photos/200'],
  labels: [
    { id: 'new', position: 'image-top-start', text: 'New' },
    { id: 'discount', position: 'image-top-start', text: '-20%' },
  ],
}
</script>

<style>
[data-ui='result-label'][data-label-id='new'] {
  background: #0093d0;
  color: #ffffff;
}
[data-ui='result-label'][data-label-id='discount'] {
  background: #e01218;
  color: #ffffff;
}
</style>
```

### Play with props

#### Other positions

The result card places one `ResultLabels` for each position it uses. The `image-*` positions are
drawn over the corners of the image; `before-title`, `after-title` and any position of the project
are rendered in the flow.

```vue
<template>
  <article>
    <div style="position: relative">
      <img :src="result.images[0]" :alt="result.name" />
      <ResultLabels :result="result" />
      <ResultLabels :result="result" position="image-bottom-end" />
    </div>
    <h2>{{ result.name }}</h2>
    <ResultLabels :result="result" position="after-title" />
  </article>
</template>

<script setup>
import { ResultLabels } from '@empathyco/x-components'
const result = {
  id: 'jacket',
  modelName: 'Result',
  name: 'Jacket',
  images: ['https://picsum.photos/200'],
  labels: [
    { id: 'new', position: 'image-top-start', text: 'New' },
    { id: 'outdoor', position: 'image-bottom-end', text: 'Outdoor' },
    { id: 'free-shipping', position: 'after-title', text: 'Free shipping' },
  ],
}
</script>
```

#### Maximum number of labels

The `max` prop keeps the first labels of the list.

```vue
<template>
  <ResultLabels :result="result" :max="2" />
</template>

<script setup>
import { ResultLabels } from '@empathyco/x-components'
const result = {
  id: 'jacket',
  modelName: 'Result',
  name: 'Jacket',
  labels: [
    { id: 'new', position: 'image-top-start', text: 'New' },
    { id: 'discount', position: 'image-top-start', text: '-20%' },
    { id: 'outlet', position: 'image-top-start', text: 'Outlet' },
  ],
}
</script>
```

#### Texts by id

The adapter has no translations, so it can build labels with an `id` and no `text`. The `texts`
prop gives the translated text of each id. A label with only an `id` and no text in `texts` is not
rendered.

```vue
<template>
  <ResultLabels :result="result" :texts="{ new: 'Nuevo', outlet: 'Outlet' }" />
</template>

<script setup>
import { ResultLabels } from '@empathyco/x-components'
const result = {
  id: 'jacket',
  modelName: 'Result',
  name: 'Jacket',
  labels: [{ id: 'new', position: 'image-top-start' }],
}
</script>
```

#### Texts from a function

The `texts` prop can also be a function that receives the label and returns its text, so the text
can use the `metadata` of the label (e.g. a date or a discount, formatted by the adapter).

```vue
<template>
  <ResultLabels :result="result" :texts="getText" />
</template>

<script setup>
import { ResultLabels } from '@empathyco/x-components'
const result = {
  id: 'jacket',
  modelName: 'Result',
  name: 'Jacket',
  labels: [{ id: 'ends-on', position: 'image-top-start', metadata: { date: '12 Dec' } }],
}
const getText = label => (label.id === 'ends-on' ? `Ends on ${label.metadata.date}` : undefined)
</script>
```

#### Images

A label can have an `image`. When it also has a text, the text is drawn over the image. When it
has no text, the `alt` of the label is the alternative text of the image.

```vue
<template>
  <ResultLabels :result="result" />
</template>

<script setup>
import { ResultLabels } from '@empathyco/x-components'
const result = {
  id: 'jacket',
  modelName: 'Result',
  name: 'Jacket',
  labels: [
    { id: 'eco', position: 'image-top-start', image: '/eco.svg', alt: 'Eco' },
    { id: 'sale', position: 'image-top-start', image: '/star.svg', text: '-30%' },
  ],
}
</script>
```

### Styling

Each element has a `data-ui` attribute to style it: `result-labels` (with a `data-label-position`
attribute), `result-label` (with a `data-label-id` attribute), `result-label-image` and
`result-label-text`. The labels drawn over the image are placed with CSS custom properties, set in
any element that contains the component:

- `--x-result-labels-inset`: the distance to the corner of the image (`0` by default).
  `--x-result-labels-inset-block` and `--x-result-labels-inset-inline` set a different distance
  to the top or bottom edge and to the start or end edge.
- `--x-result-labels-gap`: the gap between the labels (`0` by default).
- `--x-result-labels-direction`: the direction of the labels over the image (`column` by default).

```vue
<template>
  <div class="card">
    <div style="position: relative">
      <img :src="result.images[0]" :alt="result.name" />
      <ResultLabels :result="result" />
    </div>
  </div>
</template>

<script setup>
import { ResultLabels } from '@empathyco/x-components'
const result = {
  id: 'jacket',
  modelName: 'Result',
  name: 'Jacket',
  images: ['https://picsum.photos/200'],
  labels: [
    { id: 'new', text: 'New' },
    { id: 'black-friday', text: 'Black Friday' },
  ],
}
</script>

<style>
.card {
  --x-result-labels-inset: 8px;
  --x-result-labels-gap: 4px;
  --x-result-labels-direction: row;
}
[data-ui='result-label'] {
  border-radius: 999px;
  padding: 2px 8px;
  background: #000000;
  color: #ffffff;
}
[data-ui='result-label'][data-label-id='black-friday'] {
  background: #eeff00;
  color: #000000;
}
</style>
```

### Extending the component

#### Custom label

The `label` slot replaces the content of each label. It receives the label and its text, so data
of a single project can be used from the label `metadata` (e.g. the size of a badge).

```vue
<template>
  <ResultLabels :result="result">
    <template #label="{ label, text }">
      <img
        v-if="label.image"
        :src="label.image"
        alt=""
        :style="{ width: `${label.metadata?.size}%` }"
      />
      <strong>{{ text }}</strong>
    </template>
  </ResultLabels>
</template>

<script setup>
import { ResultLabels } from '@empathyco/x-components'
const result = {
  id: 'jacket',
  modelName: 'Result',
  name: 'Jacket',
  labels: [
    {
      id: 'eco',
      position: 'image-top-start',
      image: '/eco.svg',
      text: 'Eco',
      metadata: { size: 40 },
    },
    { id: 'new', position: 'image-top-start', text: 'New' },
  ],
}
</script>
```
</docs>
