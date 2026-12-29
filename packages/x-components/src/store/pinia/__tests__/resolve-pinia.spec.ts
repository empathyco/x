import { createPinia, getActivePinia, setActivePinia } from 'pinia'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createFixturePiniaStore } from './pinia-test.utils'

// Pinia logs an error when `getActivePinia` is called without `window` outside of an injection
// context. The test spies it, as the real `IS_CLIENT` check of Pinia cannot be changed in jsdom.
vi.mock('pinia', async importOriginal => {
  const original = await importOriginal<typeof import('pinia')>()
  return { ...original, getActivePinia: vi.fn(original.getActivePinia) }
})

describe('resolving the pinia that owns the stores', () => {
  afterEach(() => {
    setActivePinia(undefined)
    vi.unstubAllGlobals()
    vi.mocked(getActivePinia).mockClear()
  })

  it('does not read the active pinia when there is no window', () => {
    vi.stubGlobal('window', undefined)
    const pinia = createPinia()

    const owner = createFixturePiniaStore().backend.resolvePinia(pinia)

    expect(owner).toBe(pinia)
    expect(getActivePinia).not.toHaveBeenCalled()
  })

  it('returns the active testing pinia when there is a window', () => {
    const testingPinia = Object.assign(createPinia(), { _testing: true })
    setActivePinia(testingPinia)

    const owner = createFixturePiniaStore().backend.resolvePinia(createPinia())

    expect(owner).toBe(testingPinia)
  })

  it('returns the given pinia when the active one is not a testing one', () => {
    setActivePinia(createPinia())
    const pinia = createPinia()

    expect(createFixturePiniaStore().backend.resolvePinia(pinia)).toBe(pinia)
  })
})
