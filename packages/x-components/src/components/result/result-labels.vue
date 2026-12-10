<template>
  <div
    v-if="labels.length"
    class="x-result-labels"
    :class="`x-result-labels--${position}`"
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
      data-test="result-label"
    >
      <!--
        @slot Content of a label.
        @binding {ResultLabel} label - The label to render.
        @binding {string | undefined} text - The text of the label: its own text or the text of
        `texts` for its id.
      -->
      <slot name="label" :label="label" :text="getText(label)">
        <img
          v-if="label.image"
          :src="label.image"
          :alt="getText(label) ? '' : (label.alt ?? '')"
          class="x-result-label__image"
          data-test="result-label-image"
        />
        <span v-if="getText(label)" class="x-result-label__text" data-test="result-label-text">
          {{ getText(label) }}
        </span>
      </slot>
    </span>
  </div>
</template>

<script lang="ts">
import type { Result, ResultLabel, ResultLabelDefaultPosition } from '@empathyco/x-types'
import type { Dictionary } from '@empathyco/x-utils'
import type { PropType } from 'vue'
import { computed, defineComponent } from 'vue'

/** The position of the labels without a `position`. */
const DEFAULT_POSITION: ResultLabelDefaultPosition = 'image-top-start'

/**
 * Renders the labels of a result (badges, ribbons…) for one position of the result card.
 *
 * The labels are built by the adapter into `result.labels`, most important first, and rendered
 * in that order. The project places one `ResultLabels` in its result card for each position it
 * uses, and styles the labels in its own CSS with the `x-result-label--{id}` and
 * `x-result-labels--{position}` classes.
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
     * The position of the labels to render. The default `image-top-start` position is drawn over
     * the result image, at its top start corner: the element that contains the component must be
     * positioned (e.g. `position: relative`). Any other position is rendered in the flow, where
     * the result card places the component.
     */
    position: {
      type: String,
      default: DEFAULT_POSITION,
    },
    /** The maximum number of labels to render. The first ones of the list are kept. */
    max: {
      type: Number,
      default: undefined,
    },
    /**
     * The texts of the labels by id, for the labels without a text (e.g.
     * `{ new: 'New', outlet: 'Outlet' }`, already translated by the project).
     */
    texts: {
      type: Object as PropType<Dictionary<string>>,
      default: undefined,
    },
  },
  setup(props) {
    /**
     * Returns the text of a label: its own text, or the text of `texts` for its id.
     *
     * @param label - The label to get the text of.
     * @returns The text of the label, if any.
     */
    function getText(label: ResultLabel<string>): string | undefined {
      return label.text ?? props.texts?.[label.id]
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

    return { labels, getText }
  },
})
</script>

<style lang="css" scoped>
.x-result-labels {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
}

.x-result-labels--image-top-start {
  position: absolute;
  inset-block-start: 0;
  inset-inline-start: 0;
  z-index: 1;
  flex-direction: column;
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
label has an `id`, a `position` and a `text` and/or an `image`.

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
.x-result-label--new {
  background: #0093d0;
  color: #ffffff;
}
.x-result-label--discount {
  background: #e01218;
  color: #ffffff;
}
</style>
```

### Play with props

#### Other positions

Each project declares its own positions and places one `ResultLabels` for each of them in its
result card.

```vue
<template>
  <article>
    <div style="position: relative">
      <img :src="result.images[0]" :alt="result.name" />
      <ResultLabels :result="result" />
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
