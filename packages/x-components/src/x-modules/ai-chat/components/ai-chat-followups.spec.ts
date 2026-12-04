import type { AiChatFollowup } from '@empathyco/x-types'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { getDataTestSelector } from '../../../__tests__/utils'
import AiChatFollowups from './ai-chat-followups.vue'

const ROOT = getDataTestSelector('ai-chat-followups')
const FOLLOWUP = getDataTestSelector('ai-chat-followup')

const followups: AiChatFollowup[] = [
  { label: 'label-1', prompt: 'prompt-1' },
  { label: 'label-2', prompt: 'prompt-2' },
  { label: 'label-3', prompt: 'prompt-3' },
]

function render(props: Partial<InstanceType<typeof AiChatFollowups>['$props']> = {}) {
  return mount(AiChatFollowups, { props: { followups, ...props } })
}

describe('aiChatFollowups', () => {
  it('renders a button per follow-up with its label', () => {
    const wrapper = render()

    expect(wrapper.findAll(FOLLOWUP).map(button => button.text())).toStrictEqual([
      'label-1',
      'label-2',
      'label-3',
    ])
  })

  it('renders nothing when there are no follow-ups', () => {
    const wrapper = render({ followups: [] })

    expect(wrapper.find(ROOT).exists()).toBe(false)
  })

  it('renders repeated labels', () => {
    const wrapper = render({
      followups: [
        { label: 'label-1', prompt: 'prompt-1' },
        { label: 'label-1', prompt: 'prompt-2' },
      ],
    })

    expect(wrapper.findAll(FOLLOWUP)).toHaveLength(2)
  })

  it('emits `select` with the follow-up when its button is clicked', async () => {
    const wrapper = render()

    await wrapper.findAll(FOLLOWUP)[1].trigger('click')

    expect(wrapper.emitted('select')).toHaveLength(1)
    expect(wrapper.emitted('select')![0][0]).toBe(followups[1])
    expect(wrapper.emitted('select')![0][1]).toBeInstanceOf(MouseEvent)
  })

  it('adds the classes of `ui` to the default ones', () => {
    const wrapper = render({ ui: { root: 'root-a', item: 'item-a', followup: 'followup-a' } })

    expect(wrapper.find(ROOT).classes()).toStrictEqual(['x-ai-chat-followups', 'root-a'])
    expect(wrapper.find('li').classes()).toStrictEqual(['x-ai-chat-followups-item', 'item-a'])
    expect(wrapper.find(FOLLOWUP).classes()).toStrictEqual(['x-ai-chat-followup', 'followup-a'])
  })

  it('replaces the content of each follow-up through the `followup` slot', () => {
    const wrapper = mount(AiChatFollowups, {
      props: { followups },
      slots: { followup: '<span data-test="custom">{{ params.followup.prompt }}</span>' },
    })

    expect(wrapper.findAll(getDataTestSelector('custom')).map(item => item.text())).toStrictEqual([
      'prompt-1',
      'prompt-2',
      'prompt-3',
    ])
  })

  it('uses `label` as the accessible name of the list', () => {
    expect(render().find(ROOT).attributes('aria-label')).toBe('Suggested questions')
    expect(render({ label: 'label-a' }).find(ROOT).attributes('aria-label')).toBe('label-a')
  })

  it('renders the buttons with `type="button"` and `dir="auto"`', () => {
    const buttons = render().findAll(FOLLOWUP)

    for (const button of buttons) {
      expect(button.attributes('type')).toBe('button')
      expect(button.attributes('dir')).toBe('auto')
    }
  })
})
