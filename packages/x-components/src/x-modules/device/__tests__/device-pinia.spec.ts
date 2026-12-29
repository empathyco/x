import type { AnyXModule } from '../../x-modules.types'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, nextTick } from 'vue'
import { XComponentsAdapterDummy } from '../../../__tests__/adapter.dummy'
import { XDummyBus } from '../../../__tests__/bus.dummy'
import { installNewXPlugin, resetStoreXModuleState } from '../../../__tests__/utils'
import { useAliasApi } from '../../../composables/use-alias-api'
import { XPlugin } from '../../../plugins/x-plugin'
import { wireCommit } from '../../../wiring/wires.factory'
import { deviceXStoreModule } from '../store/module'
import { deviceXModule } from '../x-module'

type Backend = 'vuex' | 'pinia'

/**
 * Mounts a component that reads the device through the alias API, with the plugin installed.
 *
 * @param backend - The backend of the device store.
 * @param options - Extra options of the plugin.
 * @param extraModules - Modules registered before the device one.
 * @returns The mounted wrapper.
 */
function mountWithDevice(
  backend: Backend,
  options: Record<string, unknown> = {},
  extraModules: AnyXModule[] = [],
) {
  const device: AnyXModule =
    backend === 'pinia' ? deviceXModule : { ...deviceXModule, piniaStore: undefined }
  return mount(
    defineComponent({
      setup() {
        const alias = useAliasApi()
        return { alias }
      },
      template: '<div>{{ alias.device }}</div>',
    }),
    {
      global: {
        plugins: [installNewXPlugin({ initialXModules: [...extraModules, device], ...options })],
      },
    },
  )
}

/**
 * Gets the state of the device module.
 *
 * @returns The state.
 */
function getDeviceState() {
  return XPlugin.store.state.x.device as { name: string | null }
}

describe.each<Backend>(['vuex', 'pinia'])('device module with the %s backend', backend => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
    XPlugin.resetInstance()
    setActivePinia(undefined)
  })

  it('has the initial state', () => {
    mountWithDevice(backend)

    expect(getDeviceState()).toEqual({ name: null })
    expect(Boolean(XPlugin.pinia)).toBe(backend === 'pinia')
  })

  it('sets the name when the device is provided', async () => {
    mountWithDevice(backend)

    void XPlugin.bus.emit('DeviceProvided', 'device-a')
    await nextTick()
    expect(getDeviceState().name).toBe('device-a')

    void XPlugin.bus.emit('DeviceProvided', null)
    await nextTick()
    expect(getDeviceState().name).toBeNull()
  })

  it('accepts a raw commit', () => {
    mountWithDevice(backend)

    XPlugin.store.commit('x/device/setName', 'device-b')

    expect(getDeviceState().name).toBe('device-b')
  })

  it('re-renders the components that read the device from the alias API', async () => {
    const wrapper = mountWithDevice(backend)
    expect(wrapper.text()).toBe('')

    void XPlugin.bus.emit('DeviceProvided', 'device-a')
    await nextTick()
    await nextTick()

    expect(wrapper.text()).toBe('device-a')
  })

  it('applies the private state override', () => {
    mountWithDevice(backend, {
      __PRIVATE__xModules: { device: { storeModule: { state: { name: 'device-a' } } } },
    })

    expect(getDeviceState().name).toBe('device-a')
  })

  it('adds the config to the state', () => {
    mountWithDevice(backend, { xModules: { device: { config: { section: 'section-a' } } } })

    expect(getDeviceState()).toEqual({ name: null, config: { section: 'section-a' } })
  })

  it('allows to reset the state with the test helper', async () => {
    mountWithDevice(backend)

    resetStoreXModuleState(XPlugin.store as any, 'device', deviceXStoreModule.state(), {
      name: 'device-a',
    })
    expect(getDeviceState().name).toBe('device-a')

    void XPlugin.bus.emit('DeviceProvided', 'device-b')
    await nextTick()
    expect(getDeviceState().name).toBe('device-b')
  })
})

