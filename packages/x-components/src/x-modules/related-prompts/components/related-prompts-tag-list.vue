<template>
  <SlidingPanel
    :key="x.query.search"
    ref="slidingPanelRef"
    class="x-related-prompts-tag-list-panel"
    :class="{ 'x-related-prompts-tag-list--placeholder': visibleRelatedPrompts.length === 0 }"
    :fade="selectedPromptIndex === -1"
    :reset-on-content-change="false"
    :button-class="buttonClass"
    :show-buttons="showButtons && selectedPromptIndex === -1"
    :scroll-container-class="[
      'x-related-prompts-tag-list-scroll-container',
      scrollContainerClass || '',
    ]"
  >
    <template #sliding-panel-left-button>
      <!--
      @slot sliding-panel-left-button - The button to be displayed on the left side of the sliding panel.
      -->
      <slot name="sliding-panel-left-button" />
    </template>
    <transition-group
      class="x-related-prompts-tag-list"
      :css="false"
      tag="ul"
      appear
      @before-enter="onBeforeEnter"
      @enter="onEnter"
      @leave="onLeave"
    >
      <li
        v-for="{ index, ...relatedPrompt } in visibleRelatedPrompts"
        ref="listItems"
        :key="relatedPrompt.suggestionText"
        class="x-related-prompts-tag-list-item"
        :class="[tagClass, tagColors && tagColors[index % tagColors.length]]"
        :data-index="index"
        :style="{
          ...(selectedPromptIndex === index && { width: '100%' }),
          ...(isAnimating && { pointerEvents: 'none' }),
        }"
        data-test="related-prompts-tag-list-item"
      >
        <!--
         @slot - The slot to render related prompt information.
         @prop {Object} relatedPrompt - The related prompt object.
         @prop {Function} onSelect - The function to select the related prompt.
         @prop {Boolean} isSelected - Indicates if the related prompt is currently selected.
         -->
        <slot
          :related-prompt="relatedPrompt"
          :on-select="() => onSelect(index)"
          :is-selected="selectedPromptIndex === index"
        >
          <RelatedPrompt
            :related-prompt="relatedPrompt"
            :selected="selectedPromptIndex === index"
            @click="onSelect(index)"
          >
            <template #related-prompt-extra-content>
              <!--
                 @slot related-prompt-extra-content - The slot to render related prompt extra information.
                 @prop {Object} relatedPrompt - The related prompt object.
                -->
              <slot name="related-prompt-extra-content" :related-prompt="relatedPrompt" />
            </template>
          </RelatedPrompt>
        </slot>
      </li>
    </transition-group>
    <template #sliding-panel-right-button>
      <!--
      @slot sliding-panel-right-button - The button to be displayed on the right side of the sliding panel.
      -->
      <slot name="sliding-panel-right-button" />
    </template>
  </SlidingPanel>
</template>

