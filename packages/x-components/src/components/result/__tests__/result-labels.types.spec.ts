import type { Result } from '@empathyco/x-types'
import type { ResultLabel, ResultLabelsConfig } from '../result-labels.types'

describe('result labels types', () => {
  it('only accepts the positions of the Position generic', () => {
    const defaultLabel: ResultLabel = { id: 'new', position: 'image-top-start', source: 'result' }
    // @ts-expect-error The default position is only `image-top-start`.
    const wrongLabel: ResultLabel = { id: 'new', position: 'after-title', source: 'result' }
    const customLabel: ResultLabel<'after-title'> = {
      id: 'new',
      position: 'after-title',
      source: 'vendor',
    }
    expect([defaultLabel, wrongLabel, customLabel]).toHaveLength(3)
  })

  it('only accepts result and vendor as sources', () => {
    // @ts-expect-error Labels only come from the result or from a vendor.
    const label: ResultLabel = { id: 'new', position: 'image-top-start', source: 'external' }
    expect(label.source).toBe('external')
  })

  it('only accepts the closed style options', () => {
    const label: ResultLabel = {
      id: 'sale',
      position: 'image-top-start',
      source: 'vendor',
      style: {
        color: '#ffffff',
        background: '#d90612',
        padding: '2px 8px',
        border: '1px solid #a0040d',
        // @ts-expect-error Only color, background, padding and border are supported.
        fontSize: '12px',
      },
    }
    expect(label.style?.color).toBe('#ffffff')
  })

  it('types the declared labels with the result and the positions of the project', () => {
    const config: ResultLabelsConfig<Result & { isNew?: boolean }, 'after-title'> = {
      labels: [
        {
          id: 'new',
          position: 'after-title',
          text: 'New',
          visibilityFn: ({ result }) => !!result.isNew,
        },
      ],
      maxPerPosition: { 'after-title': 1 },
      // @ts-expect-error Labels from other sources are no longer supported.
      sources: [],
    }
    expect(config.labels).toHaveLength(1)
  })
})
