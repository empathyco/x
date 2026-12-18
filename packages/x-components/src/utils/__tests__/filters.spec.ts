import type { Filter } from '@empathyco/x-types'
import { describe, expect, it } from 'vitest'
import {
  createEditableNumberRangeFilter,
  createHierarchicalFilter,
  createNumberRangeFilter,
  createRawFilter,
  createSimpleFilter,
} from '../../__stubs__/filters-stubs.factory'
import {
  addDefaultFilters,
  areFiltersDifferent,
  createRawFilters,
  isFilterOfFacet,
} from '../filters'

describe(`testing ${areFiltersDifferent.name}`, () => {
  it('returns true with different filters', () => {
    expect(areFiltersDifferent([createSimpleFilter('color', 'red')], [])).toBe(true)
    expect(areFiltersDifferent([], [createSimpleFilter('color', 'red')])).toBe(true)
    expect(
      areFiltersDifferent(
        [createSimpleFilter('color', 'red')],
        [createSimpleFilter('color', 'blue')],
      ),
    ).toBe(true)
    expect(
      areFiltersDifferent(
        [createHierarchicalFilter('category', 'shirt')],
        [createHierarchicalFilter('category', 'jeans')],
      ),
    ).toBe(true)
    expect(
      areFiltersDifferent(
        [createNumberRangeFilter('price', { min: null, max: 10 })],
        [createNumberRangeFilter('price', { min: null, max: 50 })],
      ),
    ).toBe(true)
    expect(
      areFiltersDifferent(
        [createEditableNumberRangeFilter('age', { min: null, max: 10 })],
        [createEditableNumberRangeFilter('age', { min: null, max: 50 })],
      ),
    ).toBe(true)
    expect(areFiltersDifferent([createRawFilter('size:m')], [createRawFilter('size:l')])).toBe(true)
  })

  it('returns false with the same filters', () => {
    expect(
      areFiltersDifferent(
        [createSimpleFilter('color', 'red', false)],
        [createSimpleFilter('color', 'red', true)],
      ),
    ).toBe(false)
    expect(
      areFiltersDifferent(
        [createHierarchicalFilter('category', 'shirt')],
        [createHierarchicalFilter('category', 'shirt')],
      ),
    ).toBe(false)
    expect(
      areFiltersDifferent(
        [createNumberRangeFilter('price', { min: null, max: 10 })],
        [createNumberRangeFilter('price', { min: null, max: 10 })],
      ),
    ).toBe(false)
    expect(
      areFiltersDifferent(
        [createEditableNumberRangeFilter('age', { min: null, max: 30 })],
        [createEditableNumberRangeFilter('age', { min: null, max: 30 })],
      ),
    ).toBe(false)
    expect(areFiltersDifferent([createRawFilter('size:l')], [createRawFilter('size:l')])).toBe(
      false,
    )
    expect(
      areFiltersDifferent(
        [
          createSimpleFilter('color', 'red', false),
          createHierarchicalFilter('category', 'shirt'),
          createNumberRangeFilter('price', { min: null, max: 10 }),
          createEditableNumberRangeFilter('age', { min: null, max: 30 }),
          createRawFilter('size:l'),
        ],
        [
          createRawFilter('size:l'),
          createEditableNumberRangeFilter('age', { min: null, max: 30 }),
          createNumberRangeFilter('price', { min: null, max: 10 }),
          createHierarchicalFilter('category', 'shirt'),
          createSimpleFilter('color', 'red', false),
        ],
      ),
    ).toBe(false)
  })
})

describe(`testing ${createRawFilters.name}`, () => {
  it('returns a list of raw filters based on a list of filter ids', () => {
    const filterIds = ['{!tag=hierarchical_category}hierarchical_category:"catálogos"', 24100828727]
    const rawFilters = createRawFilters(filterIds)

    expect(rawFilters).toEqual<Filter[]>([
      {
        id: '{!tag=hierarchical_category}hierarchical_category:"catálogos"',
        modelName: 'RawFilter',
        selected: true,
      },
      {
        id: 24100828727,
        modelName: 'RawFilter',
        selected: true,
      },
    ])
  })
})

describe(`testing ${isFilterOfFacet.name}`, () => {
  it('checks the facet of the facet filters', () => {
    expect(isFilterOfFacet(createSimpleFilter('color', 'red'), 'color')).toBe(true)
    expect(isFilterOfFacet(createSimpleFilter('color', 'red'), 'brand')).toBe(false)
  })

  it('checks the facet of the raw filters by the prefix of their id', () => {
    expect(isFilterOfFacet(createRawFilter('color:red'), 'color')).toBe(true)
    expect(isFilterOfFacet(createRawFilter('color:red'), 'brand')).toBe(false)
    expect(isFilterOfFacet(createRawFilter('colorful:yes'), 'color')).toBe(false)
  })
})

describe(`testing ${addDefaultFilters.name}`, () => {
  it('adds the default filters of the facets without filters as raw filters', () => {
    const red = createSimpleFilter('color', 'red')

    expect(addDefaultFilters([red], { color: 'color:blue', gender: 'gender:women' })).toStrictEqual(
      [red, ...createRawFilters(['gender:women'])],
    )
  })

  it('does not add the default filter of a facet with a raw filter', () => {
    const men = createRawFilter('gender:men')

    expect(addDefaultFilters([men], { gender: 'gender:women' })).toStrictEqual([men])
  })

  it('returns the same filters without default filters', () => {
    const filters: Filter[] = [createSimpleFilter('color', 'red')]

    expect(addDefaultFilters(filters)).toBe(filters)
    expect(addDefaultFilters(filters, {})).toBe(filters)
  })
})
