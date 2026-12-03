import { describe, expect, it } from 'vitest'
import { autocloseMarkdown } from '../autoclose'
import { containers, inContainer } from './containers'

describe('autocloseMarkdown', () => {
  it.each([
    ['**bo', '**bo**'],
    ['Text **bo', 'Text **bo**'],
    ['`co', '`co`'],
    ['```js\nconst', '```js\nconst\n```'],
    ['~~~\ncode', '~~~\ncode\n~~~'],
    ['````\n```\ninner', '````\n```\ninner\n````'],
    ['~~st', '~~st~~'],
    ['Text *it', 'Text *it*'],
    ['Text _it', 'Text _it_'],
    ['**bo *it', '**bo *it***'],
    ['**bo `co', '**bo `co`**'],
    ['**bo **', '**bo**'],
    ['**bo ', '**bo**'],
    ['```js\nconst a\n``', '```js\nconst a\n```'],
    ['a\n\n```js\nb\n```\n\n**c', 'a\n\n```js\nb\n```\n\n**c**'],
    ['`😀😀` **b', '`😀😀` **b**'],
    ['`😀` and *it', '`😀` and *it*'],
    ['😀 `co', '😀 `co`'],
    ['😀 **bo', '😀 **bo**'],
    ['`a😀', '`a😀`'],
    [
      '1. Instala:\n   ```bash\n   npm i query-1',
      '1. Instala:\n   ```bash\n   npm i query-1\n   ```',
    ],
    ['- ```js\n  code', '- ```js\n  code\n  ```'],
    ['> ```js\n> a', '> ```js\n> a\n> ```'],
    ['Hola 😀_c', 'Hola 😀_c_'],
    ['Usa ``a`', 'Usa ``a``'],
    ['`a``', '`a`'],
    ['Usa ``a`b`', 'Usa ``a`b``'],
  ])('closes %j', (input, expected) => {
    expect(autocloseMarkdown(input)).toBe(expected)
  })

  it.each([
    'snake_case_name',
    'snake_case',
    '2 * 3 * 4',
    '**bold** and *it*',
    '`code` text',
    'Text\n\n```js\ncode\n```',
    '[page-a](https://example.com/pa',
    'a*😀 x',
    '| a | b |\n|---|---|\n| 1 | 2 |',
    '- item-1\n- item-2',
  ])('does not change %j', input => {
    expect(autocloseMarkdown(input)).toBe(input)
  })

  it.each([
    ['a**', 'a'],
    ['a *', 'a '],
    ['**bo*', '**bo**'],
    ['Intro\n-', 'Intro'],
    ['Intro\n===', 'Intro'],
    ['Intro\n\n- ', 'Intro\n'],
    ['Intro\n\n1.', 'Intro\n'],
    ['Intro\n\n1)', 'Intro\n'],
    ['| a | b |', ''],
    ['Intro\n\n| a | b |', 'Intro\n'],
    ['Text\n``', 'Text'],
    ['Text\n~', 'Text'],
    ['Text `', 'Text '],
    ['😀 `', '😀 '],
    ['##', ''],
    ['Intro\n\n### ', 'Intro\n'],
    ['Steps:\n\n1', 'Steps:\n'],
    ['Opciones:\n- **', 'Opciones:'],
    ['Opciones:\n- `', 'Opciones:'],
    ['Opciones:\n- _', 'Opciones:'],
    ['Opciones:\n1. **', 'Opciones:'],
    ['Opciones:\n- **A**: x\n- **', 'Opciones:\n- **A**: x'],
  ])('retains the syntax that is not ready in %j', (input, expected) => {
    expect(autocloseMarkdown(input)).toBe(expected)
  })

  it.each([
    ['| a | b |\n|', '| a | b |\n| --- | --- |'],
    ['| a | b |\n|--', '| a | b |\n| -- | --- |'],
    ['| a | b | c |\n|:-|---', '| a | b | c |\n| :- | --- | --- |'],
    ['| a | b |\n|---|-', '| a | b |\n| --- | - |'],
    ['| a | b |\n|---|:', '| a | b |\n| --- | :--- |'],
  ])('completes the delimiter row of %j', (input, expected) => {
    expect(autocloseMarkdown(input)).toBe(expected)
  })

  it('is idempotent', () => {
    const documents = [
      '**bold** text with `code` and *it* and ~~st~~',
      '```ts\nconst a = 1\n```\n\nText',
      '| a | b |\n|---|---|\n| 1 | 2 |\n| 3 | 4 |',
      '- item-1\n- item-2\n\nOutro **bold',
    ]
    for (const document of documents) {
      for (let end = 0; end <= document.length; end++) {
        const once = autocloseMarkdown(document.slice(0, end))

        expect(autocloseMarkdown(once)).toBe(once)
      }
    }
  })

  describe('long inputs', () => {
    it('does not overflow the stack with thousands of lines that are not ready', () => {
      const lines = ['Intro', ...Array.from({ length: 20000 }, (_, i) => (i % 2 ? '---' : '-'))]

      expect(autocloseMarkdown(lines.join('\n'))).toBe('Intro')
    })

    it('closes a paragraph of 100000 lines in a reasonable time', () => {
      const start = performance.now()
      const result = autocloseMarkdown(`${'word\n'.repeat(100000)}**bo`)

      expect(result.endsWith('**bo**')).toBe(true)
      expect(performance.now() - start).toBeLessThan(1000)
    })

    it('is fast with thousands of open delimiters', () => {
      const start = performance.now()
      autocloseMarkdown('*a '.repeat(20000))
      autocloseMarkdown('_a '.repeat(20000))
      autocloseMarkdown('~~a '.repeat(20000))

      expect(performance.now() - start).toBeLessThan(500)
    })
  })

  // Every rule of the autoclose, inside every container.
  describe.each(containers)('inside a $name', container => {
    const wrap = (...lines: string[]) => inContainer(container, lines)
    it.each([
      ['an empty list marker', ['Intro', '-'], ['Intro']],
      ['an empty list marker with a space', ['Intro', '- '], ['Intro']],
      ['an empty ordered marker', ['Intro', '1.'], ['Intro']],
      ['an empty heading', ['Intro', '#'], ['Intro']],
      ['a setext underline', ['Intro', '==='], ['Intro']],
      ['a partial fence', ['Intro', '``'], ['Intro']],
      ['a marker with an open delimiter', ['Intro', '- **'], ['Intro']],
      ['a table header without delimiter row', ['| a | b |'], []],
    ])('retains %s', (_, lines, expected) => {
      const result = autocloseMarkdown(wrap(...lines))

      expect(result).toBe(inContainer(container, expected))
    })

    it.each([
      ['an open fence', ['```js', 'code'], ['```js', 'code', '```']],
      ['an open inline code', ['`co'], ['`co`']],
      ['an open bold', ['Text **bo'], ['Text **bo**']],
      ['a partial delimiter row', ['| a | b |', '|--'], ['| a | b |', '| -- | --- |']],
    ])('closes %s', (_, lines, expected) => {
      expect(autocloseMarkdown(wrap(...lines))).toBe(wrap(...expected))
    })

    it('does not overflow the stack with thousands of lines that are not ready', () => {
      const markers = Array.from({ length: 20000 }, () => '-')

      expect(autocloseMarkdown(wrap('Intro', ...markers))).toBe(wrap('Intro'))
    })

    it.each([
      ['a closed fence', ['```js', 'code', '```']],
      ['a closed table', ['| a | b |', '|---|---|', '| 1 | 2 |']],
      ['a closed bold', ['**bold** text']],
    ])('does not change %s', (_, lines) => {
      expect(autocloseMarkdown(wrap(...lines))).toBe(wrap(...lines))
    })
  })
})
