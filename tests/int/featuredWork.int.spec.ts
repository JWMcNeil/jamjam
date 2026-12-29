import { describe, expect, it } from 'vitest'

import { frameAt, mixFeaturedWork, scrubPosition } from '@/lib/featuredWork'
import { boardVideoGifUrl } from '@/lib/board/video'
import type { BoardItem, MuxVideo, Project } from '@/payload-types'

const project = (id: number, extra: Partial<Project> = {}) =>
  ({
    id,
    slug: `p${id}`,
    title: `Project ${id}`,
    excerpt: ' Did it. ',
    lifecycle: 'live',
    ...extra,
  }) as Project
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
    expect(first).toMatchObject({
      inProgress: true,
      line: 'Did it.',
      tag: '#web',
      playbackId: null,
    })
  })

  it('uses the first linked clip as a project’s viewer video', () => {
    const clip = { id: 9, playbackOptions: [{ playbackId: 'x' }] }
    const gallery = [{ slideType: 'media' }, { slideType: 'mux', muxVideo: clip }]
    const [first] = mixFeaturedWork([project(1, { gallery } as unknown as Partial<Project>)], [])
    expect(first.playbackId).toBe('x')
  })
})

describe('timeline', () => {
  it('splits the track evenly between clips and stays in range', () => {
    expect(scrubPosition(0, 4)).toEqual({ index: 0, progress: 0 })
    expect(scrubPosition(0.625, 4)).toEqual({ index: 2, progress: 0.5 })
    expect(scrubPosition(2, 4)).toEqual({ index: 3, progress: 1 })
    expect([frameAt(0, 5), frameAt(0.5, 5), frameAt(1, 5), frameAt(0.5, 0)]).toEqual([0, 2, 4, 0])
  })

  it('gives a Gallery photo set its pictures to flip through, and a website one', () => {
    const shot = (id: number) => ({ id, url: `/${id}.jpg` })
    const [web, set] = mixFeaturedWork(
      [project(1, { heroImage: shot(1) } as unknown as Partial<Project>)],
      [item(1, { cover: shot(2), stills: [{ image: shot(3) }] } as unknown as Partial<BoardItem>)],
    )
    expect(web).toMatchObject({ medium: 'web', frames: [shot(1)] })
    expect(set).toMatchObject({ medium: 'still', frames: [shot(2), shot(3)] })
  })
})

describe('boardVideoGifUrl', () => {
  const video = (gifUrl: string) => ({ playbackOptions: [{ gifUrl }] }) as unknown as MuxVideo

  it('asks Mux for its largest preview, unless the URL is signed', () => {
    expect(boardVideoGifUrl(video('https://image.mux.com/x/animated.gif?time=2'))).toBe(
      'https://image.mux.com/x/animated.webp?time=2&width=640',
    )
    const signed = 'https://image.mux.com/x/animated.gif?token=t'
    expect(boardVideoGifUrl(video(signed))).toBe(signed)
  })
})
