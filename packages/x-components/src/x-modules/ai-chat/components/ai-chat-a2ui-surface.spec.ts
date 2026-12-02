import type { Result } from '@empathyco/x-types'
import type { VueWrapper } from '@vue/test-utils'
import type { Component } from 'vue'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import { getDataTestSelector } from '../../../__tests__/utils'
import {
  createResult,
  createSurfaceOperation,
  inlineResultsOperations,
  SURFACE_ID,
  templateResultsOperations,
} from '../a2ui/__tests__/fixtures'
import AiChatA2uiSurface from './ai-chat-a2ui-surface.vue'

/** A project component: lays out its children in a list. */
const Stack = defineComponent({
  props: { title: String },
  setup:
    (props, { slots }) =>
    () =>
      h('ul', { class: 'stack', 'data-test': 'stack' }, [
        props.title && h('li', { class: 'title' }, props.title),
        ...(slots.default?.() ?? []).map(child => h('li', child)),
      ]),
})

function render(
  props: Partial<InstanceType<typeof AiChatA2uiSurface>['$props']> = {},
  slots: Record<string, unknown> = {
    result: ({ result }: { result: Result }) => h('span', { class: 'card' }, result.name),
  },
) {
  return mount(AiChatA2uiSurface, {
    props: { operations: inlineResultsOperations, catalog: { Stack }, ...props },
    slots: slots as never,
  })
}

const cards = (wrapper: VueWrapper) => wrapper.findAll('.card').map(card => card.text())

function updateComponents(...components: unknown[]) {
  return { version: 'v0.9', updateComponents: { surfaceId: SURFACE_ID, components } }
}

