import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { AISphereIcon } from '../index'

describe('aISphereIcon', () => {
  it('renders a decorative svg with the halftone circles', () => {
    const wrapper = mount(AISphereIcon)

    expect(wrapper.element.tagName.toLowerCase()).toBe('svg')
    expect(wrapper.attributes('aria-hidden')).toBe('true')
    expect(wrapper.attributes('fill')).toBe('currentColor')
    expect(wrapper.classes()).toContain('x-ai-sphere-icon')
    expect(wrapper.findAll('circle')).toHaveLength(71)
  })
})