describe('device module, only with the pinia backend', () => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
    XPlugin.resetInstance()
    setActivePinia(undefined)
  })

  it('shares the state between Vuex and Pinia', async () => {
    mountWithDevice('pinia')
    expect(XPlugin.store.state.x.device).toBe(XPlugin.pinia!.state.value['x/device'])

    resetStoreXModuleState(XPlugin.store as any, 'device', deviceXStoreModule.state(), {
      name: 'device-a',
    })
    expect(XPlugin.store.state.x.device).toBe(XPlugin.pinia!.state.value['x/device'])

    XPlugin.store.replaceState({ x: { device: { name: 'device-a' } } } as any)
    void XPlugin.bus.emit('DeviceProvided', 'device-b')
    await nextTick()

    expect(XPlugin.store.state.x.device).toBe(XPlugin.pinia!.state.value['x/device'])
    expect(getDeviceState().name).toBe('device-b')
  })

  it('keeps the state when replacing it with one that has no device', async () => {
    mountWithDevice('pinia')
    XPlugin.store.commit('x/device/setName', 'device-a')

    XPlugin.store.replaceState({ x: {} } as any)
    void XPlugin.bus.emit('DeviceProvided', 'device-b')
    await nextTick()

    expect(getDeviceState().name).toBe('device-b')
    expect(XPlugin.store.state.x.device).toBe(XPlugin.pinia!.state.value['x/device'])
  })

  it('notifies the Vuex subscribers of raw commits but not of the changes made by wires', async () => {
    mountWithDevice('pinia')
    const subscriber = vi.fn()
    XPlugin.store.subscribe(subscriber)

    void XPlugin.bus.emit('DeviceProvided', 'device-a')
    await nextTick()
    expect(getDeviceState().name).toBe('device-a')
    expect(subscriber).not.toHaveBeenCalled()

    XPlugin.store.commit('x/device/setName', 'device-b')
    expect(subscriber).toHaveBeenCalledTimes(1)
  })

  it('uses Vuex when the mutations are overridden privately', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    mountWithDevice('pinia', {
      __PRIVATE__xModules: {
        device: { storeModule: { mutations: { setName: vi.fn() } } },
      },
    })

    expect(XPlugin.pinia).toBeUndefined()
    expect(warn).toHaveBeenCalledTimes(1)
  })

  it('receives the changes of wires of other modules created before the device module', async () => {
    const otherModule = {
      name: 'searchBox',
      storeModule: { state: () => ({}), getters: {}, mutations: {}, actions: {} },
      wiring: { UserIsTypingAQuery: { setName: wireCommit('x/device/setName') } },
    } as unknown as AnyXModule
    mountWithDevice('pinia', {}, [otherModule])
    const subscriber = vi.fn()
    XPlugin.store.subscribe(subscriber)

    void XPlugin.bus.emit('UserIsTypingAQuery', 'query-1')
    await nextTick()

    // The wire was created before the route of the device existed, so it went through `commit`.
    expect(subscriber).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'x/device/setName' }),
      expect.anything(),
    )
    expect(getDeviceState().name).toBe('query-1')
    expect(XPlugin.pinia!.state.value['x/device']).toEqual({ name: 'query-1' })
  })

  describe('with an active testing pinia', () => {
    it('keeps the state clean across installations and applies the customization', () => {
      const testingPinia = Object.assign(createPinia(), { _testing: true })
      setActivePinia(testingPinia)
      mountWithDevice('pinia')
      XPlugin.store.commit('x/device/setName', 'device-a')
      // Pinia ignores the Pinia of X and creates the store in the active testing one.
      expect(testingPinia.state.value['x/device']).toEqual({ name: 'device-a' })

      XPlugin.resetInstance()
      expect(testingPinia.state.value['x/device']).toBeUndefined()

      setActivePinia(testingPinia)
      mountWithDevice('pinia', {
        __PRIVATE__xModules: { device: { storeModule: { state: { name: 'device-b' } } } },
        xModules: { device: { config: { section: 'section-a' } } },
      })
      expect(getDeviceState()).toEqual({ name: 'device-b', config: { section: 'section-a' } })

      XPlugin.resetInstance()
      setActivePinia(testingPinia)
      mountWithDevice('pinia')
      expect(getDeviceState()).toEqual({ name: null })
    })

    it('detects an existing store in the testing pinia that owns the stores', () => {
      const testingPinia = Object.assign(createPinia(), { _testing: true })
      setActivePinia(testingPinia)
      mountWithDevice('pinia')
      const xModule = { ...deviceXModule }

      expect(() => {
        const secondPlugin = new XPlugin(new XDummyBus())
        mount(
          { template: '<div/>' },
          {
            global: {
              plugins: [
                [secondPlugin, { adapter: XComponentsAdapterDummy, initialXModules: [xModule] }],
              ],
            },
          },
        )
      }).toThrow('already exists')
    })
  })
})
