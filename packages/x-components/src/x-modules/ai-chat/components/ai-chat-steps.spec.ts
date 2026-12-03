import type { AgUiStep } from '../agui'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { getDataTestSelector } from '../../../__tests__/utils'
import AiChatSteps from './ai-chat-steps.vue'

const ROOT = getDataTestSelector('ai-chat-steps')
const SUMMARY = getDataTestSelector('ai-chat-steps-summary')
const STEP = getDataTestSelector('ai-chat-step')
const STEP_LABEL = getDataTestSelector('ai-chat-step-label')
const STEP_QUERY = getDataTestSelector('ai-chat-step-query')

function createStep(step: Partial<AgUiStep> = {}): AgUiStep {
  return {
    id: 'tool-1',
    messageId: 'assistant-1',
    name: 'catalog_search',
    rawArgs: '{"query":"running shoes"}',
    args: { query: 'running shoes' },
    done: true,
    ...step,
  }
}

const steps: AgUiStep[] = [
  createStep(),
  createStep({ id: 'tool-2', name: 'docs_search', rawArgs: '{}', args: {}, done: false }),
]

function render(props: Partial<InstanceType<typeof AiChatSteps>['$props']> = {}) {
  return mount(AiChatSteps, { props: { steps, ...props } })
}

function isOpen(wrapper: ReturnType<typeof render>): boolean {
  return (wrapper.find(ROOT).element as HTMLDetailsElement).open
}

describe('aiChatSteps', () => {
  it('renders each step with its tool label, falling back to the tool name, and its query', () => {
    const wrapper = render({ toolLabels: { catalog_search: 'Searching the catalog' } })
    const renderedSteps = wrapper.findAll(STEP)

    expect(renderedSteps).toHaveLength(2)
    expect(renderedSteps[0].find(STEP_LABEL).text()).toBe('Searching the catalog')
    expect(renderedSteps[0].find(STEP_QUERY).text()).toBe('“running shoes”')
    expect(renderedSteps[0].find(STEP_QUERY).attributes('dir')).toBe('auto')
    expect(renderedSteps[1].find(STEP_LABEL).text()).toBe('docs_search')
    expect(renderedSteps[1].find(STEP_QUERY).exists()).toBe(false)
  })

  it('does not use inherited properties of the tool labels as labels', () => {
    const wrapper = render({ steps: [createStep({ name: 'toString' })] })

    expect(wrapper.find(STEP_LABEL).text()).toBe('toString')
  })

  it('ignores a query that is not a string or is empty', () => {
    const wrapper = render({
      steps: [
        createStep({ id: 'a', args: { query: 42 } }),
        createStep({ id: 'b', args: { query: '  ' } }),
        createStep({ id: 'c', args: undefined }),
      ],
    })

    expect(wrapper.find(STEP_QUERY).exists()).toBe(false)
  })

  it('shows a spinner on the steps that run, and a check on the ones done', () => {
    const wrapper = render({ running: true })
    const [done, active] = wrapper.findAll(STEP)

    expect(done.classes()).toContain('x-ai-chat-step--done')
    expect(done.classes()).not.toContain('x-ai-chat-step--active')
    expect(active.classes()).toContain('x-ai-chat-step--active')
    expect(active.find('[data-test="ai-chat-step-icon"]').attributes('aria-hidden')).toBe('true')
  })

  it('marks the failed steps, and does not spin the unfinished ones once the run ends', () => {
    const wrapper = render({
      steps: [createStep({ error: 'Timeout' }), createStep({ id: 'tool-2', done: false })],
    })
    const [failed, unfinished] = wrapper.findAll(STEP)

    expect(failed.classes()).toContain('x-ai-chat-step--error')
    expect(unfinished.classes()).not.toContain('x-ai-chat-step--active')
  })

  it('is open while the run is in progress, and folded once it ends', async () => {
    const wrapper = render({ running: true })

    expect(isOpen(wrapper)).toBe(true)
    expect(wrapper.find(SUMMARY).text()).toBe('Thinking…')
    expect(wrapper.find(SUMMARY).attributes('aria-busy')).toBe('true')

    await wrapper.setProps({ running: false })

    expect(isOpen(wrapper)).toBe(false)
    expect(wrapper.find(SUMMARY).text()).toBe('2 steps')
    expect(wrapper.find(SUMMARY).attributes('aria-busy')).toBeUndefined()
  })

  it('can be opened again by the user once the run ends', async () => {
    const wrapper = render({ running: false })
    const details = wrapper.find(ROOT).element as HTMLDetailsElement

    details.open = true
    await wrapper.find(ROOT).trigger('toggle')

    expect(isOpen(wrapper)).toBe(true)
  })

  it('uses the texts of the props for the summary', async () => {
    const wrapper = render({
      running: true,
      runningText: 'Pensando…',
      doneText: (count: number) => `${count} pasos`,
    })

    expect(wrapper.find(SUMMARY).text()).toBe('Pensando…')

    await wrapper.setProps({ running: false })

    expect(wrapper.find(SUMMARY).text()).toBe('2 pasos')
  })

  it('uses the singular in the default summary of a single step', () => {
    const wrapper = render({ steps: [createStep()] })

    expect(wrapper.find(SUMMARY).text()).toBe('1 step')
  })

  it('adds the classes of `ui` to the default ones', () => {
    const wrapper = render({
      ui: {
        root: 'root-a',
        summary: 'summary-a',
        list: 'list-a',
        step: 'step-a',
        stepIcon: 'icon-a',
        stepLabel: 'label-a',
        stepQuery: 'query-a',
      },
    })

    expect(wrapper.find(ROOT).classes()).toEqual(['x-ai-chat-steps', 'root-a'])
    expect(wrapper.find(SUMMARY).classes()).toEqual(['x-ai-chat-steps-summary', 'summary-a'])
    expect(wrapper.find('ol').classes()).toEqual(['x-ai-chat-steps-list', 'list-a'])
    expect(wrapper.find(STEP).classes()).toEqual(
      expect.arrayContaining(['x-ai-chat-step', 'step-a']),
    )
    expect(wrapper.find('[data-test="ai-chat-step-icon"]').classes()).toEqual([
      'x-ai-chat-step-icon',
      'icon-a',
    ])
    expect(wrapper.find(STEP_LABEL).classes()).toEqual(['x-ai-chat-step-label', 'label-a'])
    expect(wrapper.find(STEP_QUERY).classes()).toEqual(['x-ai-chat-step-query', 'query-a'])
  })

  it('replaces the summary and each step through their slots', () => {
    const wrapper = mount(AiChatSteps, {
      props: { steps, running: true, toolLabels: { catalog_search: 'Catalog' } },
      slots: {
        summary: '<span data-test="custom-summary">{{ params.steps.length }}</span>',
        step: `<span data-test="custom-step">
                 {{ params.label }}|{{ params.query }}|{{ params.active }}
               </span>`,
      },
    })

    expect(wrapper.find(getDataTestSelector('custom-summary')).text()).toBe('2')
    expect(wrapper.findAll(getDataTestSelector('custom-step')).map(step => step.text())).toEqual([
      'Catalog|running shoes|false',
      'docs_search||true',
    ])
  })
})
