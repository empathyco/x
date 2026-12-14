<template>
  <article class="ai-chat-demo-result" data-test="ai-chat-demo-result">
    <BaseResultLink :result="result" class="ai-chat-demo-result__link">
      <BaseResultImage
        :result="result"
        :load-animation="CrossFade"
        class="ai-chat-demo-result__image"
      >
        <template #placeholder><div class="ai-chat-demo-result__image-placeholder" /></template>
        <template #fallback><div class="ai-chat-demo-result__image-placeholder" /></template>
      </BaseResultImage>
      <h3 class="ai-chat-demo-result__name">{{ result.name }}</h3>
    </BaseResultLink>
    <div class="ai-chat-demo-result__prices">
      <BaseResultCurrentPrice :result="result" />
      <BaseResultPreviousPrice :result="result" class="ai-chat-demo-result__previous-price" />
    </div>
    <BaseAddToCart :result="result" class="ai-chat-demo-result__add-to-cart">
      Add to cart
    </BaseAddToCart>
  </article>
</template>

<script setup lang="ts">
import type { Result } from '@empathyco/x-types'
import type { PropType } from 'vue'
import { CrossFade } from '@x/components'
import {
  BaseAddToCart,
  BaseResultCurrentPrice,
  BaseResultImage,
  BaseResultLink,
  BaseResultPreviousPrice,
} from '@x/components/result'

/**
 * The result card of the AI chat demo, rendered in the `#result` slot of `AiChat`. It is built with
 * the same base components as a result card of the search results, so a click and an add to cart
 * emit the standard `UserClickedAResult` and `UserClickedResultAddToCart` events, and the `tagging`
 * module tracks the `promptClick` and `promptAdd2Cart` of the result.
 */
defineOptions({ name: 'AiChatDemoResult' })

defineProps({
  /** The result of the agent, mapped with the AI chat result schema. */
  result: {
    type: Object as PropType<Result>,
    required: true,
  },
})
</script>

<style lang="css" scoped>
.ai-chat-demo-result {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 160px;
  padding: 8px;
  border: 1px solid #d9d9d9;
  border-radius: 8px;
  background: #fff;
  font-size: 0.8125rem;
}

.ai-chat-demo-result__link {
  color: inherit;
  text-decoration: none;
}

.ai-chat-demo-result__image,
.ai-chat-demo-result__image-placeholder {
  aspect-ratio: 1;
  width: 100%;
  border-radius: 4px;
  background: #f1f1f1;
  object-fit: cover;
}

.ai-chat-demo-result__name {
  margin: 4px 0 0;
  font-size: 0.875rem;
  font-weight: 600;
}

.ai-chat-demo-result__prices {
  display: flex;
  gap: 6px;
  align-items: baseline;
}

.ai-chat-demo-result__previous-price {
  color: #666;
  text-decoration: line-through;
}

.ai-chat-demo-result__add-to-cart {
  padding: 4px 8px;
  border: none;
  border-radius: 6px;
  background: #1a1a1a;
  color: #fff;
  cursor: pointer;
}
</style>
