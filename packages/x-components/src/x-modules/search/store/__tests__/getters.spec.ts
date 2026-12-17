import type { SafeStore } from '../../../../store/__tests__/utils'
import type { InternalSearchRequest, Segment } from '../../types'
import type { SearchActions, SearchGetters, SearchMutations, SearchState } from '../types'
import { beforeEach, describe, expect, it } from 'vitest'
import { Store } from 'vuex'
import { createRelatedTagStub, createSimpleFilter } from '../../../../__stubs__/index'
import { searchXStoreModule } from '../module'
import { resetSearchStateWith } from './utils'

describe('testing search module getters', () => {
  const store: SafeStore<SearchState, SearchGetters, SearchMutations, SearchActions> = new Store(
    searchXStoreModule as any,
  )

  beforeEach(() => {
    resetSearchStateWith(store)
  })

  describe(`request getter`, () => {
    it('should return a request object if there is a query with module properties', () => {
      resetSearchStateWith(store, {
        query: 'doraemon',
        page: 3,
        params: {
          catalog: 'es',
        },
      })

      expect(store.getters.request).toEqual<InternalSearchRequest>({
        query: 'doraemon',
        filters: {},
        sort: '',
        page: 3,
        extraParams: {
          catalog: 'es',
        },
      })
    })

    it('should replace the price sort with the priceSortField configured in the config', () => {
      resetSearchStateWith(store, {
        query: 'doraemon',
        sort: 'price asc',
        config: {
          priceSortField: 'priceRange',
        },
      })

      expect(store.getters.request).toEqual<InternalSearchRequest>({
        query: 'doraemon',
        filters: {},
        sort: 'priceRange asc',
        page: 1,
        extraParams: {},
      })
    })

    it('should not replace the price sort when the config does not define the priceSortField', () => {
      resetSearchStateWith(store, {
        query: 'doraemon',
        sort: 'price asc',
        config: {
          priceSortField: undefined,
        },
      })

      expect(store.getters.request).toEqual<InternalSearchRequest>({
        query: 'doraemon',
        filters: {},
        sort: 'price asc',
        page: 1,
        extraParams: {},
      })
    })

    it('should return null when there is not query', () => {
      expect(store.getters.request).toBeNull()
    })

    it('should return null when there is an empty query', () => {
      resetSearchStateWith(store, {
        query: ' ',
      })
      expect(store.getters.request).toBeNull()
    })
  })

  describe('query getter', () => {
    it('returns the query when there are no selected related tags', () => {
      resetSearchStateWith(store, {
        query: 'rum',
        relatedTags: [],
      })
      expect(store.getters.query).toEqual('rum')
    })

    it('returns an empty string if there is no query', () => {
      resetSearchStateWith(store, {
        query: ' \n',
        relatedTags: [createRelatedTagStub('summer shirt', 'summer')],
      })
      expect(store.getters.query).toEqual('')
    })

    it('returns the query and the selected related tags concatenated', () => {
      resetSearchStateWith(store, {
        query: 'shirt',
        relatedTags: [
          createRelatedTagStub('summer shirt', 'summer'),
          createRelatedTagStub('summer shirt men', 'men'),
        ],
      })
      expect(store.getters.query).toEqual('summer shirt men')
    })
  })
  describe('selectedSegment getter', () => {
    const segments: Segment[] = [{ id: 'all' }, { id: 'books', params: { section: 'books' } }]

    it('returns null when no segment is selected', () => {
      resetSearchStateWith(store, { segments })
      expect(store.getters.selectedSegment).toBeNull()
    })

    it('returns the selected segment', () => {
      resetSearchStateWith(store, { segments, selectedSegmentId: 'books' })
      expect(store.getters.selectedSegment).toEqual(segments[1])
    })

    it('returns null when the selected id is not in the segments', () => {
      resetSearchStateWith(store, { segments, selectedSegmentId: 'music' })
      expect(store.getters.selectedSegment).toBeNull()
    })
  })

  describe('request getter with segments', () => {
    const segments: Segment[] = [
      { id: 'all' },
      { id: 'books', params: { section: 'books', store: 'es' } },
      { id: 'ebooks', filters: ['format:ebook'] },
      { id: 'paper', filters: ['format:hardcover', 'format:paperback'] },
    ]

    it('sends the params of the selected segment', () => {
      resetSearchStateWith(store, {
        query: 'potter',
        params: { lang: 'es' },
        segments,
        selectedSegmentId: 'books',
      })

      expect(store.getters.request?.extraParams).toEqual({
        lang: 'es',
        section: 'books',
        store: 'es',
      })
    })

    it('removes the params of the not selected segments', () => {
      resetSearchStateWith(store, {
        query: 'potter',
        // Params of the previous segment, still in the extra params module.
        params: { lang: 'es', section: 'books', store: 'es' },
        segments,
        selectedSegmentId: 'all',
      })

      expect(store.getters.request?.extraParams).toEqual({ lang: 'es' })
    })

    it('does not change the params when there are no segments with params', () => {
      resetSearchStateWith(store, {
        query: 'potter',
        params: { section: 'books' },
      })

      expect(store.getters.request?.extraParams).toEqual({ section: 'books' })
    })

    it('sends the filters of the selected segment as raw filters', () => {
      resetSearchStateWith(store, {
        query: 'potter',
        segments,
        selectedSegmentId: 'paper',
      })

      expect(store.getters.request?.filters).toEqual({
        __unknown__: [
          { id: 'format:hardcover', modelName: 'RawFilter', selected: true },
          { id: 'format:paperback', modelName: 'RawFilter', selected: true },
        ],
      })
    })

    it('keeps the selected filters and does not repeat the ones of the segment', () => {
      const selectedFilter = createSimpleFilter('format', 'ebook', true)
      const otherFilter = createSimpleFilter('lang', 'spanish', true)
      resetSearchStateWith(store, {
        query: 'potter',
        segments: [{ id: 'ebooks', filters: [selectedFilter.id as string, 'price:0-10'] }],
        selectedSegmentId: 'ebooks',
        selectedFilters: { format: [selectedFilter], lang: [otherFilter] },
      })

      expect(store.getters.request?.filters).toEqual({
        format: [selectedFilter],
        lang: [otherFilter],
        __unknown__: [{ id: 'price:0-10', modelName: 'RawFilter', selected: true }],
      })
    })

    it('does not apply a segment that is not in the segments', () => {
      resetSearchStateWith(store, {
        query: 'potter',
        params: { lang: 'es' },
        segments,
        selectedSegmentId: 'music',
      })

      expect(store.getters.request).toEqual<InternalSearchRequest>({
        query: 'potter',
        filters: {},
        sort: '',
        page: 1,
        extraParams: { lang: 'es' },
      })
    })
  })
})
