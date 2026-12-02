import { describe, expect, it } from 'vitest'
import {
  cloneJson,
  getByJsonPointer,
  parseJsonPointer,
  resolveJsonPointer,
  setByJsonPointer,
} from '../json-pointer'

describe('json pointer', () => {
  it('parses and unescapes the segments', () => {
    expect(parseJsonPointer('/a/b~1c/d~0e')).toEqual(['a', 'b/c', 'd~e'])
    expect(parseJsonPointer('/')).toEqual([])
    expect(parseJsonPointer('')).toEqual([])
    expect(parseJsonPointer('a/b')).toBeUndefined()
  })

  it('resolves the paths against the scope', () => {
    expect(resolveJsonPointer('/products/1', 'name')).toBe('/products/1/name')
    expect(resolveJsonPointer('/products/1', '.')).toBe('/products/1')
    expect(resolveJsonPointer('/products/1', '')).toBe('/products/1')
    expect(resolveJsonPointer('/products/1', '/title')).toBe('/title')
    expect(resolveJsonPointer('', 'name')).toBe('/name')
    expect(resolveJsonPointer('', '.')).toBe('/')
  })

  it('gets values', () => {
    const document = { a: { 'b/c': [{ d: 1 }] }, e: null }

    expect(getByJsonPointer(document, '/a/b~1c/0/d')).toBe(1)
    expect(getByJsonPointer(document, '/')).toBe(document)
    expect(getByJsonPointer(document, '/e')).toBeNull()
    expect(getByJsonPointer(document, '/a/missing/d')).toBeUndefined()
    expect(getByJsonPointer(document, 'invalid')).toBeUndefined()
  })

  it('does not read inherited or unsafe properties', () => {
    expect(getByJsonPointer({}, '/constructor')).toBeUndefined()
    expect(getByJsonPointer({}, '/__proto__')).toBeUndefined()
    expect(getByJsonPointer({ a: 'text' }, '/a/length')).toBeUndefined()
  })

  describe('set', () => {
    it('sets a value creating the containers, without mutating the document', () => {
      const document = { a: { b: 1 } }

      const result = setByJsonPointer(document, '/a/c/d', 2)

      expect(result).toEqual({ a: { b: 1, c: { d: 2 } } })
      expect(document).toEqual({ a: { b: 1 } })
    })

    it('replaces the whole document with the root path', () => {
      expect(setByJsonPointer({ a: 1 }, '/', { b: 2 })).toEqual({ b: 2 })
    })

    it('removes the key when there is no value', () => {
      expect(setByJsonPointer({ a: 1, b: 2 }, '/a', undefined)).toEqual({ b: 2 })
      expect(setByJsonPointer({ list: ['x', 'y', 'z'] }, '/list/1', undefined)).toEqual({
        list: ['x', 'z'],
      })
    })

    it('creates arrays for numeric segments and appends with `-`', () => {
      expect(setByJsonPointer({}, '/list/0', 'x')).toEqual({ list: ['x'] })
      expect(setByJsonPointer({ list: ['x'] }, '/list/-', 'y')).toEqual({ list: ['x', 'y'] })
    })

    it('does not create holes nor set properties in arrays', () => {
      const document = { list: ['x'] }

      expect(setByJsonPointer(document, '/list/5', 'y')).toEqual({ list: ['x'] })
      expect(setByJsonPointer(document, '/list/name', 'y')).toEqual({ list: ['x'] })
      expect(setByJsonPointer(document, '/list/name', undefined)).toEqual({ list: ['x'] })
    })

    it('does not store the object of the value, but a clone', () => {
      const value = { nested: { n: 1 } }

      const result = setByJsonPointer({}, '/a', value) as { a: typeof value }
      const next = setByJsonPointer(result, '/a/nested/n', 2) as { a: typeof value }

      expect(result.a).not.toBe(value)
      expect(value.nested.n).toBe(1)
      expect(next.a.nested.n).toBe(2)
    })

    it('ignores the pointers that could pollute a prototype', () => {
      const document = {}

      expect(setByJsonPointer(document, '/__proto__/polluted', true)).toBe(document)
      expect(setByJsonPointer(document, '/constructor/prototype/polluted', true)).toBe(document)
      expect(({} as Record<string, unknown>).polluted).toBeUndefined()
    })
  })

  it('does not clone the unsafe keys', () => {
    const malicious = JSON.parse('{"__proto__":{"polluted":true},"safe":{"constructor":1}}')

    const clone = cloneJson(malicious) as Record<string, unknown>

    expect(clone).toEqual({ safe: {} })
    expect(({} as Record<string, unknown>).polluted).toBeUndefined()
  })
})
