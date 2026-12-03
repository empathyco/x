import type { AriaLabels } from '../../../types'
import type { Tab } from '../index'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { ariaProvide, getDataTestSelector } from '../../../__tests__/utils'
import Tabs from '../tabs.vue'

function render({ items = [], ariaLabels = {} }: { items?: Tab[]; ariaLabels?: AriaLabels } = {}) {
  const wrapper = mount(
    {
      components: { Tabs },
      data: () => ({ items }),
      template: '<Tabs :items="items"/>',
    },
    {
      global: {
        provide: ariaProvide(ariaLabels),
      },
    },
  )

  return {
    wrapper,
    getTabsEl: () => wrapper.find(getDataTestSelector('tabs')),
    getTabButtons: () => wrapper.findAll(getDataTestSelector('tab')),
    getSelectedTabButtons: () => wrapper.findAll('.x-tab--is-selected'),
  }
}

describe('testing Tabs component', () => {
  it('renders one tab per item, each showing its label', () => {
    const { getTabsEl, getTabButtons } = render({
      items: [
        { id: '1', label: 'First', click: vi.fn() },
        { id: '2', label: 'Second', click: vi.fn() },
      ],
    })

    expect(getTabsEl().exists()).toBe(true)
    expect(getTabButtons()).toHaveLength(2)
    expect(getTabButtons()[0].text()).toBe('First')
    expect(getTabButtons()[1].text()).toBe('Second')
  })

  it('renders the default aria-label on the tablist', () => {
    const { getTabsEl } = render()

    expect(getTabsEl().attributes('aria-label')).toBe('Tabs')
  })

  it('resolves the tablist aria-label from the global configuration', () => {
    const { getTabsEl } = render({ ariaLabels: { tabs: { root: 'Product categories' } } })

    expect(getTabsEl().attributes('aria-label')).toBe('Product categories')
  })

  it('renders no tab selected initially', () => {
    const { getSelectedTabButtons } = render({
      items: [
        { id: '1', label: 'First', click: vi.fn() },
        { id: '2', label: 'Second', click: vi.fn() },
      ],
    })

    expect(getSelectedTabButtons()).toHaveLength(0)
  })

  it("invokes the clicked tab's click callback", async () => {
    const firstClick = vi.fn()
    const secondClick = vi.fn()
    const { getTabButtons } = render({
      items: [
        { id: '1', label: 'First', click: firstClick },
        { id: '2', label: 'Second', click: secondClick },
      ],
    })

    await getTabButtons()[1].trigger('click')

    expect(secondClick).toHaveBeenCalledTimes(1)
    expect(firstClick).not.toHaveBeenCalled()
  })
})
