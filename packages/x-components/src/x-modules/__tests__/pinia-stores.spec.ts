/// <reference types="vite/client" />
import type { AnyXModule } from '../x-modules.types'
import { describe, expect, it } from 'vitest'
import { expectPiniaStoreMatchesStoreModule } from '../../store/pinia/__tests__/pinia-test.utils'

const xModuleFiles = import.meta.glob<Record<string, unknown>>('../*/x-module.ts', {
  eager: true,
})
const piniaXModules = Object.values(xModuleFiles)
  .flatMap(moduleExports => Object.values(moduleExports))
  .filter(
    (exported): exported is AnyXModule =>
      typeof exported === 'object' &&
      exported !== null &&
      'piniaStore' in exported &&
      !!exported.piniaStore,
  )

describe('pinia stores of the x-modules', () => {
  it('finds at least one module with a Pinia store', () => {
    expect(piniaXModules.length).toBeGreaterThan(0)
  })

  it.each(piniaXModules.map(xModule => [xModule.name, xModule] as const))(
    'the Pinia store of %s matches its Vuex store module',
    (_name, xModule) => {
      expectPiniaStoreMatchesStoreModule(xModule)
    },
  )
})
