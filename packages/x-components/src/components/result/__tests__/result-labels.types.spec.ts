import type { Result, ResultLabel } from '@empathyco/x-types'
import type { ResolvedResultLabel, ResultLabelsConfig } from '../result-labels.types'

describe('result labels types', () => {
  it('only accepts the positions of the Position generic', () => {
    const defaultLabel: ResultLabel = { id: 'new', position: 'image-top-start' }
    // @ts-expect-error The default position is only `image-top-start`.
    const wrongLabel: ResultLabel = { id: 'new', position: 'after-title' }
    const customLabel: ResultLabel<'after-title'> = { id: 'new', position: 'after-title' }
    expect([defaultLabel, wrongLabel, customLabel]).toHaveLength(3)
  })

  it('only accepts result and vendor as sources', () => {
    const label: ResolvedResultLabel = { id: 'new', position: 'image-top-start', source: 'vendor' }
    // @ts-expect-error Labels only come from the result or from a vendor.
    const wrongLabel: ResolvedResultLabel = { id: 'new', position: 'image-top-start', source: 'x' }
    expect([label, wrongLabel]).toHaveLength(2)
  })

  it('only accepts the closed style options', () => {
    const label: ResultLabel = {
      id: 'sale',
      position: 'image-top-start',
      style: {
        color: '#ffffff',
        background: '#d90612',
        padding: '2px 8px',
        border: '1px solid #a0040d',
        borderRadius: '999px',
        width: '30%',
        // @ts-expect-error Only the options of `ResultLabelStyle` are supported.
        fontSize: '12px',
      },
    }
    expect(label.style?.color).toBe('#ffffff')
  })

  it('lets a project narrow the positions of the labels of its results', () => {
    interface MyResult extends Result {
      labels?: ResultLabel<'image-top-start' | 'after-price'>[]
    }
    const result: Pick<MyResult, 'labels'> = {
      labels: [{ id: 'eco', position: 'after-price', text: 'Eco' }],
    }
    expect(result.labels).toHaveLength(1)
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
