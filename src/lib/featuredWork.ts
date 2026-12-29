import { boardKindHash } from '@/lib/board/labels'
import { boardCarouselStills, boardCover, isMedia } from '@/lib/board/media'
import { isPublicBoardKind } from '@/lib/board/query'
import { boardVideo, formatDuration, isMuxVideo } from '@/lib/board/video'
import { getMuxPlayback } from '@/utilities/muxPlayback'
import type { BoardItem, Media, Project } from '@/payload-types'

export type FeaturedWorkItem = {
  id: string
  href: string
  title: string
  /** One line on what Jamie did: a Project's excerpt, or a Gallery item's context. */
  line: string | null
  tag: string
  /** How the viewer treats the item as it is scrubbed. */
  medium: 'web' | 'film' | 'still'
  still: Media | null
  /** Short label on the item's clip in the timeline. */
  label: string
  /** Pictures a scrub flips through. A Gallery set has several; everything else has one. */
  frames: Media[]
  /** The clip, streamed muted while the item is in the viewer. */
  playbackId: string | null
  duration: string | null
  inProgress: boolean
}

const MAX_FRAMES = 5

/** "Where in a clip" helpers for the timeline: x is 0..1 across the whole track. */
export function scrubPosition(x: number, count: number): { index: number; progress: number } {
  const at = Math.min(Math.max(x, 0), 1) * count
  const index = Math.min(Math.floor(at), Math.max(count - 1, 0))
  return { index, progress: Math.min(at - index, 1) }
}

export function frameAt(progress: number, frames: number): number {
  return Math.max(0, Math.min(Math.floor(progress * frames), frames - 1))
}

function fromProject(project: Project): FeaturedWorkItem {
  const clip = project.gallery?.map((row) => row?.muxVideo).find(isMuxVideo) ?? null
  const still = isMedia(project.heroImage) ? project.heroImage : null
  return {
    id: `project-${project.id}`,
    href: `/projects/${project.slug}`,
    title: project.title,
    line: project.excerpt?.trim() || null,
    tag: '#web',
    medium: 'web',
    still,
    label: project.title,
    frames: still ? [still] : [],
    playbackId: getMuxPlayback(clip).playbackId,
    duration: null,
    inProgress: project.lifecycle === 'in-progress',
  }
}

function fromGalleryItem(item: BoardItem): FeaturedWorkItem {
  const video = boardVideo(item)
  const still = boardCover(item)
  const frames = item.kind === 'video' ? (still ? [still] : []) : boardCarouselStills(item)
  return {
    id: `gallery-${item.id}`,
    href: `/gallery/${item.slug}`,
    title: item.title,
    line: item.context?.trim() || null,
    tag: isPublicBoardKind(item.kind) ? boardKindHash[item.kind] : `#${item.kind}`,
    medium: item.kind === 'video' ? 'film' : 'still',
    still,
    label: item.title,
    frames: frames.slice(0, MAX_FRAMES),
    playbackId: getMuxPlayback(video).playbackId,
    duration: formatDuration(video?.duration),
    inProgress: false,
  }
}

/**
 * Alternates Projects and Gallery items so neither body of work reads as an aside.
 * When one list runs out, the other fills the remaining places.
 */
export function mixFeaturedWork(
  projects: Project[],
  galleryItems: BoardItem[],
  limit = 4,
): FeaturedWorkItem[] {
  const mixed: FeaturedWorkItem[] = []
  for (let i = 0; i < Math.max(projects.length, galleryItems.length); i++) {
    if (projects[i]) mixed.push(fromProject(projects[i]))
    if (galleryItems[i]) mixed.push(fromGalleryItem(galleryItems[i]))
  }
  return mixed.slice(0, limit)
}
