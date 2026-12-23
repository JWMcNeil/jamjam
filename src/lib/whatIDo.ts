import { isMedia } from '@/lib/board/media'
import { boardVideoGifUrl, isMuxVideo } from '@/lib/board/video'
import type { BoardItem, Media, Page, Project } from '@/payload-types'
import { getMuxPlayback } from '@/utilities/muxPlayback'

export type ProofItem = {
  id: string
  kind: 'image' | 'video'
  /** Image, or a video's poster still. */
  still: Media | null
  /** Video only. */
  posterUrl: string | null
  gifUrl: string | null
  title: string
  /** The published Project or Gallery item this media belongs to, if there is one. */
  work: WorkLink | null
}

export type WorkLink = {
  href: string
  title: string
  line: string | null
  /** Tech stack, for Projects. */
  detail: string | null
}

export type WorkIndex = {
  byMedia: Map<number, WorkLink>
  byVideo: Map<number, WorkLink>
}

export type CapabilityRow = {
  id: string
  name: string
  line: string
  body: string
  tags: string[]
  open: boolean
  proof: ProofItem[]
}

/** Built-in copy. Seeds a new page in the admin and is the fallback if no page exists yet. */
export const WHAT_I_DO_DEFAULTS = {
  slug: 'what-i-do',
  title: 'Websites, photos, video and AI tools, from one person.',
  lede: "Hire me for one of them or all of them. I take on freelance projects, and I'm open to full-time work.",
  indexLabel: '// ls what-i-do/',
  reelTag: '#film',
  reelCaption: 'The reel: recent film and photo work',
  closingHeadline: 'Got a project or a role in mind?',
  closingLine: 'Tell me what it is and when you need me.',
  closingCtaLabel: 'say hello',
  closingCtaHref: '/contact',
  metaDescription:
    'Websites, photos, video and AI tools from one person in north-east Victoria. Available for freelance and full-time work.',
  rows: [
    {
      name: 'all of it',
      line: 'the site and everything on it',
      body: "When one person does the lot, the photos are shot to fit the page, the page is built to carry the video, and there's one person to ask when something needs changing.\n\nThat suits a launch, a business without its own web or content people, or a team that needs someone who can do both.",
      tags: 'web, film, photography, ai',
      openByDefault: true,
    },
    {
      name: 'web',
      line: 'sites that are easy to run',
      body: 'I build sites in Next.js, Astro and Webflow, usually with a CMS behind them so whoever runs the site can change the words and pictures without calling me.\n\nI do the build, the launch and the changes that come after it.',
      tags: 'next.js, astro, payloadCMS, webflow',
      openByDefault: false,
    },
    {
      name: 'content',
      line: 'photos and video',
      body: "I shoot photos and video, edit both, and hand them over ready to use on a site, in an ad or on social.\n\nI'll travel for a shoot, and the edit is part of the job.",
      tags: 'film, photography, production',
      openByDefault: false,
    },
    {
      name: 'ai',
      line: 'tools for the repetitive parts',
      body: "I build AI tools and agents around a job that already exists: answering common questions, sorting enquiries, writing the first draft of something dull.\n\nI plug them into what's already there and keep an eye on them once they're running.",
      tags: 'ai, agents, automation',
      openByDefault: false,
    },
  ],
} as const

/** How Jamie works. Each line is a fact Jamie confirmed; don't add to it without asking. */
export const HOW_I_WORK = [
  { term: 'Hiring me', detail: 'Freelance or full-time.' },
  { term: 'Where', detail: 'North-east Victoria. Remote is fine.' },
  { term: 'Shoots', detail: "I'll travel for them." },
  { term: 'Handover', detail: 'Sites come with a CMS, so you can edit them yourself.' },
  { term: 'After launch', detail: 'I stay available for changes.' },
] as const

type Ref = number | { id: number } | null | undefined

function refId(ref: Ref): number | null {
  if (ref === null || ref === undefined) return null
  return typeof ref === 'object' ? ref.id : ref
}

/** Looks up which Project or Gallery item a still or clip belongs to. Projects win a tie. */
export function buildWorkIndex(projects: Project[], items: BoardItem[]): WorkIndex {
  const index: WorkIndex = { byMedia: new Map(), byVideo: new Map() }
  const add = (map: Map<number, WorkLink>, ref: Ref, work: WorkLink) => {
    const id = refId(ref)
    if (id !== null && !map.has(id)) map.set(id, work)
  }

  for (const project of projects) {
    const work: WorkLink = {
      href: `/projects/${project.slug}`,
      title: project.title.trim(),
      line: project.excerpt?.trim() || null,
      detail: project.techStack?.map((t) => t.name).join(', ') || null,
    }
    add(index.byMedia, project.heroImage, work)
    for (const slide of project.gallery ?? []) {
      add(index.byMedia, slide.image, work)
      add(index.byVideo, slide.muxVideo, work)
    }
  }

  for (const item of items) {
    const work: WorkLink = {
      href: `/gallery/${item.slug}`,
      title: item.title.trim(),
      line: item.context?.trim() || null,
      detail: null,
    }
    add(index.byVideo, item.video, work)
    add(index.byMedia, item.cover, work)
    for (const still of item.stills ?? []) add(index.byMedia, still.image, work)
  }

  return index
}

type ProofRow = NonNullable<NonNullable<Page['rows']>[number]['proof']>[number]

function toProofItem(row: ProofRow, index: number, works: WorkIndex): ProofItem | null {
  const id = row.id ?? `proof-${index}`

  if (row.slideType === 'mux') {
    const video = isMuxVideo(row.video) ? row.video : null
    const { playbackId, posterUrl } = getMuxPlayback(video)
    if (!video || !playbackId) return null
    const work = works.byVideo.get(video.id) ?? null
    const still = isMedia(row.poster) ? row.poster : null
    return {
      id,
      kind: 'video',
      still,
      posterUrl: posterUrl ?? null,
      gifUrl: boardVideoGifUrl(video),
      title: work?.title || still?.alt?.trim() || '',
      work,
    }
  }

  if (!isMedia(row.image)) return null
  const work = works.byMedia.get(row.image.id) ?? null
  return {
    id,
    kind: 'image',
    still: row.image,
    posterUrl: null,
    gifUrl: null,
    title: work?.title || row.image.alt?.trim() || '',
    work,
  }
}

function splitTags(value: string | null | undefined): string[] {
  return (value ?? '')
    .split(',')
    .map((t) => t.trim().replace(/^#/, ''))
    .filter(Boolean)
}

/** Rows from the page doc, or the built-in defaults when there is no page or no rows. */
export function getCapabilityRows(page: Page | null, works: WorkIndex): CapabilityRow[] {
  const fromAdmin = page?.rows ?? []

  const rows: CapabilityRow[] =
    fromAdmin.length > 0
      ? fromAdmin.map((row, i) => ({
          id: row.id ?? `row-${i}`,
          name: row.name,
          line: row.line ?? '',
          body: row.body ?? '',
          tags: splitTags(row.tags),
          open: Boolean(row.openByDefault),
          proof: (row.proof ?? [])
            .map((p, n) => toProofItem(p, n, works))
            .filter((p): p is ProofItem => p !== null),
        }))
      : WHAT_I_DO_DEFAULTS.rows.map((row, i) => ({
          id: `default-${i}`,
          name: row.name,
          line: row.line,
          body: row.body,
          tags: splitTags(row.tags),
          open: row.openByDefault,
          proof: [],
        }))

  if (rows.length > 0 && !rows.some((r) => r.open)) rows[0] = { ...rows[0], open: true }
  return rows
}
