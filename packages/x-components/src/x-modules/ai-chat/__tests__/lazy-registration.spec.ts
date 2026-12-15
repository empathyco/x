import type { SearchRequest, XComponentsAdapter } from '@empathyco/x-types'
import type { XEvent, XEventPayload } from '../../../wiring/events.types'
import type { AiChatState } from '../store/types'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { getSearchResponseStub } from '../../../__stubs__'
import { XComponentsAdapterDummy } from '../../../__tests__/adapter.dummy'
import { installNewXPlugin } from '../../../__tests__/utils'
import { XPlugin } from '../../../plugins'
import { searchXModule } from '../../search/x-module'
import { aiChatXModule } from '../x-module'

const TOTAL_RESULTS: Record<string, number> = { 'query-1': 10, 'query-2': 5 }

/** Lets the bus, the store and the mocked adapter process everything that is pending. */
async function settle(rounds = 8): Promise<void> {
  for (let i = 0; i < rounds; i++) {
    await new Promise(resolve => setTimeout(resolve))
    await nextTick()
    await flushPromises()
  }
}

/** Installs the plugin with only the search module, as when `ai-chat` lives in a lazy chunk. */
function installSearchOnly(): void {
  // The module files register themselves when imported. Dropping the pending ones leaves the
  // aiChat module out of the installation.
  Reflect.set(XPlugin, 'pendingXModules', {})
  const adapter: XComponentsAdapter = {
    ...XComponentsAdapterDummy,
    search: vi.fn(async ({ query }: SearchRequest) => ({
      ...getSearchResponseStub(),
      totalResults: TOTAL_RESULTS[query] ?? 1,
    })) as XComponentsAdapter['search'],
  }
  mount(
    { template: '<div/>' },
    { global: { plugins: [installNewXPlugin({ adapter, initialXModules: [searchXModule] })] } },
  )
}

async function emit<Event extends XEvent>(
  event: Event,
  payload: XEventPayload<Event>,
): Promise<void> {
  void XPlugin.bus.emit(event, payload)
  await settle()
}

/** Registers the AI chat module, which replays the last value of the events it listens to. */
async function registerAiChat(): Promise<AiChatState> {
  XPlugin.registerXModule(aiChatXModule)
  await settle()
  return XPlugin.store.state.x.aiChat as unknown as AiChatState
}

describe('aiChat registered after the search events', () => {
  beforeEach(() => {
    window.performance.getEntriesByType = vi.fn().mockReturnValue([])
  })

  afterEach(() => {
    XPlugin.resetInstance()
  })

  it('takes the query of the last search when the query was cleared before it', async () => {
    installSearchOnly()
    await emit('UserAcceptedAQuery', 'query-1')
    await emit('UserClearedQuery', '')
    await emit('UserAcceptedAQuery', 'query-2')
    const state = await registerAiChat()
    expect(state.query).toBe('query-2')
    expect(state.searchTotalResults).toBe(5)
  })

  it('has no query when the last search was cleared', async () => {
    installSearchOnly()
    await emit('UserAcceptedAQuery', 'query-1')
    await emit('UserClearedQuery', '')
    const state = await registerAiChat()
    expect(state.query).toBe('')
    expect(state.searchTotalResults).toBe(0)
  })

  it('has no query when the user browsed to a category after the last search', async () => {
    installSearchOnly()
    await emit('UserAcceptedAQuery', 'query-1')
    await emit('UserBrowsedToCategory', { browseField: 'field-a', browseValue: 'category-a' })
    const state = await registerAiChat()
    expect(state.query).toBe('')
    expect(state.searchTotalResults).toBe(0)
  })

  it('takes the query of the last search when it was never cleared', async () => {
    installSearchOnly()
    await emit('UserAcceptedAQuery', 'query-1')
    const state = await registerAiChat()
    expect(state.query).toBe('query-1')
    expect(state.searchTotalResults).toBe(10)
  })
})