<script lang="ts">
import type { PropType } from 'vue'
import { deepEqual } from '@empathyco/x-utils'
import { useElementVisibility } from '@vueuse/core'
import { computed, defineComponent, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import SlidingPanel from '../../../components/sliding-panel.vue'
import { use$x, useGetter, useState } from '../../../composables'
import { relatedPromptsXModule } from '../x-module'
import RelatedPrompt from './related-prompt.vue'

/**
 * This component shows the list of `RelatedPrompts` components.
 *
 * If the default slot is reimplemented in the consumer, `onSelect` function will be
 * necessary to handle the selection of the related prompt and to trigger the stagger-fade-slide animation.
 *
 * @public
 */
export default defineComponent({
  name: 'RelatedPromptsTagList',
  xModule: relatedPromptsXModule.name,
  components: { RelatedPrompt, SlidingPanel },
  props: {
    /**
     * The CSS class for the left and right button of the sliding panel.
     *
     * @public
     */
    buttonClass: String,
    /**
     * The boolean prop to handle the visiblity of sliding pannel buttons.
     *
     * @public
     */
    showButtons: { type: Boolean, default: true },
    /**
     * The CSS class for the wrapper of all the related prompt wrapper elements.
     *
     * @public
     */
    scrollContainerClass: String,
    /**
     * The CSS class for all the related prompt wrapper elements.
     *
     * @public
     */
    tagClass: String,
    /**
     * Array of colors to apply to the related prompts. It will be applied to tag
     * elements cyclically according to their index in the nex way: `tagColors[index % tagColors.length]`.
     *
     * @public
     */
    tagColors: Array as PropType<string[]>,
    /**
     * The duration of the total animation in milliseconds.
     *
     * @public
     */
    animationDurationInMs: {
      type: Number,
      default: 700,
    },
  },
  setup(props) {
    const x = use$x()
    const {
      relatedPrompts,
      selectedPrompt: selectedPromptIndex,
      status,
      lastRequest,
      config,
    } = useState('relatedPrompts')
    const { request } = useGetter('relatedPrompts')
    /**
     * Whether the related prompts in the state belong to the current request. When
     * `requestOnlyWhenVisible` is disabled, the related prompts of the previous request are kept in
     * the state while the new ones are loading.
     */
    const isUpToDate = computed(
      () =>
        status.value === 'success' &&
        deepEqual(lastRequest.value ?? undefined, request.value ?? undefined),
    )
    /**
     * Whether the component is a placeholder: the related prompts of the current request have not
     * been fetched yet. While it is a placeholder, it renders no related prompts (the ones in the
     * state may belong to a previous request) and it has zero height, so no gap is left if the
     * request returns no related prompts.
     */
    const showPlaceholder = computed(
      () => !!request.value && status.value !== 'error' && !isUpToDate.value,
    )

    const clickedListItemIndex = ref<number | null>(null)
    const initialOffsetLefts: Record<number, number> = {}
    const isAnimating = ref(false)
    const listItems = ref<HTMLElement[]>([])
    const slidingPanelRef = ref<InstanceType<typeof SlidingPanel>>()

    /**
     * Whether the component is visible in its scroll container. Zero threshold so the placeholder,
     * which has no height, is detected as visible. The 1px bottom `rootMargin`, computed against
     * the nearest scroll container, makes it visible also when it is the last element of the
     * scrollable content, where it would lie on the bottom edge of the container.
     */
    const isElementVisible = useElementVisibility(slidingPanelRef, {
      rootMargin: '0px 0px 1px 0px',
    })

    watch(isElementVisible, isVisible => {
      x.emit('RelatedPromptsVisibilityChanged', isVisible)
    })

    let isUnmounting = false

    /**
     * With `requestOnlyWhenVisible`, the component is set as not visible when a new query is
     * accepted or the related tags change, so the related prompts are not requested before knowing
     * if the component is going to be displayed with the new search results. Once the search
     * response is rendered, it confirms it is still visible, unless it has been unmounted.
     */
    x.on('SearchResponseChanged', false).subscribe(() => {
      void nextTick(() => {
        if (config.value.requestOnlyWhenVisible && !isUnmounting && isElementVisible.value) {
          x.emit('RelatedPromptsVisibilityChanged', true)
        }
      })
    })

    const sortedListItems = computed<HTMLElement[]>(() =>
      [...listItems.value].sort(
        (a: HTMLElement, b: HTMLElement) =>
          Number.parseInt(b.getAttribute('data-index')!) -
          Number.parseInt(a.getAttribute('data-index')!),
      ),
    )

    // The duration of a single animation (enter or leave) in milliseconds
    // if a related prompt is clicked (clickedListItemIndex.value !== null), the duration is divided by the number of related
    // prompts -1 (the clicked one is synchronized with the last one to leave or the first one to enter)
    const singleAnimationDurationInMs = computed(
      () =>
        props.animationDurationInMs /
        (clickedListItemIndex.value !== null
          ? relatedPrompts.value.length - 1
          : relatedPrompts.value.length),
    )

    const indexRelatedPrompts = computed(() =>
      relatedPrompts.value.map((relatedPrompt, index) => ({ ...relatedPrompt, index })),
    )

    const visibleRelatedPrompts = computed(() =>
      showPlaceholder.value
        ? []
        : selectedPromptIndex.value !== -1
          ? [indexRelatedPrompts.value[selectedPromptIndex.value]]
          : indexRelatedPrompts.value,
    )

    let timeOutId: number
    const resetTransitionStyle = (excludedProperties: Array<string> = ['width']) => {
      if (timeOutId) {
        clearTimeout(timeOutId)
      }

      isAnimating.value = true
      timeOutId = +setTimeout(() => {
        isAnimating.value = false
        clickedListItemIndex.value = null

        sortedListItems.value.forEach(element => {
          element.style.cssText
            .split(';')
            .map(rule => rule.split(':')[0]?.trim())
            .forEach(property => {
              if (!excludedProperties.includes(property)) {
                element.style.removeProperty(property)
              }
            })
        })
      }, props.animationDurationInMs)
    }

    const onSelect = (selectedIndex: number): void => {
      resetTransitionStyle()

      clickedListItemIndex.value = selectedIndex
      const selected: HTMLElement = sortedListItems.value.find(
        element => Number.parseInt(element.getAttribute('data-index')!) === selectedIndex,
      )!

      // selectedPromptIndex.value === -1 ? 'SELECTING' : 'DESELECTING'
      if (selectedPromptIndex.value === -1) {
        // Prepare all the elements for the leave animation (~ 'beforeLeave' hook). Remember the elements are
        // sorted in descending order by index.
        sortedListItems.value.forEach(element => {
          const index = Number.parseInt(element.getAttribute('data-index')!)

          initialOffsetLefts[index] = element.offsetLeft
          element.style.left = `${element.offsetLeft}px`
          element.style.position = 'absolute'
          element.style.transitionDuration = `${singleAnimationDurationInMs.value}ms`

          if (index !== selectedIndex) {
            element.style.opacity = '1'
            element.style.transitionDelay = `${
              (index < selectedIndex ? index : index - 1) * singleAnimationDurationInMs.value
            }ms`
          }
        })

        // Synchronize the transition delay of the selected element with the last
        // element to leave
        selected.style.transitionDelay = `${
          (relatedPrompts.value.length > 1 ? relatedPrompts.value.length - 2 : 0) *
          singleAnimationDurationInMs.value
        }ms`

        // Trigger the animation (selecting) for the selected element
        requestAnimationFrame(() => {
          const maxWidth = getComputedStyle(selected).maxWidth

          selected.style.left = '0px'
          selected.style.setProperty(
            'width',
            `${maxWidth !== 'none' ? maxWidth : '100%'}`,
            'important',
          )
        })
      } else {
        // Prepare the selected element for the deselecting animation
        selected.style.transitionDuration = `${singleAnimationDurationInMs.value}ms`
        selected.style.left = '0px'
        selected.style.position = 'absolute'

        // Trigger the animation (deselecting) for the selected element
        selected.style.removeProperty('width')
        requestAnimationFrame(() => {
          selected.style.left = `${initialOffsetLefts[selectedIndex]}px`
        })
      }

      x.emit('UserSelectedARelatedPrompt', selectedIndex, {
        relatedPrompt: relatedPrompts.value[selectedIndex],
        selectedPrompt: selectedPromptIndex.value,
      })
    }

    const onBeforeEnter = (el: Element) => {
      const element = el as HTMLElement
      const index = Number.parseInt(element.getAttribute('data-index')!)

      // Prepare the element for the enter animation
      element.style.opacity = '0'
      element.style.transform = 'translateY(5px)'
      element.style.transitionDelay = `${
        (clickedListItemIndex.value !== null && index > clickedListItemIndex.value
          ? index - 1
          : index) * singleAnimationDurationInMs.value
      }ms`
      element.style.transitionDuration = `${singleAnimationDurationInMs.value}ms`
    }

    const onEnter = (el: Element, done: () => void) => {
      const element = el as HTMLElement
      const index = Number.parseInt(element.getAttribute('data-index')!)

      // Also part of the preparation for the enter animation, but it needs to be done
      // once the element is inserted in DOM (if not the offsetLeft will be always 0)
      element.style.left = `${initialOffsetLefts[index] ?? element.offsetLeft}px`

      // trigger enter animation
      requestAnimationFrame(() => {
        element.style.opacity = '1'
        element.style.position = 'absolute'
        element.style.transform = 'translateY(0)'
      })

      done()
    }

    const onLeave = (el: Element, done: () => void) => {
      const element = el as HTMLElement

      // trigger leave animation
      requestAnimationFrame(() => {
        element.style.opacity = '0'
        element.style.transform = 'translateY(5px)'
      })

      // Wait for the animation to finish (done() exectution extracts the element from the DOM)
      setTimeout(done, props.animationDurationInMs)
    }

    // Changing the request will trigger the appear animation, so we need to reset the
    // style after it finishes
    x.on('SearchRequestChanged', false).subscribe(() => {
      resetTransitionStyle([])
    })

    onBeforeUnmount(() => {
      isUnmounting = true
      x.emit('RelatedPromptsVisibilityChanged', false)
      x.emit('RelatedPromptsUnmounted')
    })

    return {
      onSelect,
      onBeforeEnter,
      onEnter,
      onLeave,
      selectedPromptIndex,
      visibleRelatedPrompts,
      listItems,
      slidingPanelRef,
      isAnimating,
      x,
    }
  },
})
</script>

<style lang="css">
/*
 * The related prompts are absolutely positioned, so the panel has no content height. It must not
 * shrink when it is placed in a flex container (e.g. a vertical scroll), or it would collapse to 0.
 */
.x-related-prompts-tag-list-panel {
  flex-shrink: 0;
}
/*
 * The placeholder takes no space, so no gap is left in the grid if the related prompts request
 * returns nothing.
 */
.x-related-prompts-tag-list--placeholder {
  block-size: 0;
  min-block-size: 0;
  margin-block: 0;
  padding-block: 0;
  overflow: hidden;
}
.x-related-prompts-tag-list-scroll-container {
  height: 100%;
  position: relative;
}
.x-related-prompts-tag-list {
  display: flex;
  gap: 16px;
  min-width: 100%;
  width: 100%;
}
.x-related-prompts-tag-list-item {
  height: 100%;
  flex-shrink: 0;
}
</style>

<docs lang="mdx">
## Events

A list of events that the component will emit:

- [`RelatedPromptsVisibilityChanged`](https://github.com/empathyco/x/blob/main/packages/x-components/src/wiring/events.types.ts):
  the event is emitted when the component enters or leaves the viewport, and with `false` when it
  is unmounted. The event payload is whether the component is visible or not.
- [`RelatedPromptsUnmounted`](https://github.com/empathyco/x/blob/main/packages/x-components/src/wiring/events.types.ts):
  the event is emitted when the component is unmounted.
- [`UserSelectedARelatedPrompt`](https://github.com/empathyco/x/blob/main/packages/x-components/src/wiring/events.types.ts):
  the event is emitted when the user selects or deselects a related prompt. The event payload is
  the index of the related prompt.

## Request only when visible

When the `requestOnlyWhenVisible` option of the related prompts module config is enabled, the
related prompts are only requested while this component is visible in the viewport. If it becomes
visible again with the same request as the last one, the request is not repeated.

With that option enabled, when the user accepts a query different from the one of the last related
prompts request, the related prompts of the previous query are removed from the state, and any
pending request is cancelled. This way, the `relatedPrompts` of the state never belong to a previous
query while the new ones are not requested yet. If the same query is accepted again, the related
prompts are kept, as they are not requested again.

When the search module is registered, the related prompts of a new query or related tags are not
requested until the search response is rendered and this component is still visible. Projects
usually display it depending on the search results (e.g. only when there are few results), so the
related prompts are not requested for a search that ends up not displaying them.

Regardless of that option, while the related prompts of the current request have not been fetched
yet, the component renders no related prompts and has the `x-related-prompts-tag-list--placeholder`
class, which sets its height, vertical margins and paddings to `0`. Its visibility is still detected
while it is in the viewport, and no gap is left if the request returns no related prompts.

```js
new XInstaller({
  // ...
  xModules: {
    relatedPrompts: {
      config: {
        requestOnlyWhenVisible: true,
      },
    },
  },
}).init()
```

## See it in action

### Basic usage

```vue live
<template>
  <RelatedPromptsTagList />
</template>

<script setup>
import { RelatedPromptsTagList } from '@empathyco/x-components/related-prompts'
</script>
```

### Customizing tag colors and classes

```vue live
<template>
  <RelatedPromptsTagList :tagColors="['x-bg-neutral-50', 'x-bg-lead-50']" tagClass="rounded" />
</template>

<script setup>
import { RelatedPromptsTagList } from '@empathyco/x-components/related-prompts'
</script>
```

### Using the default slot to customize prompt rendering

```vue live
<template>
  <RelatedPromptsTagList>
    <template #default="{ relatedPrompt, onSelect, isSelected }">
      <button :class="{ selected: isSelected }" @click="onSelect()">
        {{ relatedPrompt.suggestionText }}
      </button>
    </template>
  </RelatedPromptsTagList>
</template>

<script setup>
import { RelatedPromptsTagList } from '@empathyco/x-components/related-prompts'
</script>
```

### Customizing extra content in RelatedPrompt

```vue live
<template>
  <RelatedPromptsTagList>
    <template #related-prompt-extra-content="{ relatedPrompt }">
      <span>Extra: {{ relatedPrompt.suggestionText }}</span>
    </template>
  </RelatedPromptsTagList>
</template>

<script setup>
import { RelatedPromptsTagList } from '@empathyco/x-components/related-prompts'
</script>
```
</docs>
