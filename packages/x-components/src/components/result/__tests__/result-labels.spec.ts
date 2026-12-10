import type { Result, ResultLabel } from '@empathyco/x-types'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { createResultStub } from '../../../__stubs__/results-stubs.factory'
import { getDataTestSelector } from '../../../__tests__/utils'
import ResultLabels from '../result-labels.vue'

function render({
  labels,
  props = {},
  slots,
}: {
  labels?: ResultLabel<string>[]
  props?: Partial<{
    position: string
    max: number
    texts: Record<string, string> | ((label: ResultLabel<string>) => string | undefined)
  }>
  slots?: Record<string, string>
} = {}) {
  const result: Result = createResultStub('Jacket', { labels })
  const wrapper = mount(ResultLabels, { props: { result, ...props }, slots })

  return {
    wrapper,
    getRoot: () => wrapper.find(getDataTestSelector('result-labels')),
    getLabels: () => wrapper.findAll(getDataTestSelector('result-label')),
    getTexts: () =>
      wrapper.findAll(getDataTestSelector('result-label-text')).map(text => text.text()),
    getImages: () => wrapper.findAll(getDataTestSelector('result-label-image')),
  }
}

describe('testing ResultLabels component', () => {
  it('renders nothing when the result has no labels', () => {
    expect(render().getRoot().exists()).toBe(false)
    expect(render({ labels: [] }).getRoot().exists()).toBe(false)
  })

  it('renders nothing when the result has no labels for the position', () => {
    const { getRoot } = render({ labels: [{ id: 'new', position: 'after-title', text: 'New' }] })

    expect(getRoot().exists()).toBe(false)
  })

  it('renders the labels of the default position in the order of the list', () => {
    const { getRoot, getTexts } = render({
      labels: [
        { id: 'new', position: 'image-top-start', text: 'New' },
        { id: 'eco', position: 'after-title', text: 'Eco' },
        { id: 'discount', position: 'image-top-start', text: '-20%' },
      ],
    })

    expect(getRoot().classes()).toEqual([
      'x-result-labels',
      'x-result-labels--image-top-start',
      'x-result-labels--over-image',
    ])
    expect(getTexts()).toEqual(['New', '-20%'])
  })

  it('renders the labels without a position in the default position', () => {
    const { getTexts } = render({
      labels: [
        { id: 'eco', text: 'Eco' },
        { id: 'new', position: 'after-title', text: 'New' },
      ],
    })

    expect(getTexts()).toEqual(['Eco'])
  })

  it('renders the labels of the given position', () => {
    const { getRoot, getTexts } = render({
      labels: [
        { id: 'new', position: 'image-top-start', text: 'New' },
        { id: 'eco', position: 'after-title', text: 'Eco' },
      ],
      props: { position: 'after-title' },
    })

    expect(getRoot().classes()).toContain('x-result-labels--after-title')
    expect(getRoot().classes()).not.toContain('x-result-labels--over-image')
    expect(getTexts()).toEqual(['Eco'])
  })

  it.each(['image-top-start', 'image-top-end', 'image-bottom-start', 'image-bottom-end'])(
    'draws the labels of the %s position over the image',
    position => {
      const { getRoot } = render({
        labels: [{ id: 'new', position, text: 'New' }],
        props: { position },
      })

      expect(getRoot().classes()).toEqual([
        'x-result-labels',
        `x-result-labels--${position}`,
        'x-result-labels--over-image',
      ])
    },
  )

  it('renders the labels of a project position in the flow', () => {
    const { getRoot, getTexts } = render({
      labels: [{ id: 'new', position: 'middle-center', text: 'New' }],
      props: { position: 'middle-center' },
    })

    expect(getRoot().classes()).toEqual(['x-result-labels', 'x-result-labels--middle-center'])
    expect(getTexts()).toEqual(['New'])
  })

  it('adds a class with the id to each label', () => {
    const { getLabels } = render({
      labels: [{ id: 'free-shipping', position: 'image-top-start', text: 'Free shipping' }],
    })

    expect(getLabels()[0].classes()).toEqual(['x-result-label', 'x-result-label--free-shipping'])
  })

  it('adds the data-ui and data-label attributes to style the labels', () => {
    const { getRoot, getLabels, wrapper } = render({
      labels: [
        { id: 'sale', position: 'after-title', text: 'Sale', image: 'sale.svg' },
        { id: 'new', position: 'after-title', text: 'New' },
      ],
      props: { position: 'after-title' },
    })

    expect(getRoot().attributes('data-ui')).toBe('result-labels')
    expect(getRoot().attributes('data-label-position')).toBe('after-title')
    expect(getLabels().map(label => label.attributes('data-ui'))).toEqual([
      'result-label',
      'result-label',
    ])
    expect(getLabels().map(label => label.attributes('data-label-id'))).toEqual(['sale', 'new'])
    expect(wrapper.find('[data-ui="result-label-image"]').attributes('src')).toBe('sale.svg')
    expect(wrapper.findAll('[data-ui="result-label-text"]').map(text => text.text())).toEqual([
      'Sale',
      'New',
    ])
  })

  it('keeps the first labels when there are more than the max', () => {
    const { getTexts } = render({
      labels: [
        { id: 'a', position: 'image-top-start', text: 'A' },
        { id: 'b', position: 'image-top-start', text: 'B' },
        { id: 'c', position: 'image-top-start', text: 'C' },
      ],
      props: { max: 2 },
    })

    expect(getTexts()).toEqual(['A', 'B'])
  })

  it('renders nothing when the max is 0', () => {
    const { getRoot } = render({
      labels: [{ id: 'a', position: 'image-top-start', text: 'A' }],
      props: { max: 0 },
    })

    expect(getRoot().exists()).toBe(false)
  })

  it('renders the text of the texts prop for the labels without a text', () => {
    const { getTexts } = render({
      labels: [
        { id: 'new', position: 'image-top-start' },
        { id: 'outlet', position: 'image-top-start', text: 'Feed outlet' },
        { id: 'unknown', position: 'image-top-start' },
      ],
      props: { texts: { new: 'Nuevo', outlet: 'Outlet' } },
    })

    expect(getTexts()).toEqual(['Nuevo', 'Feed outlet'])
  })

  it('renders the text of the texts function for the labels without a text', () => {
    const { getTexts } = render({
      labels: [
        { id: 'ends-on', position: 'image-top-start', metadata: { date: '12 Dec' } },
        { id: 'outlet', position: 'image-top-start', text: 'Feed outlet' },
        { id: 'unknown', position: 'image-top-start' },
      ],
      props: {
        texts: label =>
          label.id === 'ends-on' ? `Ends on ${String(label.metadata?.date)}` : undefined,
      },
    })

    expect(getTexts()).toEqual(['Ends on 12 Dec', 'Feed outlet'])
  })

  it('renders the image of a label with its alt when it has no text', () => {
    const { getImages, getTexts } = render({
      labels: [{ id: 'eco', position: 'image-top-start', image: '/eco.svg', alt: 'Eco' }],
    })

    expect(getImages()).toHaveLength(1)
    expect(getImages()[0].attributes()).toMatchObject({ src: '/eco.svg', alt: 'Eco' })
    expect(getTexts()).toEqual([])
  })

  it('skips the labels with nothing to render, without taking a place of the max', () => {
    const { getLabels, getTexts } = render({
      labels: [
        { id: 'unknown', position: 'image-top-start' },
        { id: 'a', position: 'image-top-start', text: 'A' },
        { id: 'b', position: 'image-top-start', text: 'B' },
      ],
      props: { max: 1 },
    })

    expect(getLabels()).toHaveLength(1)
    expect(getTexts()).toEqual(['A'])
  })

  it('renders nothing when no label has anything to render', () => {
    const { getRoot } = render({ labels: [{ id: 'unknown', position: 'image-top-start' }] })

    expect(getRoot().exists()).toBe(false)
  })

  it('renders the text over the image when a label has both', () => {
    const { getImages, getLabels, getTexts } = render({
      labels: [
        { id: 'sale', position: 'image-top-start', image: '/star.svg', alt: 'Sale', text: '-30%' },
      ],
    })

    expect(getLabels()[0].classes()).toContain('x-result-label--with-image')
    expect(getImages()[0].attributes('alt')).toBe('')
    expect(getTexts()).toEqual(['-30%'])
  })

  it('allows to replace the content of each label with the label slot', () => {
    const { getLabels } = render({
      labels: [{ id: 'new', position: 'image-top-start', metadata: { size: 30 } }],
      props: { texts: { new: 'New' } },
      slots: {
        label: `<template #label="{ label, text }">
          <b data-test="custom-label">{{ text }} {{ label.metadata.size }}</b>
        </template>`,
      },
    })

    expect(getLabels()[0].find(getDataTestSelector('custom-label')).text()).toBe('New 30')
    expect(getLabels()[0].find(getDataTestSelector('result-label-text')).exists()).toBe(false)
  })

  it('updates the labels when the result changes', async () => {
    const { wrapper, getTexts } = render({
      labels: [{ id: 'new', position: 'image-top-start', text: 'New' }],
    })

    await wrapper.setProps({
      result: createResultStub('Jacket', {
        labels: [{ id: 'outlet', position: 'image-top-start', text: 'Outlet' }],
      }),
    })

    expect(getTexts()).toEqual(['Outlet'])
  })
})
