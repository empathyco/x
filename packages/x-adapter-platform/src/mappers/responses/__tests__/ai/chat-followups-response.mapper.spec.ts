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

  it('should ignore the surrounding spaces of the label and the prompt', () => {
    const response = {
      suggestions: [
        { label: ' ', prompt: ' \n ' },
        { label: ' label-1 ', prompt: '  ' },
        { label: '\t', prompt: ' prompt-2 ' },
        { label: ' label-3', prompt: 'prompt-3 ' },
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
    // Terms that always refer to a document.
    'download as PDF',
    'compare them in PDFs',
    'download the pdf',
    'open file.docx',
    'file.xlsx',
    'put it in a spreadsheet',
    'una hoja de cálculo',
    'varias hojas de calculo',
    // Word and Excel files.
    'create a word document',
    'send it as a Word file',
    'open an excel file',
    'make an Excel sheet',
    'give me an excel spreadsheet',
    'show it in Excel format',
    'un archivo de Excel',
    'un documento de Word',
    'en formato excel',
    // Conversions.
    'export to Excel',
    'export to an excel file',
    'export this comparison table to Excel',
    'export results to Excel',
    'exportar la lista de precios a Excel',
    'convert it into Word',
    'download it as Word',
    'save the list as an Excel',
    'download results as Excel',
    'exportar a Excel',
    'conviértelo a Word',
    'descargar la lista en excel',
    // Downloads of a file.
    'download a file',
    'download the product file',
    'download the technical data sheet',
    'can I download this brochure?',
    'download it as a document',
    'download the excel',
    'descargar la ficha',
    'descargar el archivo',
    'quiero descargar el documento',
    'descárgame la ficha técnica',
    'descarga el último catálogo',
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
    'another word for cozy',
    'jackets that excel in rain',
    'how to excel at running',
    'which brands export to Europe and aim to excel',
    'exported to many countries to excel in quality',
    'which apps can I download to excel at chess',
    'in other words, which one is warmer',
    'save the best for last as a word of advice',
    'exporta aceite a Europa',
    'convert a word to uppercase',
    'download speed of this router',
    'which router has faster downloads',
    'a router to download large files',
    'where can I download the app',
    'velocidad de descarga de este router',
    'la descarga de la batería',
    'descargar la aplicación',
    'convierte mi cocina en un sitio excelente',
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
