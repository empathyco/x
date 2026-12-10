import type { Result } from '@empathyco/x-types'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import { getDataTestSelector, getMockedAdapter, installNewXPlugin } from '../../../__tests__/utils'
import BaseResultAddToCart from '../../../components/result/base-result-add-to-cart.vue'
import BaseResultLink from '../../../components/result/base-result-link.vue'
import { taggingXModule } from '../../tagging/x-module'
import { createResult, createSurfaceOperation, SURFACE_ID } from '../a2ui/__tests__/fixtures'
import AiChatA2uiSurface from './ai-chat-a2ui-surface.vue'

/** The `#result` slot of a project: a card with the base link and add to cart components. */
function resultCard({ result }: { result: Result }) {
  return h('div', [
    h(BaseResultLink, { result }, () => result.name),
    h(BaseResultAddToCart, { result }, () => 'Add'),
  ])
}

function resultsOperations(...sources: ReturnType<typeof createResult>[]) {
  return [
    createSurfaceOperation,
    {
      version: 'v0.9',
      updateComponents: {
        surfaceId: SURFACE_ID,
        components: sources.map((source, index) => ({
          id: index === 0 ? 'root' : `result-${index}`,
          component: 'Result',
          result: source,
        })),
      },
    },
  ]
}

/** Renders the surface with the real `tagging` module and a mocked `tagging` adapter. */
function render(source = createResult('sku-1')) {
  const tagging = vi.fn(async (..._args: unknown[]) => undefined)
  const wrapper = mount(AiChatA2uiSurface, {
    props: { operations: resultsOperations(source) },
    slots: { result: resultCard as never },
    global: {
      plugins: [
        installNewXPlugin({
          adapter: { ...getMockedAdapter(), tagging },
          initialXModules: [taggingXModule],
        }),
      ],
    },
  })
  return { wrapper, tagging }
}

describe('ai chat results tagging', () => {
  it('tracks only `promptClick` when clicking a result', async () => {
    const { wrapper, tagging } = render()
    await wrapper.find(getDataTestSelector('result-link')).trigger('click')

    expect(tagging).toHaveBeenCalledTimes(1)
    expect(tagging).toHaveBeenCalledWith({
      url: 'https://tagging.example.com/click',
      params: { id: 'sku-1', follow: false },
    })
  })

  it('tracks only `promptAdd2Cart` when adding a result to the cart', async () => {
    const { wrapper, tagging } = render()
    await wrapper.find(getDataTestSelector('result-add-to-cart')).trigger('click')

    expect(tagging).toHaveBeenCalledTimes(1)
    expect(tagging).toHaveBeenCalledWith({
      url: 'https://tagging.example.com/add2cart',
      params: { id: 'sku-1', follow: false },
    })
  })

  it('does not track the standard `click` / `add2cart` of an AI chat result', async () => {
    const source = createResult('sku-1')
    const withStandardTagging = {
      ...source,
      tagging: {
        ...source.tagging,
        click: 'https://tagging.example.com/standard-click?id=sku-1',
        add2cart: 'https://tagging.example.com/standard-add2cart?id=sku-1',
      },
    }
    const { wrapper, tagging } = render(withStandardTagging)

    await wrapper.find(getDataTestSelector('result-link')).trigger('click')
    expect(tagging).toHaveBeenCalledTimes(1)
    expect(tagging).toHaveBeenLastCalledWith({
      url: 'https://tagging.example.com/click',
      params: { id: 'sku-1', follow: false },
    })

    await wrapper.find(getDataTestSelector('result-add-to-cart')).trigger('click')
    expect(tagging).toHaveBeenCalledTimes(2)
    expect(tagging).toHaveBeenLastCalledWith({
      url: 'https://tagging.example.com/add2cart',
      params: { id: 'sku-1', follow: false },
    })
  })

  it('sends nothing for the results without the prompt tagging', async () => {
    const { tagging: _tagging, ...withoutTagging } = createResult('sku-1')
    const { wrapper, tagging } = render(withoutTagging)

    await wrapper.find(getDataTestSelector('result-link')).trigger('click')
    await wrapper.find(getDataTestSelector('result-add-to-cart')).trigger('click')

    expect(tagging).not.toHaveBeenCalled()
  })
})
