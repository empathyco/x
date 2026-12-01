import type {
  AiChatFollowupsRequest,
  AiChatRequest,
  Filter,
  NextQueriesRequest,
  RelatedTagsRequest,
} from '@empathyco/x-types'
import type { DeepPartial } from '@empathyco/x-utils'
import type { PlatformAdapter, PlatformExperienceControlsResponse } from '../types'
import type { PlatformNextQueriesResponse } from '../types/responses/next-queries-response.model'
import type { PlatformPopularSearchesResponse } from '../types/responses/popular-searches-response.model'
import type { PlatformQuerySuggestionsResponse } from '../types/responses/query-suggestions-response.model'
import type { PlatformRelatedTagsResponse } from '../types/responses/related-tags-response.model'
import type { PlatformSearchResponse } from '../types/responses/search-response.model'
import type { PlatformSemanticQueriesResponse } from '../types/responses/semantic-queries-response.model'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { platformAdapter } from '../platform.adapter'
import {
  aiSuggestionsSearchResponse,
  platformAiSuggestionsSearchResponse,
} from './__fixtures__/ai/suggestions-search.response'
import { platformFacetsResponse } from './__fixtures__/facets.response'
import { platformIdentifierResultsResponse } from './__fixtures__/identifier-results.response'
import { platformRecommendationsResponse } from './__fixtures__/recommendations.response'
import { result } from './__fixtures__/result'
import { getFetchMock } from './__mocks__/fetch.mock'

