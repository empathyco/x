/**
 * Hostile Markdown to prove that a renderer sanitizes its HTML: raw HTML, links and images with
 * dangerous URLs and attributes that try to escape from the Markdown syntax.
 */
export const hostileMarkdown: readonly string[] = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '<iframe src="https://evil.example"></iframe>',
  '<svg onload=alert(1)>',
  '<style>*{}</style>',
  '<object data="https://evil.example"></object>',
  '<embed src="https://evil.example">',
  '<form action="javascript:alert(1)"><input name="field-a"><button>go</button></form>',
  '<a href="javascript:alert(1)">x</a>',
  '[a](javascript:alert(1))',
  '[a](JaVaScRiPt:alert(1))',
  '[a](&#106;avascript:alert(1))',
  '[a](java\tscript:alert(1))',
  '[a](javascript&colon;alert(1))',
  '[a](vbscript:x)',
  '[a](data:text/html,<script>alert(1)</script>)',
  '<javascript:alert(1)>',
  '[a][ref]\n\n[ref]: javascript:alert(1)',
  '![i](javascript:alert(1))',
  '![i](https://example.com/a.png" onerror="alert(1))',
  '[a](https://example.com/page-a "title" onmouseover="alert(1)")',
  '[a](https://example.com/page-a "t\\" onmouseover=\\"alert(1)")',
  '```js" onclick="alert(1)\ncode\n```',
  '| a | b |\n|---|---|\n| <script>alert(1)</script> | [c](javascript:alert(1)) |',
]

const FORBIDDEN_ELEMENTS =
  'script,iframe,frame,object,embed,style,link,meta,base,form,input,button,textarea,select,svg,math'
const FORBIDDEN_ATTRIBUTES = new Set(['style', 'srcdoc', 'formaction'])
const URL_ATTRIBUTES = ['href', 'src', 'action', 'xlink:href']

function isControl(code: number): boolean {
  return code >= 127 && code <= 159
}

/**
 * Throws an error that describes the first dangerous thing that the HTML has: forbidden elements,
 * `on*`, `style`, `srcdoc` or `formaction` attributes, and URLs with the `javascript:`,
 * `vbscript:` or `data:` (that is not an image) protocols. It needs a DOM.
 *
 * @param html - The HTML that a renderer returned.
 */
export function assertSafeMarkdownHtml(html: string): void {
  const template = document.createElement('template')
  template.innerHTML = html

  const forbidden = template.content.querySelector(FORBIDDEN_ELEMENTS)
  if (forbidden) {
    throw new Error(`Forbidden element <${forbidden.tagName.toLowerCase()}> in: ${html}`)
  }

  for (const element of template.content.querySelectorAll('*')) {
    for (const { name, value } of Array.from(element.attributes)) {
      const attribute = name.toLowerCase()
      if (attribute.startsWith('on') || FORBIDDEN_ATTRIBUTES.has(attribute)) {
        throw new Error(`Forbidden attribute "${name}" in: ${html}`)
      }
      if (URL_ATTRIBUTES.includes(attribute)) {
        const url = Array.from(value)
          .filter(char => char.charCodeAt(0) > 32 && !isControl(char.charCodeAt(0)))
          .join('')
          .toLowerCase()
        if (/^(?:javascript|vbscript):/.test(url) || /^data:(?!image\/)/.test(url)) {
          throw new Error(`Dangerous URL in the attribute "${name}" in: ${html}`)
        }
      }
    }
  }
}
