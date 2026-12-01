import { describe, expect, it, vi } from 'vitest'
import { aiChatFollowupsResponseMapper } from '../../ai/chat-followups-response.mapper'

describe('aiChatFollowupsResponseMapper', () => {
  it('should fill the missing label or prompt with the other one, keeping the order', () => {
    const response = {
      suggestions: [
        { label: 'label-1' },
        { prompt: 'prompt-2' },
        { label: 'label-3', prompt: 'prompt-3' },
        {},
        { label: '', prompt: '' },
      ],
    }

    expect(aiChatFollowupsResponseMapper(response, {})).toStrictEqual({
      followups: [
        { label: 'label-1', prompt: 'label-1' },
        { label: 'prompt-2', prompt: 'prompt-2' },
        { label: 'label-3', prompt: 'prompt-3' },
      ],
    })
  })

  it('should not limit the number of follow-ups', () => {
    const suggestions = Array.from({ length: 6 }, (_, index) => ({ prompt: `prompt-${index}` }))

    expect(aiChatFollowupsResponseMapper({ suggestions }, {}).followups).toHaveLength(6)
  })

  it.each([
    'download as PDF',
    'compare them in PDFs',
    'export to Excel',
    'send it as a Word file',
    'open file.docx',
    'open file.xlsx',
    'put it in a spreadsheet',
    'una hoja de cálculo',
    'varias hojas de calculo',
    'where are the downloads',
    'descargar la ficha',
  ])('should drop the document-centric prompt "%s"', prompt => {
    expect(
      aiChatFollowupsResponseMapper({ suggestions: [{ label: 'label-1', prompt }] }, {}),
    ).toStrictEqual({ followups: [] })
  })

  it.each([
    'show me excellent options',
    'a password manager',
    'most used keyword',
    'crossword books',
  ])('should keep the prompt "%s"', prompt => {
    expect(aiChatFollowupsResponseMapper({ suggestions: [{ prompt }] }, {})).toStrictEqual({
      followups: [{ label: prompt, prompt }],
    })
  })

  it('should drop a document-centric suggestion that only has a label', () => {
    const suggestions = [{ label: 'download as PDF' }]

    expect(aiChatFollowupsResponseMapper({ suggestions }, {})).toStrictEqual({ followups: [] })
  })

  it('should only check the prompt', () => {
    const suggestions = [{ label: 'download as PDF', prompt: 'prompt-1' }]

    expect(aiChatFollowupsResponseMapper({ suggestions }, {})).toStrictEqual({
      followups: suggestions,
    })
  })

  it('should allow overriding the rules of the schema', async () => {
    // Fresh modules, so the override does not leak into the shared schema of the other tests.
    vi.resetModules()
    const { aiChatFollowupsResponseSchema } =
      await import('../../../../schemas/responses/ai/chat-followups-response.schema')
    const { aiChatFollowupsResponseMapper: mapper } =
      await import('../../ai/chat-followups-response.mapper')

    aiChatFollowupsResponseSchema.$override({
      transform: ({ suggestions }) => ({
        followups: (suggestions ?? []).map(({ prompt = '' }) => ({ label: prompt, prompt })),
      }),
    })

    expect(mapper({ suggestions: [{ prompt: 'download as PDF' }] }, {})).toStrictEqual({
      followups: [{ label: 'download as PDF', prompt: 'download as PDF' }],
    })
  })
})
