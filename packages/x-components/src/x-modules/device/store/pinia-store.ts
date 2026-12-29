import type { DeviceState } from './types'
import { defineXStore } from '../../../store/pinia/define-x-store'
import { deviceXStoreModule } from './module'

/**
 * Pinia store of the device module. It exposes the same state and mutations as the Vuex
 * {@link deviceXStoreModule}, which stays as the fallback.
 *
 * @internal
 */
export const devicePiniaStore = defineXStore('device', {
  state: deviceXStoreModule.state as () => DeviceState,
  actions: {
    setName(name: DeviceState['name']): void {
      this.name = name
    },
  },
  bridge: { mutations: ['setName'] },
})
