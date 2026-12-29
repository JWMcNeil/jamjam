import type { BoardItem, MuxVideo } from '@/payload-types'

export function isMuxVideo(value: unknown): value is MuxVideo {
  return Boolean(value && typeof value === 'object' && 'playbackOptions' in value)
}

export function boardVideo(item: Pick<BoardItem, 'kind' | 'video'>): MuxVideo | null {
  if (item.kind !== 'video') return null
  return isMuxVideo(item.video) ? item.video : null
}

export function boardVideoGifUrl(video: MuxVideo | null): string | null {
  const option = video?.playbackOptions?.find((o) => o?.gifUrl)
  return option?.gifUrl ? sharpPreview(option.gifUrl) : null
}

/**
 * Mux animated previews are 320px wide unless asked, which looks blurry in a tile. Ask for the
 * 640px maximum, as WebP to keep the file small. Signed URLs are left alone: their size is in
 * the token.
 */
function sharpPreview(gifUrl: string): string {
  const url = new URL(gifUrl)
  if (url.hostname !== 'image.mux.com' || url.searchParams.has('token')) return gifUrl
  url.pathname = url.pathname.replace(/\.gif$/, '.webp')
  url.searchParams.set('width', '640')
  return url.toString()
}

/** 72 -> "1:12", 8 -> "0:08". */
export function formatDuration(seconds: number | null | undefined): string | null {
  if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds <= 0) return null
  const total = Math.round(seconds)
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${String(s).padStart(2, '0')}`
}
