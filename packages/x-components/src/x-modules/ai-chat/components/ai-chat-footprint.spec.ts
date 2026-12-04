import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { getDataTestSelector } from '../../../__tests__/utils'
import AiChatFootprint from './ai-chat-footprint.vue'

const ROOT = getDataTestSelector('ai-chat-footprint')
const ROUTE = getDataTestSelector('ai-chat-footprint-route')
const DURATION = getDataTestSelector('ai-chat-footprint-duration')
const TOKENS = getDataTestSelector('ai-chat-footprint-tokens')

function render(props: Partial<InstanceType<typeof AiChatFootprint>['$props']> = {}) {
  return mount(AiChatFootprint, {
    props: { footprint: { route: 'agent', durationMs: 3456, tokens: 12 }, ...props },
  })
}

describe('aiChatFootprint', () => {
  it('renders the route, the seconds and the tokens of the run', () => {
    const wrapper = render()

    expect(wrapper.find(ROUTE).text()).toBe('agent mode')
    expect(wrapper.find(DURATION).text()).toBe('3.5 s')
    expect(wrapper.find(TOKENS).text()).toBe('12 tokens')
  })

  it('uses the route labels, and the texts of the props', () => {
    const wrapper = render({
      routeLabels: { agent: 'Agente' },
      routeText: (label: string) => `Modo ${label}`,
      durationText: (durationMs: number) => `${durationMs} ms`,
      tokensText: (tokens: number) => `${tokens} tókenes`,
    })

    expect(wrapper.find(ROUTE).text()).toBe('Modo Agente')
    expect(wrapper.find(DURATION).text()).toBe('3456 ms')
    expect(wrapper.find(TOKENS).text()).toBe('12 tókenes')
  })

  it('only renders the fields that are known', () => {
    const wrapper = render({ footprint: { durationMs: 0 } })

    expect(wrapper.find(ROUTE).exists()).toBe(false)
    expect(wrapper.find(DURATION).text()).toBe('0.0 s')
    expect(wrapper.find(TOKENS).exists()).toBe(false)
  })

  it('renders nothing when no field is known', () => {
    const wrapper = render({ footprint: { route: '', tokens: Number.NaN } })

    expect(wrapper.find(ROOT).exists()).toBe(false)
  })

  it('adds the classes of `ui` to the default ones', () => {
    const wrapper = render({
      ui: { root: 'root-a', route: 'route-a', duration: 'duration-a', tokens: 'tokens-a' },
    })

    expect(wrapper.find(ROOT).classes()).toEqual(['x-ai-chat-footprint', 'root-a'])
    expect(wrapper.find(ROUTE).classes()).toEqual(['x-ai-chat-footprint-route', 'route-a'])
    expect(wrapper.find(DURATION).classes()).toEqual(['x-ai-chat-footprint-duration', 'duration-a'])
    expect(wrapper.find(TOKENS).classes()).toEqual(['x-ai-chat-footprint-tokens', 'tokens-a'])
  })

  it('replaces its content through the default slot', () => {
    const wrapper = mount(AiChatFootprint, {
      props: { footprint: { tokens: 7 } },
      slots: { default: '<span data-test="custom">{{ params.footprint.tokens }}</span>' },
    })

    expect(wrapper.find(getDataTestSelector('custom')).text()).toBe('7')
  })
})
