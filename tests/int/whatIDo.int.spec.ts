import { describe, expect, it } from 'vitest'

import { buildWorkIndex, getCapabilityRows } from '@/lib/whatIDo'
import type { BoardItem, Page, Project } from '@/payload-types'

const project = {
  id: 1,
  slug: 'site',
  title: 'Site',
  excerpt: ' Built it. ',
  heroImage: 4,
  techStack: [{ name: 'Next.js' }, { name: 'Neon' }],
} as unknown as Project
const item = {
  id: 2,
  slug: 'promo',
  title: 'Promo ',
  video: { id: 3 },
  cover: { id: 23 },
  stills: [{ image: 38 }],
} as unknown as BoardItem

const image = (id: number) => ({ id, alt: `Alt ${id}`, url: `/${id}.jpg` })
const video = { id: 3, playbackOptions: [{ playbackId: 'abc' }] }

describe('getCapabilityRows', () => {
  it('links proof media to the project or gallery item it belongs to', () => {
    const page = {
      rows: [
        {
          name: 'web',
          proof: [
            { slideType: 'media', image: image(4) },
            { slideType: 'mux', video },
            { slideType: 'media', image: image(38) },
          ],
        },
      ],
    } as unknown as Page
    const [row] = getCapabilityRows(page, buildWorkIndex([project], [item]))
    expect(row.proof.map((p) => p.work?.href)).toEqual([
      '/projects/site',
      '/gallery/promo',
      '/gallery/promo',
    ])
    expect(row.proof[0].work).toMatchObject({ line: 'Built it.', detail: 'Next.js, Neon' })
  })

  it('falls back to the alt text, unlinked, when the media has no page', () => {
    const page = {
      rows: [{ name: 'ai', proof: [{ slideType: 'media', image: image(99) }] }],
    } as unknown as Page
    const [row] = getCapabilityRows(page, buildWorkIndex([project], [item]))
    expect(row.proof[0]).toMatchObject({ title: 'Alt 99', work: null })
  })

  it('opens one built-in row when there is no page', () => {
    const rows = getCapabilityRows(null, buildWorkIndex([], []))
    expect(rows.filter((r) => r.open)).toHaveLength(1)
  })
})
