import type { Banner as BannerModel } from '@empathyco/x-types'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { createBannerStub } from '../../../../__stubs__/banners-stubs.factory'
import { getDataTestSelector, installNewXPlugin } from '../../../../__tests__/utils'
import { getXComponentXModuleName, isXComponent } from '../../../../components/x-component.utils'
import { XPlugin } from '../../../../plugins/index'
import Banner from '../banner.vue'

function renderBanner({
  template = `<Banner v-bind="$attrs" />`,
  banner = createBannerStub('default-banner'),
  titleClass,
  clickEvent,
  target,
}: RenderBannerOptions = {}) {
  const wrapper = mount(
    {
      components: {
        Banner,
      },
      template,
    },
    {
      props: {
        banner,
        titleClass,
        clickEvent,
        target,
      },
      global: {
        plugins: [installNewXPlugin()],
      },
    },
  )

  return {
    wrapper: wrapper.findComponent(Banner),
  }
}

describe('testing Banner component', () => {
  it('is an XComponent', () => {
    const { wrapper } = renderBanner()
    expect(isXComponent(wrapper.vm)).toEqual(true)
  })

  it('has Search as XModule', () => {
    const { wrapper } = renderBanner()
    expect(getXComponentXModuleName(wrapper.vm)).toEqual('search')
  })

  it('renders a banner component with title', () => {
    const { wrapper } = renderBanner({
      banner: createBannerStub('banner', { title: 'Search UIs' }),
    })

    expect(wrapper.get(getDataTestSelector('banner')).text()).toEqual('Search UIs')
  })

  it('renders a banner component without title', () => {
    const { wrapper } = renderBanner({
      banner: createBannerStub('banner'),
    })

    expect(wrapper.get(getDataTestSelector('banner')).text()).toEqual('')
  })

  it('renders a banner which emits UserClickedABanner when the user clicks in the left, middle or right button on the component', async () => {
    const listener = vi.fn()
    const banner = createBannerStub('banner', { url: 'https://empathy.co' })
    const { wrapper } = renderBanner({ banner })
    XPlugin.bus.on('UserClickedABanner').subscribe(listener)

    await wrapper.trigger('click')
    expect(listener).toHaveBeenNthCalledWith(1, banner)

    await wrapper.trigger('click', { button: 1 })
    expect(listener).toHaveBeenNthCalledWith(2, banner)

    await wrapper.trigger('click', { button: 2 })
    expect(listener).toHaveBeenNthCalledWith(3, banner)

    expect(listener).toHaveBeenCalledTimes(3)
  })

  it('renders a banner which does not emits any event on click', async () => {
    const listener = vi.fn()
    const { wrapper } = renderBanner({
      banner: createBannerStub('banner', { title: 'Search UIs' }),
    })
    XPlugin.bus.on('UserClickedABanner').subscribe(listener)

    await wrapper.trigger('click')
    expect(listener).not.toHaveBeenCalled()

    await wrapper.trigger('click', { button: 1 })
    expect(listener).not.toHaveBeenCalled()

    await wrapper.trigger('click', { button: 2 })
    expect(listener).not.toHaveBeenCalled()

    expect(listener).toHaveBeenCalledTimes(0)
  })

  it('allows customizing the click event via the event prop', async () => {
    const listener = vi.fn()
    const banner = createBannerStub('banner', { url: 'https://empathy.co' })
    const { wrapper } = renderBanner({ banner, clickEvent: 'UserClickedAVendorBanner' })
    XPlugin.bus.on('UserClickedAVendorBanner').subscribe(listener)

    await wrapper.trigger('click')
    expect(listener).toHaveBeenNthCalledWith(1, banner)

    await wrapper.trigger('click', { button: 1 })
    expect(listener).toHaveBeenNthCalledWith(2, banner)

    await wrapper.trigger('click', { button: 2 })
    expect(listener).toHaveBeenNthCalledWith(3, banner)

    expect(listener).toHaveBeenCalledTimes(3)
  })

  it('allows adding classes to the title', () => {
    const { wrapper } = renderBanner({
      banner: createBannerStub('banner', { title: 'Search UIs' }),
      titleClass: 'custom-class',
    })
    const title = wrapper.get(getDataTestSelector('banner-title'))

    expect(title.classes('custom-class')).toBe(true)
  })

  it('opens the banner URL in a new tab when target is _blank', () => {
    const { wrapper } = renderBanner({
      banner: createBannerStub('banner', { url: 'https://empathy.co' }),
      target: '_blank',
    })

    expect(wrapper.attributes('target')).toBe('_blank')
    expect(wrapper.attributes('rel')).toBe('noopener')
  })

  it('does not set target nor rel by default', () => {
    const { wrapper } = renderBanner({
      banner: createBannerStub('banner', { url: 'https://empathy.co' }),
    })

    expect(wrapper.attributes('target')).toBeUndefined()
    expect(wrapper.attributes('rel')).toBeUndefined()
  })
})

interface RenderBannerOptions {
  /** The banner data. */
  banner?: BannerModel
  /** The template to be rendered. */
  template?: string
  /** Class to customize the title element. */
  titleClass?: string
  /** Where to open the banner URL. */
  target?: '_self' | '_blank' | '_parent' | '_top'
  /** Event to emit when the banner is clicked. */
  clickEvent?: string
}
