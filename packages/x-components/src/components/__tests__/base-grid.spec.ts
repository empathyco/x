import type { ListItem } from '../../utils/types'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { installNewXPlugin } from '../../__tests__/utils'
import BaseGrid from '../base-grid.vue'

class MockResizeObserver implements ResizeObserver {
  observe = vi.fn()
  unobserve = vi.fn()
  disconnect = vi.fn()
}

window.ResizeObserver = MockResizeObserver as any

/**
 * Mounts a `BaseGrid` with the given items.
 *
 * @param items - The items to render.
 * @returns A function to get the classes of the grid item of the given id.
 */
function render(items: ListItem[]) {
  const wrapper = mount(BaseGrid, {
    global: { plugins: [installNewXPlugin()] },
    props: { items },
    slots: { default: `<template #default="{ item }"><span>{{ item.id }}</span></template>` },
  })
  return {
    getClasses: (id: string) =>
      wrapper
        .findAll('.x-base-grid__item')
        .find(item => item.text() === id)!
        .classes(),
  }
}

describe('testing BaseGrid component', () => {
  it('adds the full-width class to the items rendered as a whole row', () => {
    const { getClasses } = render([
      { id: 'banner', modelName: 'Banner' },
      { id: 'next-queries', modelName: 'NextQueriesGroup' },
      { id: 'related-prompts', modelName: 'RelatedPromptsGroup' },
      { id: 'vendor-related-prompts', modelName: 'VendorRelatedPromptsGroup' },
      { id: 'vendor-banner', modelName: 'VendorBanner' },
    ])

    expect(getClasses('banner')).toContain('x-base-grid__item--full-width')
    expect(getClasses('banner')).toContain('x-base-grid__banner')
    expect(getClasses('next-queries')).toContain('x-base-grid__item--full-width')
    expect(getClasses('related-prompts')).toContain('x-base-grid__item--full-width')
    expect(getClasses('vendor-related-prompts')).toContain('x-base-grid__item--full-width')
    expect(getClasses('vendor-banner')).toContain('x-base-grid__item--full-width')
  })

  it('does not add the full-width class to the items rendered in a single cell', () => {
    const { getClasses } = render([
      { id: 'result', modelName: 'Result' },
      { id: 'vendor-result', modelName: 'VendorResult' },
      { id: 'vendor-banner', modelName: 'VendorBanner', position: 2 } as ListItem,
    ])

    expect(getClasses('result')).not.toContain('x-base-grid__item--full-width')
    expect(getClasses('result')).toContain('x-base-grid__result')
    expect(getClasses('vendor-result')).not.toContain('x-base-grid__item--full-width')
    expect(getClasses('vendor-banner')).not.toContain('x-base-grid__item--full-width')
  })
})
