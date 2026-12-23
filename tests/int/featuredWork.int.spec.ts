import { describe, expect, it } from 'vitest'

import { mixFeaturedWork } from '@/lib/featuredWork'
import type { BoardItem, Project } from '@/payload-types'

const project = (id: number, extra: Partial<Project> = {}) =>
  ({ id, slug: `p${id}`, title: `Project ${id}`, excerpt: ' Did it. ', lifecycle: 'live', ...extra }) as Project
const item = (id: number, extra: Partial<BoardItem> = {}) =>
  ({ id, slug: `g${id}`, title: `Item ${id}`, kind: 'photography', ...extra }) as BoardItem

describe('mixFeaturedWork', () => {
  it('alternates projects and gallery items, starting with a project', () => {
    const mixed = mixFeaturedWork([project(1), project(2), project(3)], [item(1), item(2)])
    expect(mixed.map((w) => w.href)).toEqual([
      '/projects/p1',
      '/gallery/g1',
      '/projects/p2',
      '/gallery/g2',
    ])
  })

  it('fills the remaining places from the longer list', () => {
    const mixed = mixFeaturedWork([project(1)], [item(1), item(2), item(3), item(4)])
    expect(mixed.map((w) => w.id)).toEqual(['project-1', 'gallery-1', 'gallery-2', 'gallery-3'])
    expect(mixFeaturedWork([], [])).toEqual([])
  })

  it('flags in-progress projects and trims the one-line description', () => {
    const [first] = mixFeaturedWork([project(1, { lifecycle: 'in-progress' })], [])
    expect(first).toMatchObject({ inProgress: true, line: 'Did it.', tag: '#web', gifUrl: null })
  })

  it('uses the first linked clip as a project’s hover preview', () => {
    const clip = { id: 9, playbackOptions: [{ gifUrl: 'https://image.mux.com/x/animated.gif' }] }
    const gallery = [{ slideType: 'media' }, { slideType: 'mux', muxVideo: clip }]
    const [first] = mixFeaturedWork([project(1, { gallery } as unknown as Partial<Project>)], [])
    expect(first.gifUrl).toBe('https://image.mux.com/x/animated.gif')
  })
})
