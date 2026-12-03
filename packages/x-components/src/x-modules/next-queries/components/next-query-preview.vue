<template>
  <ul
    ref="rootRef"
    data-test="next-query-preview"
    class="x-next-query-preview"
    :class="{ 'x-next-query-preview--placeholder': !suggestionResults }"
  >
    <template v-if="suggestionResults">
      <!--
      @slot Next Query Preview default slot.
          @binding {NextQuery} suggestion - Next Query suggestion data
          @binding {Result[]} results - The results preview of the next query
          @binding {number} totalResults - The total results of the search request
    -->
      <slot
        :suggestion="suggestion"
        :results="suggestionResults.items"
        :total-results="suggestionResults.totalResults"
      >
        <li
          v-for="result in suggestionResults.items"
          :key="result.id"
          class="x-next-query-preview__item"
          data-test="next-query-preview-item"
        >
          <!--
          @slot Next Query Preview result slot.
              @binding {Result} result - A Next Query Preview result
        -->
          <slot name="result" :result="result">
            <span data-test="result-name">{{ result.name }}</span>
          </slot>
        </li>
      </slot>
    </template>
  </ul>
</template>

<script lang="ts">
import type { NextQuery, PreviewResults } from '@empathyco/x-types'
import type { PropType, Ref } from 'vue'
import { useElementVisibility } from '@vueuse/core'
import { computed, defineComponent, inject, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { QUERY_KEY } from '../../../components/decorators/injection.consts'
import { use$x } from '../../../composables/use-$x'
import { useState } from '../../../composables/use-state'
import { nextQueriesXModule } from '../x-module'

/**
 * Retrieves a preview of the results of a next query and exposes them in the default slot,
 * along with the next query and the totalResults of the search request.
 * By default, it renders the names of the results.
 *
 * Without `suggestion`, it is the placeholder of the reserved next queries group inserted by
 * `NextQueriesList`: it renders nothing and requests the next queries of the search query when it
 * becomes visible.
 *
 * @public
 */
export default defineComponent({
  name: 'NextQueryPreview',
  xModule: nextQueriesXModule.name,
  props: {
    /**
     * The next query to retrieve the results preview. If it is not provided, the component is the
     * placeholder of the reserved next queries group.
     *
     * @public
     */
    suggestion: Object as PropType<NextQuery>,
    /**
     * Number of suggestion results to be rendered.
     *
     * @public
     */
    maxItemsToRender: Number,
  },
  setup(props) {
    const $x = use$x()
    /**
     * The results preview of the next queries mounted.
     * It is a dictionary, indexed by the next query query.
     */
    const { resultsPreview } = useState('nextQueries')

    /**
     * The search query of the results list, updated when the search request has succeeded.
     */
    const searchQuery = inject<Ref<string> | undefined>(QUERY_KEY as string, undefined)

    const rootRef = ref<HTMLElement>()

    /**
     * Whether the component is visible in its scroll container. While there are no results, it is
     * a placeholder with no height. The 1px bottom `rootMargin`, computed against the nearest
     * scroll container, makes it visible also when it is the last element of the scrollable
     * content, where it would lie on the bottom edge of the container.
     */
    const isElementVisible = useElementVisibility(rootRef, {
      rootMargin: '0px 0px 1px 0px',
    })

    /**
     * Emits the visibility of the component along with its next query, so its results preview is
     * requested once it is visible when `requestOnlyWhenVisible` is enabled. Without suggestion,
     * it requests the next queries of the search query once it is visible.
     */
    watch([isElementVisible, () => props.suggestion?.query], ([isVisible, query]) => {
      if (query) {
        void $x.emit('NextQueryPreviewVisibilityChanged', { query, isVisible })
      } else if (isVisible && searchQuery?.value) {
        void $x.emit('NextQueriesPlaceholderVisible', searchQuery.value)
      }
    })

    /**
     * The component emits the NextQueryPreviewMountedHook event to retrieve the results preview
     * of the next query.
     */
    onMounted(() => {
      if (props.suggestion) {
        void $x.emit('NextQueryPreviewMountedHook', props.suggestion.query)
      }
    })

    onBeforeUnmount(() => {
      if (props.suggestion) {
        void $x.emit('NextQueryPreviewVisibilityChanged', {
          query: props.suggestion.query,
          isVisible: false,
        })
      }
    })

    /**
     * Gets from the state the results preview of the next query.
     *
     * @returns The results preview of the actual next query.
     */
    const suggestionResults = computed((): PreviewResults | undefined => {
      const previewResults = props.suggestion
        ? (resultsPreview.value[props.suggestion.query] as PreviewResults | undefined)
        : undefined

      return previewResults
        ? {
            ...previewResults,
            items: previewResults.items.slice(0, props.maxItemsToRender),
          }
        : undefined
    })

    return { suggestionResults, rootRef }
  },
})
</script>

<style lang="css">
/*
 * The placeholder takes no space, so no gap is left while the results preview is not available.
 */
.x-next-query-preview--placeholder {
  block-size: 0;
  min-block-size: 0;
  margin-block: 0;
  padding-block: 0;
  overflow: hidden;
}
</style>

<docs lang="mdx">
## Events

A list of events that the component will emit:

- [`NextQueryPreviewMountedHook`](https://github.com/empathyco/x/blob/main/packages/x-components/src/wiring/events.types.ts):
  the event is emitted when the component is mounted with a `suggestion`. The event payload is the
  query of the next query.
- [`NextQueryPreviewVisibilityChanged`](https://github.com/empathyco/x/blob/main/packages/x-components/src/wiring/events.types.ts):
  the event is emitted when the component with a `suggestion` enters or leaves the viewport, and
  with `isVisible: false` when it is unmounted. The event payload is the query of the next query
  and whether the component is visible or not.
- [`NextQueriesPlaceholderVisible`](https://github.com/empathyco/x/blob/main/packages/x-components/src/wiring/events.types.ts):
  the event is emitted when the component without `suggestion` (the placeholder of the reserved
  next queries group) enters the viewport. The event payload is the search query of the results
  list.

## Placeholder

`NextQueriesList` reserves a group (with no `nextQueries`) in the results grid while there are no
next queries for the search query. The `next-queries-group` slot of the grid should render a
`NextQueryPreview` for it with no `suggestion` (e.g. `:suggestion="nextQueries[0]"`, which is
`undefined` for the reserved group). That component renders nothing and, when it becomes visible,
requests the next queries of the search query. Once they arrive, the groups of next queries are
inserted instead.

## Request only when visible

By default, the results preview of the next query is requested when the component is mounted.

When the `requestOnlyWhenVisible` option of the next queries module config is enabled, the results
preview is requested when the component becomes visible in the viewport instead, and only once per
next query. This way, the search requests of the carousels inserted in the results grid are made
progressively, as the user scrolls to each of them.

Regardless of that option, while the results preview of the next query is not in the state, the
component renders no results and has the `x-next-query-preview--placeholder` class, which sets its
height, vertical margins and paddings to `0`. Its visibility is still detected while it is in the
viewport, and no gap is left if the request returns no results.

```js
new XInstaller({
  // ...
  xModules: {
    nextQueries: {
      config: {
        requestOnlyWhenVisible: true,
      },
    },
  },
}).init()
```

## See it in action

Here you have a basic example of how the NextQueryPreview is rendered. Keep in mind that this
component is intended to be used overriding its default slot. By default it will only render the
names of the results.

```vue live
<template>
  <NextQueryPreview :suggestion="suggestion" />
</template>

<script setup>
import { NextQueryPreview } from '@empathyco/x-components/next-queries'
import { ref } from 'vue'

const suggestion = ref({
  modelName: 'NextQuery',
  query: 'tshirt',
  facets: [],
})
</script>
```

### Play with the default slot

In this example, the results will be rendered inside a sliding panel.

```vue live
<template>
  <NextQueryPreview :suggestion="suggestion" #default="{ totalResults, results }">
    <p>Total results: {{ totalResults }}</p>
    <SlidingPanel :resetOnContentChange="false">
      <article
        v-for="result in results"
        :key="result.id"
        class="x-result"
        style="max-width: 300px; overflow: hidden"
      >
        <BaseResultLink :result="result">
          <BaseResultImage :result="result" class="x-result__picture" />
        </BaseResultLink>
        <div class="x-result__description">
          <BaseResultLink :result="result">
            <h1 class="x-title3">{{ result.name }}</h1>
          </BaseResultLink>
        </div>
      </article>
    </SlidingPanel>
  </NextQueryPreview>
</template>

<script setup>
import { NextQueryPreview } from '@empathyco/x-components/next-queries'
import { SlidingPanel, BaseResultLink, BaseResultImage } from '@empathyco/x-components'
import { ref } from 'vue'

const suggestion = ref({
  modelName: 'NextQuery',
  query: 'tshirt',
  facets: [],
})
</script>
```

### Play with the result slot

The component exposes a slot to override the result content, without modifying the list.

In this example, the ID of the results will be rendered along with the name.

```vue
<template>
  <NextQueryPreview :suggestion="suggestion" #result="{ result }">
    <span>{{ result.id }}</span>
    <span>{{ result.name }}</span>
  </NextQueryPreview>
</template>

<script setup>
import { NextQueryPreview } from '@empathyco/x-components/next-queries'
import { ref } from 'vue'

const suggestion = ref({
  modelName: 'NextQuery',
  query: 'tshirt',
  facets: [],
})
</script>
```

### Play with props

In this example, the suggestions have been limited to render a maximum of 4 items.

```vue
<template>
  <NextQueryPreview
    :maxItemsToRender="maxItemsToRender"
    :suggestion="suggestion"
    #default="{ results }"
  >
    <BaseGrid #default="{ item }" :items="results">
      <BaseResultLink :result="item">
        <BaseResultImage :result="item" />
      </BaseResultLink>
    </BaseGrid>
  </NextQueryPreview>
</template>

<script setup>
import { BaseGrid, BaseResultImage, BaseResultLink } from '@empathyco/x-components'
import { NextQueryPreview } from '@empathyco/x-components/next-queries'
import { ref } from 'vue'

const maxItemsToRender = ref(4)
const suggestion = ref({
  modelName: 'NextQuery',
  query: 'tshirt',
  facets: [],
})
</script>
```
</docs>
