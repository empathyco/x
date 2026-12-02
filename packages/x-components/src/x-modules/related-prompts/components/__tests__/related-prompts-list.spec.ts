import type { RelatedPrompt, RelatedPromptsRequest } from '@empathyco/x-types'
import type { DeepPartial } from '@empathyco/x-utils'
import type { RequestStatus, RootXStoreState } from '../../../../store'
import type { ListItem } from '../../../../utils/types'
import type { RelatedPromptsState } from '../../store/types'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { nextTick, provide, ref } from 'vue'
import { Store } from 'vuex'
import { getRelatedPromptsStub } from '../../../../__stubs__/related-prompts-stubs.factory'
import {
  getMockedAdapter,
  installNewXPlugin,
  resetStoreXModuleState,
} from '../../../../__tests__/utils'
import { LIST_ITEMS_KEY, QUERY_KEY } from '../../../../components'
import { relatedPromptsXStoreModule } from '../../store/module'
import { relatedPromptsXModule } from '../../x-module'
import RelatedPromptsList from '../related-prompts-list.vue'

/**
 * Creates a list of {@link ListItem} of the given length.
 *
 * @param length - The length of the list to create.
 * @returns A list of simple {@link ListItem}s.
 */
function createExtraItems(length: number): ListItem[] {
  return Array.from({ length }, (_, index) => ({ id: `extra-${index}`, modelName: 'ExtraItem' }))
}

async function render({
  relatedPrompts = [] as RelatedPrompt[],
  query = 'jacket',
  searchQuery = 'jacket',
  status = 'success' as RequestStatus,
  lastRequest = null as RelatedPromptsRequest | null,
  requestOnlyWhenVisible = true,
  extraItems = createExtraItems(4),
} = {}) {
  const store = new Store<DeepPartial<RootXStoreState>>({})

  const wrapper = mount(
    {
      template: `
        <RelatedPromptsList :offset="2" :frequency="2" #default="{ items }">
          <div
            v-for="item in items"
            :key="item.id"
            :class="item.modelName"
            :data-prompts="item.relatedPrompts?.length"
          />
        </RelatedPromptsList>`,
      components: { RelatedPromptsList },
      setup() {
        provide(LIST_ITEMS_KEY as string, ref(extraItems))
        provide(QUERY_KEY as string, ref(searchQuery))
      },
    },
    {
      global: {
        plugins: [
          installNewXPlugin({
            store,
            // When `requestOnlyWhenVisible` is disabled the request is made, returning these prompts.
            adapter: getMockedAdapter({ relatedPrompts: { relatedPrompts } }),
            initialXModules: [relatedPromptsXModule],
          }),
        ],
      },
    },
  )

  resetStoreXModuleState(store, 'relatedPrompts', relatedPromptsXStoreModule.state(), {
    relatedPrompts,
    query,
    status,
    lastRequest,
    config: { requestOnlyWhenVisible },
  } as DeepPartial<RelatedPromptsState>)
  await nextTick()

  return {
    getRenderedItems: () =>
      wrapper.findAll('div').map(item => ({
        modelName: item.classes()[0],
        prompts: item.attributes('data-prompts'),
      })),
  }
}

describe('testing RelatedPromptsList component', () => {
  const request = { query: 'jacket', extraParams: {} }
  const getGroups = (items: { modelName: string; prompts?: string }[]) =>
    items.filter(({ modelName }) => modelName === 'RelatedPromptsGroup')

  describe('when `requestOnlyWhenVisible` is disabled', () => {
    it('inserts the fetched related prompts when they are up to date', async () => {
      const { getRenderedItems } = await render({
        requestOnlyWhenVisible: false,
        relatedPrompts: getRelatedPromptsStub(2),
        lastRequest: request,
      })

      await vi.waitFor(() =>
        expect(getRenderedItems()[2]).toEqual({ modelName: 'RelatedPromptsGroup', prompts: '2' }),
      )
      expect(getRenderedItems()).toHaveLength(5)
    })

    it('inserts an empty group when the related prompts are outdated', async () => {
      const { getRenderedItems } = await render({
        requestOnlyWhenVisible: false,
        relatedPrompts: getRelatedPromptsStub(2),
        query: 'shirt',
      })
      expect(getGroups(getRenderedItems())).toEqual([
        { modelName: 'RelatedPromptsGroup', prompts: '0' },
      ])
    })
  })

  describe('when `requestOnlyWhenVisible` is enabled', () => {
    it('inserts an empty group while there are no related prompts', async () => {
      const { getRenderedItems } = await render({ status: 'initial' })

      expect(getRenderedItems()[2]).toEqual({ modelName: 'RelatedPromptsGroup', prompts: '0' })
      expect(getRenderedItems()).toHaveLength(5)
    })

    it('inserts an empty group when the request returned no related prompts', async () => {
      const { getRenderedItems } = await render({ lastRequest: request })

      expect(getRenderedItems()[2]).toEqual({ modelName: 'RelatedPromptsGroup', prompts: '0' })
    })

    it('inserts the fetched related prompts once the current request succeeded', async () => {
      const { getRenderedItems } = await render({
        relatedPrompts: getRelatedPromptsStub(2),
        lastRequest: request,
      })

      expect(getRenderedItems()[2]).toEqual({ modelName: 'RelatedPromptsGroup', prompts: '2' })
    })

    it('inserts an empty group when the related prompts are outdated', async () => {
      const { getRenderedItems } = await render({
        relatedPrompts: getRelatedPromptsStub(2),
        query: 'shirt',
        lastRequest: { query: 'shirt', extraParams: {} },
      })
      expect(getRenderedItems()[2]).toEqual({ modelName: 'RelatedPromptsGroup', prompts: '0' })
      expect(getRenderedItems()).toHaveLength(5)
    })
  })
})
