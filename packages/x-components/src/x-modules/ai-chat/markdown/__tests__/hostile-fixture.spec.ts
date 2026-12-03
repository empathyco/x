import { describe, expect, it } from 'vitest'
import { assertSafeMarkdownHtml, hostileMarkdown } from './hostile-fixture'

describe('assertSafeMarkdownHtml', () => {
  it('has hostile cases', () => {
    expect(hostileMarkdown.length).toBeGreaterThan(10)
  })

  it.each([
    'script',
    'iframe',
    'object',
    'embed',
    'style',
    'form',
    'input',
    'button',
    'svg',
    'math',
    'link',
    'meta',
  ])('throws with a <%s> element', tag => {
    expect(() => assertSafeMarkdownHtml(`<p>text</p><${tag}></${tag}>`)).toThrow('Forbidden')
  })

  it.each([
    '<img src="https://example.com/a.png" onerror="alert(1)">',
    '<p onclick="alert(1)">a</p>',
    '<p style="color: red">a</p>',
    '<p srcdoc="a">a</p>',
    '<a formaction="https://example.com">a</a>',
  ])('throws with a forbidden attribute: %s', html => {
    expect(() => assertSafeMarkdownHtml(html)).toThrow('Forbidden attribute')
  })

  it.each([
    '<a href="javascript:alert(1)">a</a>',
    '<a href=" JaVa\tScRiPt:alert(1)">a</a>',
    '<a href="vbscript:x">a</a>',
    '<a href="data:text/html,a">a</a>',
    '<img src="data:text/html,a">',
    '<a xlink:href="javascript:alert(1)">a</a>',
  ])('throws with a dangerous URL: %s', html => {
    expect(() => assertSafeMarkdownHtml(html)).toThrow('Dangerous URL')
  })

  it('does not throw with legitimate HTML', () => {
    expect(() =>
      assertSafeMarkdownHtml(
        [
          '<p>text <a href="https://example.com/page-a" target="_blank" rel="noopener">a</a></p>',
          '<img src="https://example.com/a.png" alt="a">',
          '<img src="data:image/png;base64,AAAA" alt="a">',
          '<table><thead><tr><th>a</th></tr></thead><tbody><tr><td>b</td></tr></tbody></table>',
          '<pre><code class="language-ts">const a = 1</code></pre>',
        ].join(''),
      ),
    ).not.toThrow()
  })
})
