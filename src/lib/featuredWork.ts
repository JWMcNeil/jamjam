import { boardKindHash } from '@/lib/board/labels'
import { boardCover, isMedia } from '@/lib/board/media'
import { isPublicBoardKind } from '@/lib/board/query'
import { boardVideo, boardVideoGifUrl, formatDuration, isMuxVideo } from '@/lib/board/video'
import type { BoardItem, Media, Project } from '@/payload-types'

export type FeaturedWorkItem = {
  id: string
  href: string
  title: string
  /** One line on what Jamie did: a Project's excerpt, or a Gallery item's context. */
  line: string | null
  tag: string
  still: Media | null
  /** Animated preview shown on hover. */
  gifUrl: string | null
  duration: string | null
  inProgress: boolean
}

function fromProject(project: Project): FeaturedWorkItem {
  const clip = project.gallery?.map((row) => row?.muxVideo).find(isMuxVideo) ?? null
  return {
    id: `project-${project.id}`,
    href: `/projects/${project.slug}`,
    title: project.title,
    line: project.excerpt?.trim() || null,
    tag: '#web',
    still: isMedia(project.heroImage) ? project.heroImage : null,
    gifUrl: boardVideoGifUrl(clip),
    duration: null,
    inProgress: project.lifecycle === 'in-progress',
  }
}

function fromGalleryItem(item: BoardItem): FeaturedWorkItem {
  const video = boardVideo(item)
  return {
    id: `gallery-${item.id}`,
    href: `/gallery/${item.slug}`,
    title: item.title,
    line: item.context?.trim() || null,
    tag: isPublicBoardKind(item.kind) ? boardKindHash[item.kind] : `#${item.kind}`,
    still: boardCover(item),
    gifUrl: boardVideoGifUrl(video),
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
