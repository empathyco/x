import type { ResultFeature } from '../../types'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, inject } from 'vue'
import DisplayClickProvider from '../display-click-provider.vue'

const Child = defineComponent({
  name: 'ChildItem',
  setup: () => ({
    resultClickExtraEvents: inject<string[]>('resultClickExtraEvents'),
    resultAddToCartExtraEvents: inject<string[]>('resultAddToCartExtraEvents'),
  }),
  template: `<div />`,
})

/**
 * Renders the {@link DisplayClickProvider} component, exposing a basic API for testing.
 *
 * @param resultFeature - The result feature to render the provider with.
 *
 * @returns The extra events injected by the provider's child.
 */
function renderDisplayClickProvider(resultFeature: ResultFeature) {
  const wrapper = mount(
    {
      components: { DisplayClickProvider, Child },
      template: `
        <DisplayClickProvider :resultFeature="resultFeature">
          <Child />
        </DisplayClickProvider>`,
    },
    { props: { resultFeature } },
  )

  const child = wrapper.findComponent(Child).vm as unknown as {
    resultClickExtraEvents: string[]
    resultAddToCartExtraEvents: string[]
  }

  return {
    resultClickExtraEvents: child.resultClickExtraEvents,
    resultAddToCartExtraEvents: child.resultAddToCartExtraEvents,
  }
}

describe('testing DisplayClickProvider component', () => {
  it('provides the feature extra events for the features that have them', () => {
    const { resultClickExtraEvents, resultAddToCartExtraEvents } =
      renderDisplayClickProvider('related_prompts')

    expect(resultClickExtraEvents).toEqual([
      'UserClickedARelatedPromptResult',
      'UserClickedADisplayResult',
    ])
    expect(resultAddToCartExtraEvents).toEqual(['UserClickedARelatedPromptAdd2Cart'])
  })

  it('does not provide undefined events for the features without extra events', () => {
    const { resultClickExtraEvents, resultAddToCartExtraEvents } = renderDisplayClickProvider(
      'semantic_recommendations',
    )

    expect(resultClickExtraEvents).toEqual(['UserClickedADisplayResult'])
    expect(resultAddToCartExtraEvents).toEqual([])
  })
})