describe('aiChatA2uiSurface', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders the layout of the surface and its results in the `#result` slot', () => {
    const wrapper = render()

    expect(wrapper.find(getDataTestSelector('stack')).exists()).toBe(true)
    expect(cards(wrapper)).toEqual(['Result sku-1', 'Result sku-2'])
    expect(wrapper.findAll(getDataTestSelector('a2ui-result'))).toHaveLength(2)
  })

  it('maps the result of the node to the result of the slot, with the AI chat tagging', () => {
    let result: Result | undefined
    render(undefined, {
      result: (scope: { result: Result }) => {
        result ??= scope.result
        return h('span', { class: 'card' })
      },
    })

    expect(result).toMatchObject({
      id: 'sku-1',
      name: 'Result sku-1',
      price: { value: 10 },
      tagging: {
        promptClick: { url: 'https://tagging.example.com/click', params: { id: 'sku-1' } },
        promptAdd2Cart: { url: 'https://tagging.example.com/add2cart', params: { id: 'sku-1' } },
      },
    })
  })

  it('renders the results of a template, bound to the data model', () => {
    const wrapper = render({ operations: templateResultsOperations })

    expect(cards(wrapper)).toEqual(['Result sku-1', 'Result sku-2'])
  })

  it('renders again when the data model changes', async () => {
    const wrapper = render({ operations: templateResultsOperations })

    await wrapper.setProps({
      operations: [
        ...templateResultsOperations,
        {
          version: 'v0.9',
          updateDataModel: {
            surfaceId: SURFACE_ID,
            path: '/results/1',
            value: createResult('sku-3'),
          },
        },
        {
          version: 'v0.9',
          updateDataModel: {
            surfaceId: SURFACE_ID,
            path: '/results/-',
            value: createResult('sku-4'),
          },
        },
      ],
    })

    expect(cards(wrapper)).toEqual(['Result sku-1', 'Result sku-3', 'Result sku-4'])
  })

  it('renders the bound properties of the components of the catalog', async () => {
    const operations = [
      createSurfaceOperation,
      updateComponents({ id: 'root', component: 'Stack', title: { path: '/title' } }),
      { version: 'v0.9', updateDataModel: { surfaceId: SURFACE_ID, path: '/title', value: 'Top' } },
    ]
    const wrapper = render({ operations })

    expect(wrapper.find('.title').text()).toBe('Top')

    await wrapper.setProps({
      operations: [
        ...operations,
        {
          version: 'v0.9',
          updateDataModel: { surfaceId: SURFACE_ID, path: '/title', value: 'Best' },
        },
      ],
    })

    expect(wrapper.find('.title').text()).toBe('Best')
  })

  it('renders a Result as the root of the surface, with the default catalog', () => {
    const wrapper = render({
      catalog: undefined,
      operations: [
        createSurfaceOperation,
        updateComponents({ id: 'root', component: 'Result', result: createResult('sku-9') }),
      ],
    })

    expect(cards(wrapper)).toEqual(['Result sku-9'])
  })

  it('renders nothing for the unknown components, but keeps rendering the others', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const wrapper = render({
      operations: [
        createSurfaceOperation,
        updateComponents(
          { id: 'root', component: 'Stack', children: ['unknown', 'result', 'toString'] },
          { id: 'unknown', component: 'Carousel', children: ['result'] },
          { id: 'toString', component: 'toString' },
          { id: 'result', component: 'Result', result: createResult('sku-1') },
        ),
      ],
    })

    expect(cards(wrapper)).toEqual(['Result sku-1'])
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('"Carousel" is not in the catalog'))
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('"toString" is not in the catalog'))
  })

  it('renders nothing for the references to components that do not exist', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const wrapper = render({
      operations: [
        createSurfaceOperation,
        updateComponents({ id: 'root', component: 'Stack', children: ['missing'] }),
      ],
    })

    expect(wrapper.find(getDataTestSelector('stack')).exists()).toBe(true)
    expect(cards(wrapper)).toEqual([])
  })

  it('does not break the chat when a component fails', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const Failing: Component = defineComponent({
      setup() {
        throw new Error('broken component')
      },
    })
    const wrapper = render({
      catalog: { Stack, Failing },
      operations: [
        createSurfaceOperation,
        updateComponents(
          { id: 'root', component: 'Stack', children: ['failing', 'result'] },
          { id: 'failing', component: 'Failing' },
          { id: 'result', component: 'Result', result: createResult('sku-1') },
        ),
      ],
    })

    expect(cards(wrapper)).toEqual(['Result sku-1'])
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('The component "failing" failed'),
      expect.any(Error),
    )
  })

  it('does not break the chat when the `result` of a Result node is not valid', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const wrapper = render({
      operations: [
        createSurfaceOperation,
        updateComponents(
          { id: 'root', component: 'Stack', children: ['none', 'text', 'result'] },
          { id: 'none', component: 'Result' },
          { id: 'text', component: 'Result', result: 'not a result' },
          { id: 'result', component: 'Result', result: createResult('sku-1') },
        ),
      ],
    })

    expect(cards(wrapper)).toEqual(['Result sku-1'])
  })

  it('does not let the agent inject HTML, styles or classes through the properties of a node', () => {
    const malicious = {
      innerHTML: '<img src=x onerror=alert(1)>',
      textContent: 'hacked',
      style: 'position:fixed;inset:0',
      class: 'evil',
      onClick: 'alert(1)',
      'data-evil': 'yes',
    }
    const wrapper = render({
      operations: [
        createSurfaceOperation,
        updateComponents(
          { id: 'root', component: 'Stack', children: ['result', 'stack'], title: 'Top' },
          { id: 'result', component: 'Result', result: createResult('sku-1'), ...malicious },
          { id: 'stack', component: 'Stack', ...malicious },
        ),
      ],
    })

    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.html()).not.toContain('onerror')
    expect(wrapper.html()).not.toContain('evil')
    expect(wrapper.html()).not.toContain('position')
    expect(wrapper.html()).not.toContain('hacked')
    expect(wrapper.html()).not.toContain('alert')
    expect(cards(wrapper)).toEqual(['Result sku-1'])
    expect(wrapper.find('.title').text()).toBe('Top')
  })

  it('passes to a component its declared props, also when the agent names them with dashes', () => {
    const Declared = defineComponent({
      props: { maxItems: Number },
      setup: props => () => h('i', { class: 'declared' }, String(props.maxItems)),
    })
    const wrapper = render({
      catalog: { Declared },
      operations: [
        createSurfaceOperation,
        updateComponents({ id: 'root', component: 'Declared', 'max-items': 3 }),
      ],
    })

    expect(wrapper.find('.declared').text()).toBe('3')
  })

  it('stops the components that contain themselves', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const wrapper = render({
      operations: [
        createSurfaceOperation,
        updateComponents({ id: 'root', component: 'Stack', children: ['root'] }),
      ],
    })

    expect(wrapper.find(getDataTestSelector('stack')).exists()).toBe(true)
  })

  it('renders nothing for the Result when there is no `#result` slot', () => {
    const wrapper = render(undefined, {})

    expect(wrapper.find(getDataTestSelector('stack')).exists()).toBe(true)
    expect(wrapper.find(getDataTestSelector('a2ui-result')).exists()).toBe(false)
  })

  it('lets a project replace a component of the default catalog', () => {
    const CustomResult = defineComponent({
      props: { result: Object },
      setup: props => () => h('b', { class: 'custom' }, (props.result as { __id: string }).__id),
    })
    const wrapper = render({ catalog: { Stack, Result: CustomResult } })

    expect(wrapper.findAll('.custom').map(item => item.text())).toEqual(['sku-1', 'sku-2'])
  })

  it('only renders the surfaces of its catalog id', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const operations = [
      { version: 'v0.9', createSurface: { surfaceId: 'mine', catalogId: 'project/catalog/v2' } },
      {
        version: 'v0.9',
        updateComponents: { surfaceId: 'mine', components: [{ id: 'root', component: 'Stack' }] },
      },
      ...inlineResultsOperations,
    ]

    const defaultCatalog = render({ operations })
    const projectCatalog = render({ operations, catalogId: 'project/catalog/v2' })

    expect(defaultCatalog.findAll(getDataTestSelector('a2ui-surface'))).toHaveLength(1)
    expect(cards(defaultCatalog)).toHaveLength(2)
    expect(projectCatalog.findAll(getDataTestSelector('a2ui-surface'))).toHaveLength(1)
    expect(cards(projectCatalog)).toHaveLength(0)
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('the catalog is "project/catalog/v2"'),
    )
  })

  it('renders nothing without operations', () => {
    const wrapper = render({ operations: [] })

    expect(wrapper.find(getDataTestSelector('a2ui-surface')).exists()).toBe(false)
    expect(wrapper.find('.x-ai-chat-a2ui').exists()).toBe(true)
  })

  it('adds the classes of the `ui` prop to its elements, keeping the default ones', () => {
    const wrapper = render({
      ui: { root: 'root-class', surface: ['surface-class'], result: { 'result-class': true } },
    })

    expect(wrapper.find(getDataTestSelector('a2ui')).classes()).toEqual([
      'x-ai-chat-a2ui',
      'root-class',
    ])
    expect(wrapper.find(getDataTestSelector('a2ui-surface')).classes()).toEqual([
      'x-ai-chat-a2ui-surface',
      'surface-class',
    ])
    expect(wrapper.find(getDataTestSelector('a2ui-result')).classes()).toEqual([
      'x-ai-chat-a2ui-result',
      'result-class',
    ])
  })
})
