import type { Promoted as PromotedModel } from '@empathyco/x-types'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { createPromotedStub } from '../../../../__stubs__/promoteds-stubs.factory'
import { getDataTestSelector, installNewXPlugin } from '../../../../__tests__/utils'
import { getXComponentXModuleName, isXComponent } from '../../../../components/x-component.utils'
import Promoted from '../promoted.vue'

function renderPromoted({
  template = `<Promoted v-bind="$attrs"/>`,
  promoted = createPromotedStub('default-promoted'),
  titleClass,
  target,
}: RenderPromotedOptions = {}) {
  const wrapper = mount(
    {
      components: {
        Promoted,
      },
      template,
    },
    {
      props: {
        promoted,
        titleClass,
        target,
      },
      global: {
        plugins: [installNewXPlugin()],
      },
    },
  )

  return {
    wrapper: wrapper.findComponent(Promoted),
  }
}

describe('testing Promoted component', () => {
  it('is an XComponent', () => {
    const { wrapper } = renderPromoted()
    expect(isXComponent(wrapper.vm)).toEqual(true)
  })

  it('has Search as XModule', () => {
    const { wrapper } = renderPromoted()
    expect(getXComponentXModuleName(wrapper.vm)).toEqual('search')
  })

  it('renders the promoted component', () => {
    const { wrapper } = renderPromoted({
      promoted: {
        modelName: 'Promoted',
        id: '12345',
        url: 'https://empathy.co',
        title: 'Search UIs',
        image: 'https://empathy.co/x-components.jpg',
        position: 1,
        tagging: {
          click: { url: 'https://track-things.com', params: {} },
        },
      },
    })

    expect(wrapper.get(getDataTestSelector('promoted')).text()).toEqual('Search UIs')
  })

  it('allows adding classes to the title', () => {
    const { wrapper } = renderPromoted({
      titleClass: 'custom-class',
    })
    const title = wrapper.get(getDataTestSelector('promoted-title'))

    expect(title.classes('custom-class')).toBe(true)
  })

  it('opens the promoted URL in a new tab when target is _blank', () => {
    const { wrapper } = renderPromoted({ target: '_blank' })

    expect(wrapper.attributes('target')).toBe('_blank')
    expect(wrapper.attributes('rel')).toBe('noopener')
  })

  it('does not set target nor rel by default', () => {
    const { wrapper } = renderPromoted()

    expect(wrapper.attributes('target')).toBeUndefined()
    expect(wrapper.attributes('rel')).toBeUndefined()
  })
})

interface RenderPromotedOptions {
  /** The promoted data. */
  promoted?: PromotedModel
  /** The template to be rendered. */
  template?: string
  /** Class to customize the title element. */
  titleClass?: string
  /** Where to open the promoted URL. */
  target?: '_self' | '_blank' | '_parent' | '_top'
}
