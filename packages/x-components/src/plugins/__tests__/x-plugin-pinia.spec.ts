import { mount } from '@vue/test-utils'
import { createPinia, defineStore, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { installNewXPlugin } from '../../__tests__/utils'
import { createFixtureXModule } from '../../store/pinia/__tests__/pinia-test.utils'
import { XPlugin } from '../x-plugin'

/**
 * Mounts an empty component installing the XPlugin and, optionally, other plugins before it.
 *
 * @param plugins - Plugins to install before the XPlugin.
 * @param xPluginOptions - Options to install the XPlugin with.
 * @param withPiniaModule - Whether a module with a Pinia store is registered.
 * @returns The mounted wrapper.
 */
function mountWithXPlugin(
  plugins: any[] = [],
  xPluginOptions: Record<string, unknown> = {},
  withPiniaModule = false,
) {
  return mount(
    { template: '<div/>' },
    {
      global: {
        plugins: [
          ...plugins,
          installNewXPlugin({
            ...(withPiniaModule ? { initialXModules: [createFixtureXModule(true)] } : {}),
            ...xPluginOptions,
          }),
        ],
      },
    },
  )
}

describe('xPlugin pinia instance', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    XPlugin.resetInstance()
    // Installing a Pinia sets it as the active one, and a testing one would hijack the next tests.
    setActivePinia(undefined)
  })

  it('does not create any instance when no module uses pinia', () => {
    const wrapper = mountWithXPlugin()

    expect(XPlugin.pinia).toBeUndefined()
    expect(wrapper.vm.$.appContext.config.globalProperties.$pinia).toBeUndefined()
  })

  it('creates a private instance for the first pinia module, without installing it in the app', () => {
    const wrapper = mountWithXPlugin([], {}, true)

    expect(XPlugin.pinia).toBeDefined()
    expect(wrapper.vm.$.appContext.config.globalProperties.$pinia).toBeUndefined()
  })

  it('reuses the instance installed in the app by the host without installing it again', () => {
    const hostPinia = createPinia()
    let installCalls = 0
    const originalInstall = hostPinia.install.bind(hostPinia)
    hostPinia.install = app => {
      installCalls++
      originalInstall(app)
    }

    const wrapper = mountWithXPlugin([hostPinia], {}, true)

    expect(XPlugin.pinia).toBe(hostPinia)
    expect(installCalls).toBe(1)
    expect(wrapper.vm.$.appContext.config.globalProperties.$pinia).toBe(hostPinia)
  })

  it('uses the instance passed in the options without installing it in the app', () => {
    const pinia = createPinia()
    const wrapper = mountWithXPlugin([], { pinia })

    expect(XPlugin.pinia).toBe(pinia)
    expect(wrapper.vm.$.appContext.config.globalProperties.$pinia).toBeUndefined()
  })

  it('gives priority to the instance passed in the options over the installed one', () => {
    const hostPinia = createPinia()
    const optionPinia = createPinia()
    mountWithXPlugin([hostPinia], { pinia: optionPinia })

    expect(XPlugin.pinia).toBe(optionPinia)
  })

  it('uses the instance the host installs after the plugin for the modules registered later', () => {
    const hostPinia = createPinia()
    mount({ template: '<div/>' }, { global: { plugins: [installNewXPlugin({}), hostPinia] } })
    expect(XPlugin.pinia).toBeUndefined()

    XPlugin.registerXModule(createFixtureXModule(true))

    expect(XPlugin.pinia).toBe(hostPinia)
    expect(hostPinia.state.value['x/searchBox']).toBeDefined()
  })

  it('does not use the instance the host installs later when the module falls back to Vuex', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const hostPinia = createPinia()
    mount(
      { template: '<div/>' },
      {
        global: {
          plugins: [
            installNewXPlugin({
              __PRIVATE__xModules: {
                searchBox: { storeModule: { getters: { upperQuery: () => 'overridden' } } as any },
              },
            }),
            hostPinia,
          ],
        },
      },
    )
    expect(XPlugin.pinia).toBeUndefined()

    XPlugin.registerXModule(createFixtureXModule(true))

    expect(warn).toHaveBeenCalledTimes(1)
    expect(hostPinia.state.value['x/searchBox']).toBeUndefined()
  })

  describe('when the host installs its instance after the private one was created', () => {
    let warn: ReturnType<typeof vi.spyOn>

    beforeEach(() => {
      warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    })

    afterEach(() => {
      vi.unstubAllEnvs()
      vi.restoreAllMocks()
    })

    /**
     * Installs the plugin with a module that has a Pinia store and then the Pinia of the host.
     *
     * @param hostPinia - The Pinia of the host.
     * @returns The mounted wrapper.
     */
    function mountInstallingPiniaAfterX(hostPinia = createPinia()) {
      return mount(
        { template: '<div/>' },
        {
          global: {
            plugins: [
              installNewXPlugin({ initialXModules: [createFixtureXModule(true)] }),
              hostPinia,
            ],
          },
        },
      )
    }

    it('warns about the integration error, and the X stores keep working in the private one', () => {
      const hostPinia = createPinia()

      const wrapper = mountInstallingPiniaAfterX(hostPinia)
      XPlugin.store.commit('x/searchBox/setQuery', 'query-1')

      expect(warn).toHaveBeenCalledTimes(1)
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('Install Pinia before X'))
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('outside of a component'))
      expect(XPlugin.pinia).not.toBe(hostPinia)
      expect(XPlugin.store.state.x.searchBox.query).toBe('query-1')
      expect(hostPinia.state.value['x/searchBox']).toBeUndefined()
      expect(wrapper.vm.$.appContext.config.globalProperties.$pinia).toBe(hostPinia)
      // As Pinia leaves it when it is installed normally.
      expect(Object.keys(wrapper.vm.$.appContext.config.globalProperties)).toContain('$pinia')
    })

    it('does not warn in production', () => {
      vi.stubEnv('NODE_ENV', 'production')

      mountInstallingPiniaAfterX()

      expect(warn).not.toHaveBeenCalled()
    })

    it('does not define $pinia in production when the host has none', () => {
      vi.stubEnv('NODE_ENV', 'production')

      const wrapper = mountWithXPlugin([], {}, true)

      expect('$pinia' in wrapper.vm.$.appContext.config.globalProperties).toBe(false)
    })

    it('does not warn when the host installs its instance before X', () => {
      mountWithXPlugin([createPinia()], {}, true)

      expect(warn).not.toHaveBeenCalled()
    })

    it('does not warn when the host never installs an instance', () => {
      mountWithXPlugin([], {}, true)

      expect(warn).not.toHaveBeenCalled()
    })

    it('does not make the watcher of $pinia enumerable', () => {
      const wrapper = mountWithXPlugin([], {}, true)

      expect(Object.keys(wrapper.vm.$.appContext.config.globalProperties)).not.toContain('$pinia')
    })

    it('stops watching the host instance when the plugin is reset', () => {
      const wrapper = mountWithXPlugin([], {}, true)
      const { globalProperties } = wrapper.vm.$.appContext.config

      XPlugin.resetInstance()

      expect(Object.getOwnPropertyDescriptor(globalProperties, '$pinia')).toBeUndefined()
    })
  })

  describe('with the testing instance of the host', () => {
    /**
     * Creates a testing Pinia like the one of `createTestingPinia`: it has the `_testing` flag and,
     * if `stubActions` is true, a plugin that replaces the actions of every store with spies.
     *
     * @param stubActions - Whether the actions of the stores are replaced with spies.
     * @returns The testing Pinia.
     */
    function createTestingLikePinia(stubActions: boolean) {
      const pinia = Object.assign(createPinia(), { _testing: true })
      if (stubActions) {
        pinia.use(({ store, options }) => {
          Object.keys(options.actions ?? {}).forEach(action => {
            ;(store as any)[action] = vi.fn()
          })
        })
      }
      return pinia
    }

    it('creates the X stores in it and lets them work when the actions are not stubbed', () => {
      const testingPinia = createTestingLikePinia(false)

      mountWithXPlugin([testingPinia], {}, true)
      XPlugin.store.commit('x/searchBox/setQuery', 'query-1')

      expect(XPlugin.pinia).toBe(testingPinia)
      expect(testingPinia.state.value['x/searchBox']).toEqual(
        expect.objectContaining({ query: 'query-1' }),
      )
    })

    it('stubs the actions of the X stores like the ones of any other store', () => {
      const testingPinia = createTestingLikePinia(true)

      mountWithXPlugin([testingPinia], {}, true)
      XPlugin.store.commit('x/searchBox/setQuery', 'query-1')

      expect(XPlugin.pinia).toBe(testingPinia)
      expect(testingPinia.state.value['x/searchBox']).toEqual(
        expect.objectContaining({ query: '' }),
      )
    })
  })

  it('throws when the Pinia found later already has the store id', () => {
    const hostPinia = createPinia()
    defineStore('x/searchBox', { state: () => ({ query: 'query-9' }) })(hostPinia)
    mount({ template: '<div/>' }, { global: { plugins: [installNewXPlugin({}), hostPinia] } })

    expect(() => {
      XPlugin.registerXModule(createFixtureXModule(true))
    }).toThrow('already exists')
  })

  it('throws when accessing the instance before installing the plugin', () => {
    XPlugin.resetInstance()

    expect(() => XPlugin.pinia).toThrow("XPlugin must be installed before accessing it's API.")
  })

  it('disposes the private instance when resetting the plugin', () => {
    mountWithXPlugin([], {}, true)
    const pinia = XPlugin.pinia!
    defineStore('host-store-a', { state: () => ({ value: 'value-1' }) })(pinia)
    expect(pinia.state.value['x/searchBox']).toBeDefined()

    XPlugin.resetInstance()

    expect(pinia.state.value).toEqual({})
  })

  it('only removes its own stores from the instance of the host when resetting the plugin', () => {
    const hostPinia = createPinia()
    mountWithXPlugin([hostPinia], {}, true)
    defineStore('host-store-a', { state: () => ({ value: 'value-1' }) })(hostPinia).value =
      'value-2'
    expect(hostPinia.state.value['x/searchBox']).toBeDefined()

    XPlugin.resetInstance()

    expect(hostPinia.state.value['host-store-a']).toEqual({ value: 'value-2' })
    expect(hostPinia.state.value['x/searchBox']).toBeUndefined()
  })
})