describe('platformAdapter tests', () => {
  beforeEach(vi.clearAllMocks)

  it('should call the search endpoint', async () => {
    const rawPlatformSearchResponse: DeepPartial<PlatformSearchResponse> = {
      banner: {
        content: [{ id: '5af08ea2d5d534000bcc27fb', title: 'test' }],
      },
      catalog: {
        facets: [
          {
            facet: 'price',
            label: 'price',
            type: 'range',
            values: [
              {
                id: '10.0-20.0',
                value: '10.0-20.0',
                count: 97,
                filter: 'price:10.0-20.0',
              },
              {
                id: '20.0-30.0',
                value: '20.0-30.0',
                count: 80,
                filter: 'price:20.0-30.0',
              },
            ],
          },
        ],
        numFound: 0,
        tagging: {
          query: 'https://api.test.empathy.co/search/v1/query/empathy/search?query=chips',
        },
      },
    }

    const fetchMock = vi.fn(getFetchMock(rawPlatformSearchResponse))
    window.fetch = fetchMock as any

    const response = await platformAdapter.search({
      query: 'chips',
      rows: 0,
      start: 0,
      origin: 'popular_search:predictive_layer',
      sort: 'price asc',
      filters: {
        categoryPaths: [
          {
            facetId: 'categoryPaths',
            id: 'categoryIds:ffc61e1e9__be257cb26',
            label: 'Fragrance',
            modelName: 'HierarchicalFilter',
            parentId: 'categoryIds:ffc61e1e9',
            selected: true,
            totalResults: 1,
          } as Filter,
          {
            children: ['categoryIds:ffc61e1e9__be257cb26'],
            facetId: 'categoryPaths',
            id: 'categoryIds:ffc61e1e9',
            label: 'Personal Care',
            modelName: 'HierarchicalFilter',
            parentId: null,
            selected: true,
            totalResults: 1,
          } as Filter,
        ],
        gender: [
          {
            facetId: 'gender',
            id: 'gender:men',
            label: 'men',
            modelName: 'SimpleFilter',
            selected: true,
            totalResults: 1,
          } as Filter,
        ],
        price: [
          {
            facetId: 'price',
            id: 'price:10.0-20.0',
            label: '10.0-20.0',
            modelName: 'NumberRangeFilter',
            range: {
              max: 20,
              min: 10,
            },
            selected: true,
            totalResults: 1,
          } as Filter,
        ],
      },
      extraParams: {
        instance: 'empathy',
        env: 'test',
        lang: 'es',
        device: 'mobile',
        scope: 'mobile',
      },
    })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledWith(
      'https://search.internal.test.empathy.co/query/empathy/search?internal=true&query=chips&origin=popular_search%3Apredictive_layer&start=0&rows=0&sort=price+asc&filter=categoryIds%3Affc61e1e9__be257cb26&filter=gender%3Amen&filter=price%3A10.0-20.0&instance=empathy&env=test&lang=es&device=mobile&scope=mobile',
      {
        signal: expect.anything(),
      },
    )
    expect(response.totalResults).toBe(0)
    expect(response.facets).toStrictEqual([
      {
        id: 'price',
        label: 'price',
        modelName: 'NumberRangeFacet',
        filters: [
          {
            facetId: 'price',
            id: 'price:10.0-20.0',
            label: '10.0-20.0',
            modelName: 'NumberRangeFilter',
            range: {
              max: 20,
              min: 10,
            },
            selected: false,
            totalResults: 97,
          },
          {
            facetId: 'price',
            id: 'price:20.0-30.0',
            label: '20.0-30.0',
            modelName: 'NumberRangeFilter',
            range: {
              max: 30,
              min: 20,
            },
            selected: false,
            totalResults: 80,
          },
        ],
      },
    ])
  })

  it('should call the popular searches endpoint', async () => {
    const rawPlatformPopularSearchesResponse: PlatformPopularSearchesResponse = {
      topTrends: {
        content: [
          {
            keywords: 'shoes',
          },
        ],
      },
    }
    const fetchMock = vi.fn(getFetchMock(rawPlatformPopularSearchesResponse))
    window.fetch = fetchMock as any

    const response = await platformAdapter.popularSearches({
      start: 0,
      rows: 24,
      extraParams: {
        instance: 'empathy',
        env: 'test',
        lang: 'en',
        device: 'tablet',
        scope: 'tablet',
      },
    })

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledWith(
      'https://search.internal.test.empathy.co/query/empathy/empathize?internal=true&start=0&rows=24&instance=empathy&env=test&lang=en&device=tablet&scope=tablet',
      {
        signal: expect.anything(),
      },
    )

    expect(response).toStrictEqual({
      suggestions: [
        {
          query: 'shoes',
          isCurated: false,
          facets: [],
          modelName: 'PopularSearch',
          key: 'shoes',
        },
      ],
    })
  })

  it('should call the query suggestions endpoint', async () => {
    const rawPlatformQuerySuggestionsResponse: PlatformQuerySuggestionsResponse = {
      topTrends: {
        content: [
          {
            keywords: 'shoes',
          },
        ],
      },
    }

    const fetchMock = vi.fn(getFetchMock(rawPlatformQuerySuggestionsResponse))
    window.fetch = fetchMock as any

    const response = await platformAdapter.querySuggestions({
      query: 'boots',
      start: 0,
      rows: 24,
      extraParams: {
        instance: 'empathy',
        env: 'test',
        lang: 'en',
        device: 'tablet',
        scope: 'tablet',
      },
    })

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledWith(
      'https://search.internal.test.empathy.co/query/empathy/empathize?internal=true&query=boots&start=0&rows=24&instance=empathy&env=test&lang=en&device=tablet&scope=tablet',
      {
        signal: expect.anything(),
      },
    )

    expect(response).toStrictEqual({
      suggestions: [
        {
          query: 'shoes',
          isCurated: false,
          facets: [],
          modelName: 'QuerySuggestion',
          key: 'shoes',
        },
      ],
    })
  })

  it('should call the query suggestions endpoint and prioritize for title_raw over keywords', async () => {
    const rawPlatformQuerySuggestionsResponse: PlatformQuerySuggestionsResponse = {
      topTrends: {
        content: [
          {
            title_raw: 'shoes',
            keywords: 'no_query',
          },
        ],
      },
    }

    const fetchMock = vi.fn(getFetchMock(rawPlatformQuerySuggestionsResponse))
    window.fetch = fetchMock as any

    const response = await platformAdapter.querySuggestions({
      query: 'boots',
      start: 0,
      rows: 24,
      extraParams: {
        instance: 'empathy',
        env: 'test',
        lang: 'en',
        device: 'tablet',
        scope: 'tablet',
      },
    })

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledWith(
      'https://search.internal.test.empathy.co/query/empathy/empathize?internal=true&query=boots&start=0&rows=24&instance=empathy&env=test&lang=en&device=tablet&scope=tablet',
      {
        signal: expect.anything(),
      },
    )

    expect(response).toStrictEqual({
      suggestions: [
        {
          query: 'shoes',
          isCurated: false,
          facets: [],
          modelName: 'QuerySuggestion',
          key: 'shoes',
        },
      ],
    })
  })

  it('should call the next queries endpoint', async () => {
    const platformNextQueriesResponse: PlatformNextQueriesResponse = {
      data: {
        nextqueries: [
          {
            query: 'makeup remover',
            source: 'ORGANIC',
            position: 1000,
          },
        ],
      },
    }
    const nextQueriesRequest: NextQueriesRequest = {
      query: 'makeup',
      rows: 24,
      start: 0,
      extraParams: {
        scope: 'mobile',
        instance: 'empathy',
        device: 'mobile',
        env: 'staging',
        lang: 'en',
      },
    }

    const fetchMock = vi.fn(getFetchMock(platformNextQueriesResponse))
    window.fetch = fetchMock as any

    const response = await platformAdapter.nextQueries(nextQueriesRequest)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.staging.empathy.co/nextqueries/empathy?internal=true&query=makeup&scope=mobile&instance=empathy&device=mobile&env=staging&lang=en',
      {
        signal: expect.anything(),
      },
    )
    expect(response).toStrictEqual({
      nextQueries: [
        {
          query: 'makeup remover',
          results: [],
          facets: [],
          modelName: 'NextQuery',
          totalResults: 0,
          isCurated: false,
        },
      ],
    })
  })

  it('should call the related tags endpoint', async () => {
    const platformRelatedTagsResponse: PlatformRelatedTagsResponse = {
      data: {
        relatedtags: [
          {
            query: 'levis jeans',
            source: 'ORGANIC',
            tag: 'levis',
            position: 1000,
          },
        ],
      },
      status: 200,
    }

    const fetchMock = vi.fn(getFetchMock(platformRelatedTagsResponse))
    window.fetch = fetchMock as any

    const relatedTagsRequest: RelatedTagsRequest = {
      query: 'jeans',
      extraParams: {
        device: 'mobile',
        env: 'staging',
        lang: 'en',
        scope: 'mobile',
        instance: 'empathy',
      },
    }

    const response = await platformAdapter.relatedTags(relatedTagsRequest)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.staging.empathy.co/relatedtags/empathy?internal=true&query=jeans&device=mobile&env=staging&lang=en&scope=mobile&instance=empathy',
      {
        signal: expect.anything(),
      },
    )
    expect(response).toStrictEqual({
      relatedTags: [
        {
          query: 'levis jeans',
          modelName: 'RelatedTag',
          isCurated: false,
          tag: 'levis',
        },
      ],
    })
  })

  it('should call the identifier results endpoint', async () => {
    const fetchMock = vi.fn(getFetchMock(platformIdentifierResultsResponse))
    window.fetch = fetchMock as any

    const response = await platformAdapter.identifierResults({
      query: 'jeans',
      start: 0,
      rows: 24,
      origin: 'search_box:none',
      extraParams: {
        instance: 'empathy',
        env: 'staging',
        lang: 'en',
        device: 'mobile',
        scope: 'mobile',
      },
    })

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.staging.empathy.co/search/v1/query/empathy/skusearch?internal=true&query=jeans&origin=search_box%3Anone&start=0&rows=24&instance=empathy&env=staging&lang=en&device=mobile&scope=mobile',
      {
        signal: expect.anything(),
      },
    )

    expect(response).toStrictEqual({
      results: [
        {
          id: '12345-U',
          identifier: {
            value: '12345-U',
          },
          images: ['https://assets.empathy.co/images-demo/12345.jpg'],
          isWishlisted: false,
          modelName: 'Result',
          name: 'Xoxo Women Maroon Pure Georgette Solid Ready-to-wear Saree',
          price: {
            value: 10,
            originalValue: 10,
            hasDiscount: false,
          },
          rating: {
            value: null,
          },
          tagging: {
            add2cart: {
              params: {
                filtered: 'false',
                follow: false,
                lang: 'en',
                origin: 'search_box:none',
                page: '1',
                position: '1',
                productId: '12345-U',
                q: '12345',
                scope: 'desktop',
                spellcheck: 'false',
                title: 'Xoxo Women Maroon Pure Georgette Solid Ready-to-wear Saree',
              },
              url: 'https://api.staging.empathy.co/tagging/v1/track/empathy/add2cart',
            },
            checkout: {
              params: {
                filtered: 'false',
                follow: false,
                lang: 'en',
                origin: 'search_box:none',
                page: '1',
                position: '1',
                productId: '12345-U',
                q: '12345',
                scope: 'desktop',
                spellcheck: 'false',
                title: 'Xoxo Women Maroon Pure Georgette Solid Ready-to-wear Saree',
              },
              url: 'https://api.staging.empathy.co/tagging/v1/track/empathy/checkout',
            },
            click: {
              params: {
                filtered: 'false',
                follow: false,
                lang: 'en',
                origin: 'search_box:none',
                page: '1',
                position: '1',
                productId: '12345-U',
                q: '12345',
                scope: 'desktop',
                spellcheck: 'false',
                title: 'Xoxo Women Maroon Pure Georgette Solid Ready-to-wear Saree',
              },
              url: 'https://api.staging.empathy.co/tagging/v1/track/empathy/click',
            },
            displayClick: {
              params: {
                displayId: '12345',
                filtered: 'false',
                follow: false,
                lang: 'en',
                origin: 'search_box:none',
                page: '1',
                position: '1',
                productId: '12345-U',
                scope: 'desktop',
                spellcheck: 'false',
                title: 'Xoxo Women Maroon Pure Georgette Solid Ready-to-wear Saree',
              },
              url: 'https://api.staging.empathy.co/tagging/v1/track/empathy/displayClick',
            },
          },
          type: 'Default',
        },
      ],
    })
  })

  it('should call the recommendations endpoint', async () => {
    const fetchMock = vi.fn(getFetchMock(platformRecommendationsResponse))
    window.fetch = fetchMock as any

    const response = await platformAdapter.recommendations({
      start: 0,
      rows: 24,
      origin: 'search_box:none',
      extraParams: {
        instance: 'empathy',
        env: 'test',
        lang: 'en',
        device: 'desktop',
        scope: 'desktop',
      },
    })

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledWith(
      'https://search.internal.test.empathy.co/query/empathy/topclicked?internal=true&start=0&rows=24&origin=search_box%3Anone&instance=empathy&env=test&lang=en&device=desktop&scope=desktop',
      {
        signal: expect.anything(),
      },
    )

    expect(response).toStrictEqual({
      results: [result],
    })
  })

  it('should call the tagging endpoint', async () => {
    const fetchMock = vi.fn(getFetchMock({}))
    window.fetch = fetchMock as any
    await platformAdapter.tagging({
      url: 'https://api.staging.empathy.co/tagging/v1/track/empathy/click',
      params: {
        filtered: 'false',
        follow: false,
        lang: 'en',
        origin: 'search_box:none',
        page: '1',
        position: '1',
        productId: '12345-U',
        q: '12345',
        scope: 'desktop',
        spellcheck: 'false',
        title: 'Xoxo Women Maroon Pure Georgette Solid Ready-to-wear Saree',
      },
    })
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.staging.empathy.co/tagging/v1/track/empathy/click?filtered=false&follow=false&lang=en&origin=search_box%3Anone&page=1&position=1&productId=12345-U&q=12345&scope=desktop&spellcheck=false&title=Xoxo+Women+Maroon+Pure+Georgette+Solid+Ready-to-wear+Saree',
      {
        keepalive: true,
      },
    )
  })

  it('should call the semantic queries adapter', async () => {
    const platformResponse: PlatformSemanticQueriesResponse = {
      data: {
        candidates: [
          {
            query: 'test',
            distance: 123,
          },
          {
            query: 'test 2',
            distance: 456,
          },
        ],
      },
    }

    const fetchMock = vi.fn(getFetchMock(platformResponse))
    window.fetch = fetchMock as any
    const response = await platformAdapter.semanticQueries({
      query: 'test',
      extraParams: {
        lang: 'en',
        instance: 'empathy',
        env: 'staging',
      },
    })

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.staging.empathy.co/semantics-api/search_single/empathy?q=test&lang=en&instance=empathy&env=staging',
      {
        signal: expect.anything(),
      },
    )

    expect(response).toStrictEqual({
      semanticQueries: [
        {
          modelName: 'SemanticQuery',
          query: 'test',
          distance: 123,
        },
        {
          modelName: 'SemanticQuery',
          query: 'test 2',
          distance: 456,
        },
      ],
    })
  })

  it('should call the experiences control adapter', async () => {
    const platformResponse: PlatformExperienceControlsResponse = {
      grid: {
        columns: 2,
      },
    }

    const fetchMock = vi.fn(getFetchMock(platformResponse))
    window.fetch = fetchMock as any

    const response = await platformAdapter.experienceControls({
      extraParams: {
        instance: 'empathy',
        env: 'staging',
      },
    })

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.staging.empathy.co/config/v1/public/configs?service=xcontrols&instance=empathy&env=staging',
      {
        signal: expect.anything(),
      },
    )
    expect(response).toStrictEqual({
      controls: {
        grid: {
          columns: 2,
        },
      },
      events: {},
    })
  })

  it('should call the ai suggestions search endpoint', async () => {
    const instanceStub = 'empathy'
    const langStub = 'en'
    const queriesStub = [
      {
        query: 'test',
        categories: ['test'],
      },
    ]

    const fetchMock = vi.fn(getFetchMock(platformAiSuggestionsSearchResponse))
    window.fetch = fetchMock as any

    const response = await platformAdapter.aiSuggestionsSearch({
      queries: queriesStub,
      extraParams: {
        lang: langStub,
        instance: instanceStub,
        env: 'staging',
      },
    })

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledWith(
      `https://questions.staging.empathy.co/v1/suggestions/${instanceStub}/search`,
      {
        method: 'POST',
        signal: expect.anything(),
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          internal: true,
          context: {
            lang: langStub,
            instance: instanceStub,
            filters: { env: 'staging' },
          },
          queries: queriesStub,
        }),
      },
    )

    expect(response).toStrictEqual(aiSuggestionsSearchResponse)
  })

  it('should call the facets endpoint', async () => {
    const fetchMock = vi.fn(getFetchMock(platformFacetsResponse))
    window.fetch = fetchMock as any

    const response = await platformAdapter.facets({
      query: 'books',
      filters: {
        editorial: [
          {
            facetId: 'editorial',
            id: 'editorial:ALFAGUARA',
            label: 'ALFAGUARA',
            modelName: 'SimpleFilter',
            selected: true,
            totalResults: 1005,
          } as Filter,
        ],
      },
      origin: 'search_box:none',
      extraParams: {
        instance: 'empathy',
        env: 'test',
        lang: 'es',
        device: 'desktop',
        scope: 'desktop',
      },
    })

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledWith(
      'https://search.internal.test.empathy.co/query/empathy/facets?query=books&origin=search_box%3Anone&filter=editorial%3AALFAGUARA&instance=empathy&env=test&lang=es&device=desktop&scope=desktop',
      {
        signal: expect.anything(),
      },
    )

    expect(response).toStrictEqual({
      facets: [
        {
          filters: [
            {
              facetId: 'facetEditorial',
              id: 'editorial:DEBOLSILLO',
              label: 'DEBOLSILLO',
              modelName: 'SimpleFilter',
              selected: false,
              totalResults: 1149,
            },
            {
              facetId: 'facetEditorial',
              id: 'editorial:ALFAGUARA',
              label: 'ALFAGUARA',
              modelName: 'SimpleFilter',
              selected: false,
              totalResults: 1005,
            },
            {
              facetId: 'facetEditorial',
              id: 'editorial:PLANETA',
              label: 'PLANETA',
              modelName: 'SimpleFilter',
              selected: false,
              totalResults: 786,
            },
          ],
          id: 'facetEditorial',
          label: 'facetEditorial',
          modelName: 'SimpleFacet',
        },
        {
          filters: [
            {
              facetId: 'facetColecciondilve',
              id: 'facetColecciondilve:Best Seller',
              label: 'Best Seller',
              modelName: 'SimpleFilter',
              selected: false,
              totalResults: 265,
            },
            {
              facetId: 'facetColecciondilve',
              id: 'facetColecciondilve:Jovenes lectores',
              label: 'Jovenes lectores',
              modelName: 'SimpleFilter',
              selected: false,
              totalResults: 238,
            },
            {
              facetId: 'facetColecciondilve',
              id: 'facetColecciondilve:Ficcion',
              label: 'Ficcion',
              modelName: 'SimpleFilter',
              selected: false,
              totalResults: 204,
            },
          ],
          id: 'facetColecciondilve',
          label: 'facetColecciondilve',
          modelName: 'SimpleFacet',
        },
        {
          filters: [
            {
              facetId: 'facetHierarchicalCategories',
              id: 'filterHierarchicalCategories:121000000',
              label: 'Literatura',
              modelName: 'HierarchicalFilter',
              parentId: null,
              selected: false,
              totalResults: 28672,
            },
            {
              facetId: 'facetHierarchicalCategories',
              id: 'filterHierarchicalCategories:415000000',
              label: 'Libro antiguo y de ocasion',
              modelName: 'HierarchicalFilter',
              parentId: null,
              selected: false,
              totalResults: 14165,
            },
            {
              facetId: 'facetHierarchicalCategories',
              id: 'filterHierarchicalCategories:117000000',
              label: 'Infantil',
              modelName: 'HierarchicalFilter',
              parentId: null,
              selected: false,
              totalResults: 10903,
            },
          ],
          id: 'facetHierarchicalCategories',
          label: 'facetHierarchicalCategories',
          modelName: 'HierarchicalFacet',
        },
      ],
    })
  })

  describe('ai chat endpoints', () => {
    const serviceUrl = 'https://knowledge-engine-agent-retail.empathy.ai/open/agent/v1/instance-1'
    const stagingServiceUrl =
      'https://knowledge-engine-agent-retail.staging.empathy.co/open/agent/v1/instance-1'
    const environments = [
      { env: undefined, url: serviceUrl },
      { env: '', url: serviceUrl },
      { env: 'staging', url: stagingServiceUrl },
      { env: 'test', url: stagingServiceUrl },
    ]
    const chatRequest: AiChatRequest = {
      threadId: 'thread-1',
      runId: 'run-1',
      messages: [{ id: 'message-1', role: 'user', content: 'query-1' }],
      extraParams: { instance: 'instance-1' },
    }
    const chatBody = {
      threadId: 'thread-1',
      runId: 'run-1',
      protocolVersion: '1.0',
      tools: [],
      context: [],
      forwardedProps: {},
      state: {},
      messages: chatRequest.messages,
    }
    const chatInit = {
      method: 'POST',
      headers: { accept: 'text/event-stream', 'Content-Type': 'application/json' },
      signal: expect.anything(),
      body: JSON.stringify(chatBody),
    }
    const followupsRequest: AiChatFollowupsRequest = {
      conversationId: 'thread-1',
      extraParams: { instance: 'instance-1' },
    }
    const platformFollowups = { suggestions: [{ label: 'label-1', prompt: 'prompt-1' }] }
    const followups = { followups: [{ label: 'label-1', prompt: 'prompt-1' }] }

    function mockFetch(response: unknown) {
      const fetchMock = vi.fn(getFetchMock(response))
      window.fetch = fetchMock as any
      return fetchMock
    }

    function mockTextResponse(text: string, { ok = true, status = 200 } = {}) {
      window.fetch = vi.fn(async () =>
        Promise.resolve({ ok, status, text: async () => Promise.resolve(text) }),
      ) as any
    }

    function mockNetworkError() {
      window.fetch = vi.fn(async () => Promise.reject(new TypeError('Failed to fetch'))) as any
    }

    it.each(environments)(
      'should call the ai chat endpoint of the environment "$env"',
      async ({ env, url }) => {
        const fetchMock = mockFetch({})

        await platformAdapter.aiChat({
          ...chatRequest,
          extraParams: { instance: 'instance-1', env },
        })

        expect(fetchMock).toHaveBeenCalledTimes(1)
        expect(fetchMock).toHaveBeenCalledWith(`${url}/agui`, chatInit)
      },
    )

    it('should send the whole AG-UI run input to the ai chat endpoint', async () => {
      const fetchMock = mockFetch({})
      const request: AiChatRequest = {
        ...chatRequest,
        messages: [
          { id: 'message-1', role: 'user', content: 'query-1' },
          {
            id: 'message-2',
            role: 'assistant',
            toolCalls: [
              { id: 'call-1', type: 'function', function: { name: 'tool-1', arguments: '{}' } },
            ],
          },
          { id: 'message-3', role: 'tool', content: '', toolCallId: 'call-1' },
          { id: 'message-4', role: 'user', content: 'query-2' },
        ],
        forwardedProps: { 'key-a': 'value-a', tagging: { session: 'session-1' }, nested: {} },
        state: { 'key-b': 'value-b' },
      }

      await platformAdapter.aiChat(request)

      expect(fetchMock).toHaveBeenCalledWith(`${serviceUrl}/agui`, {
        ...chatInit,
        body: JSON.stringify({
          ...chatBody,
          forwardedProps: request.forwardedProps,
          state: request.state,
          messages: request.messages,
        }),
      })
    })

    it.each([
      { ok: true, status: 200 },
      { ok: false, status: 500 },
    ])(
      'should resolve the raw response of the ai chat endpoint with status $status',
      async ({ ok, status }) => {
        const rawResponse = { ok, status, text: vi.fn(), json: vi.fn() }
        window.fetch = vi.fn(async () => Promise.resolve(rawResponse)) as any

        await expect(platformAdapter.aiChat(chatRequest)).resolves.toBe(rawResponse)
        expect(rawResponse.text).not.toHaveBeenCalled()
        expect(rawResponse.json).not.toHaveBeenCalled()
      },
    )

    it('should abort the previous ai chat request', async () => {
      const fetchMock = mockFetch({})

      const first = platformAdapter.aiChat(chatRequest)
      const second = platformAdapter.aiChat(chatRequest)

      await expect(first).rejects.toThrow('Aborted')
      await expect(second).resolves.toBeDefined()
      expect(fetchMock.mock.calls[0][1].signal?.aborted).toBe(true)
      expect(fetchMock.mock.calls[1][1].signal?.aborted).toBe(false)
    })

    it('should reject the network errors of the ai chat endpoint', async () => {
      const error = new TypeError('Failed to fetch')
      window.fetch = vi.fn(async () => Promise.reject(error)) as any

      await expect(platformAdapter.aiChat(chatRequest)).rejects.toBe(error)
    })

    it('should not abort the ai chat requests with their own id', async () => {
      const fetchMock = mockFetch({})

      const first = platformAdapter.aiChat(chatRequest, { id: 'chat-1' })
      const second = platformAdapter.aiChat(chatRequest, { id: 'chat-2' })

      await expect(first).resolves.toBeDefined()
      await expect(second).resolves.toBeDefined()
      expect(fetchMock.mock.calls[0][1].signal?.aborted).toBe(false)
      expect(fetchMock).toHaveBeenNthCalledWith(1, `${serviceUrl}/agui`, chatInit)
    })

    it('should abort the previous ai chat request with the same custom id', async () => {
      mockFetch({})

      const first = platformAdapter.aiChat(chatRequest, { id: 'chat-1' })
      const second = platformAdapter.aiChat(chatRequest, { id: 'chat-1' })

      await expect(first).rejects.toThrow('Aborted')
      await expect(second).resolves.toBeDefined()
    })

    it('should neither abort nor be aborted when the ai chat request is not cancelable', async () => {
      const fetchMock = mockFetch({})

      const first = platformAdapter.aiChat(chatRequest)
      const notCancelable = platformAdapter.aiChat(chatRequest, { cancelable: false })

      await expect(first).resolves.toBeDefined()
      await expect(notCancelable).resolves.toBeDefined()
      expect(fetchMock.mock.calls[0][1].signal?.aborted).toBe(false)
      expect(fetchMock.mock.calls[1][1]).not.toHaveProperty('signal')
    })

    it.each(environments)(
      'should call the ai chat follow-ups endpoint of the environment "$env"',
      async ({ env, url }) => {
        const fetchMock = mockFetch(platformFollowups)

        const response = await platformAdapter.aiChatFollowups({
          ...followupsRequest,
          extraParams: { instance: 'instance-1', env },
        })

        expect(fetchMock).toHaveBeenCalledTimes(1)
        expect(fetchMock).toHaveBeenCalledWith(`${url}/suggestions/followup`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: expect.anything(),
          body: JSON.stringify({ conversationId: 'thread-1' }),
        })
        expect(response).toStrictEqual(followups)
      },
    )

    it('should resolve no follow-ups when the request fails', async () => {
      mockNetworkError()

      await expect(platformAdapter.aiChatFollowups(followupsRequest)).resolves.toStrictEqual({
        followups: [],
      })
    })

    it('should resolve no follow-ups when the response is not ok', async () => {
      mockTextResponse(JSON.stringify(platformFollowups), { ok: false, status: 500 })

      await expect(platformAdapter.aiChatFollowups(followupsRequest)).resolves.toStrictEqual({
        followups: [],
      })
    })

    it.each([
      'not-json',
      '',
      'null',
      '{}',
      '{"suggestions":null}',
      '{"suggestions":{}}',
      '{"suggestions":[null,3,{"label":1}]}',
    ])('should resolve no follow-ups when the response body is "%s"', async body => {
      mockTextResponse(body)

      await expect(platformAdapter.aiChatFollowups(followupsRequest)).resolves.toStrictEqual({
        followups: [],
      })
    })

    it('should resolve no follow-ups for an aborted request', async () => {
      mockFetch(platformFollowups)

      const first = platformAdapter.aiChatFollowups(followupsRequest)
      const second = platformAdapter.aiChatFollowups(followupsRequest)

      await expect(first).resolves.toStrictEqual({ followups: [] })
      await expect(second).resolves.toStrictEqual(followups)
    })

    it('should not abort the ai chat request when asking for the follow-ups', async () => {
      const fetchMock = mockFetch(platformFollowups)

      const chat = platformAdapter.aiChat(chatRequest)
      const response = platformAdapter.aiChatFollowups(followupsRequest)

      await expect(chat).resolves.toBeDefined()
      await expect(response).resolves.toStrictEqual(followups)
      expect(fetchMock.mock.calls[0][1].signal?.aborted).toBe(false)
    })

    it('should keep resolving no follow-ups on errors after extending the endpoint', async () => {
      const adapter = platformAdapter.aiChatFollowups.extends({
        endpoint: 'https://example.com/followups',
      })
      mockNetworkError()

      await expect(adapter(followupsRequest)).resolves.toStrictEqual({ followups: [] })
      expect(window.fetch).toHaveBeenCalledWith('https://example.com/followups', expect.anything())
    })

    it('should allow overriding the endpoint of the ai chat endpoints', async () => {
      const adapter: PlatformAdapter = { ...platformAdapter }
      adapter.aiChat = adapter.aiChat.extends({ endpoint: 'https://example.com/agui' })
      adapter.aiChatFollowups = adapter.aiChatFollowups.extends({
        endpoint: 'https://example.com/followups',
      })
      const fetchMock = mockFetch(platformFollowups)

      await adapter.aiChat(chatRequest)
      await expect(adapter.aiChatFollowups(followupsRequest)).resolves.toStrictEqual(followups)

      expect(fetchMock).toHaveBeenNthCalledWith(1, 'https://example.com/agui', chatInit)
      expect(fetchMock).toHaveBeenNthCalledWith(
        2,
        'https://example.com/followups',
        expect.objectContaining({ body: JSON.stringify({ conversationId: 'thread-1' }) }),
      )
    })

    it('should allow overriding the request mapper of the ai chat endpoints', async () => {
      const chatAdapter = platformAdapter.aiChat.extends({
        requestMapper: ({ threadId }: AiChatRequest) => ({ id: threadId }),
      })
      const followupsAdapter = platformAdapter.aiChatFollowups.extends({
        requestMapper: ({ conversationId }: AiChatFollowupsRequest) => ({ id: conversationId }),
      })
      const fetchMock = mockFetch(platformFollowups)

      await chatAdapter(chatRequest)
      await followupsAdapter(followupsRequest)

      const body = JSON.stringify({ id: 'thread-1' })
      expect(fetchMock).toHaveBeenNthCalledWith(
        1,
        `${serviceUrl}/agui`,
        expect.objectContaining({ body }),
      )
      expect(fetchMock).toHaveBeenNthCalledWith(
        2,
        `${serviceUrl}/suggestions/followup`,
        expect.objectContaining({ body }),
      )
    })
  })
})
