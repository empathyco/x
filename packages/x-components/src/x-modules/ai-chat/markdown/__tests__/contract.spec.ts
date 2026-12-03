import type { MarkdownRenderer } from '@a2ui/web_core'
import type { AiChatMarkdownRenderer } from '../types'
import { describe, expect, it } from 'vitest'

describe('aiChatMarkdownRenderer', () => {
  it('accepts a MarkdownRenderer of A2UI', async () => {
    const a2uiRenderer: MarkdownRenderer = async markdown => `<p>${markdown}</p>`
    const renderer: AiChatMarkdownRenderer = a2uiRenderer

    expect(await renderer('text-a', { renderMode: 'block' })).toBe('<p>text-a</p>')
  })
})
