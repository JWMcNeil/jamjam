'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import React, { useEffect, useRef, useState } from 'react'

import { ImageMedia } from '@/components/Media/ImageMedia'
import { frameAt, scrubPosition, type FeaturedWorkItem } from '@/lib/featuredWork'
import { cn } from '@/utilities/ui'

const MuxPlayer = dynamic(() => import('@mux/mux-player-react'), { ssr: false })

/** Length the timecode counts to across the whole track. */
const TIMELINE_SECONDS = 40
const KEY_STEP = 0.2

/**
 * Featured work as a video edit: one viewer, and a timeline underneath to scrub. Scrubbing a
 * website scrolls it, a photo set flips through its pictures and a film plays. Each clip is also
 * a plain link, so the work is reachable without scrubbing.
 */
export function EditTimeline({ items }: { items: FeaturedWorkItem[] }) {
  // Position along the track: 0 is the start of the first clip, 1 the end of the last.
  const [x, setX] = useState(0)
  const [reducedMotion, setReducedMotion] = useState(true)
  const track = useRef<HTMLDivElement>(null)
  const dragFrom = useRef<number | null>(null)
  const dragged = useRef(false)

  const { index, progress } = scrubPosition(x, items.length)
  const current = items[index]
  // Pictures are only requested once their clip has been in the viewer.
  const [seen, setSeen] = useState(() => new Set([0]))
  if (!seen.has(index)) setSeen(new Set(seen).add(index))

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  const scrubTo = (clientX: number) => {
    const box = track.current?.getBoundingClientRect()
    if (box?.width) setX(Math.min(Math.max((clientX - box.left) / box.width, 0), 0.9999))
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    const step = (event.key === 'ArrowRight' ? KEY_STEP : -KEY_STEP) / items.length
    setX((from) => Math.min(Math.max(from + step, 0), 0.9999))
  }

  const seconds = Math.round(x * TIMELINE_SECONDS)

  return (
    <div>
      <Link
        href={current.href}
        className="group relative block h-[400px] overflow-hidden rounded-t-sm border border-border bg-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent md:h-[clamp(400px,38vw,500px)]"
      >
        {items.map((item, i) => {
          if (!seen.has(i)) return null
          const shown = i === index ? frameAt(progress, item.frames.length) : 0
          return item.frames.map((frame, f) => (
            <div
              key={`${item.id}-${f}`}
              className={cn('absolute inset-0', i === index && f === shown ? '' : 'invisible')}
              style={
                {
                  '--pan': item.medium === 'web' && i === index ? `${progress * 100}%` : '50%',
                  transform:
                    item.medium === 'film' && i === index && !reducedMotion
                      ? `scale(${1 + progress * 0.15})`
                      : undefined,
                } as React.CSSProperties
              }
            >
              <ImageMedia
                resource={frame}
                fill
                imgClassName="object-cover object-[50%_var(--pan)]"
                size="(min-width: 1280px) 1216px, 100vw"
                priority={i === 0 && f === 0}
                loading="eager"
                alt=""
              />
            </div>
          ))
        })}
        {current.playbackId && !reducedMotion ? (
          <MuxPlayer
            key={current.playbackId}
            playbackId={current.playbackId}
            streamType="on-demand"
            autoPlay="muted"
            muted
            loop
            playsInline
            // Start sharp: a short clip is over before adaptive streaming would step up.
            minResolution="720p"
            renditionOrder="desc"
            disableCookies
            title={current.title}
            aria-hidden
            className="pointer-events-none absolute inset-0 h-full w-full"
            style={{ '--controls': 'none', '--media-object-fit': 'cover' }}
          />
        ) : null}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/65 to-transparent px-4 pb-4 pt-20 md:px-6 md:pb-5">
          <h3 className="max-w-[18ch] text-balance text-2xl font-black leading-[1.1] text-white underline-offset-4 group-hover:underline md:text-5xl">
            {current.title}
          </h3>
          {current.line ? (
            <p className="mt-2 line-clamp-2 max-w-[60ch] text-pretty text-sm text-grey-850 md:text-base">
              {current.line}
            </p>
          ) : null}
          <p className="mt-1 font-mono text-xs text-grey-700">
            {current.tag}
            {current.inProgress ? ' in progress' : ''}
            {current.duration ? ` ${current.duration}` : ''}
          </p>
        </div>
      </Link>

      <div className="rounded-b-sm border border-t-0 border-border bg-card p-2">
        <div
          ref={track}
          className="relative cursor-ew-resize touch-pan-y select-none"
          onPointerDown={(event) => {
            dragFrom.current = event.clientX
            dragged.current = false
          }}
          onPointerMove={(event) => {
            if (event.pointerType === 'mouse') return scrubTo(event.clientX)
            if (dragFrom.current === null) return
            if (Math.abs(event.clientX - dragFrom.current) > 6) dragged.current = true
            if (dragged.current) scrubTo(event.clientX)
          }}
          onPointerUp={() => (dragFrom.current = null)}
          onPointerCancel={() => (dragFrom.current = null)}
        >
          <ol className="flex h-12 gap-[3px] md:h-16">
            {items.map((item, i) => (
              <li key={item.id} className="min-w-0 flex-1">
                <Link
                  href={item.href}
                  draggable={false}
                  onKeyDown={onKeyDown}
                  onFocus={(event) => {
                    if (event.currentTarget.matches(':focus-visible') && i !== index) {
                      setX(i / items.length)
                    }
                  }}
                  onClick={(event) => {
                    // A drag is a scrub, and a first tap only brings the clip into the viewer.
                    const firstTap =
                      i !== index &&
                      !window.matchMedia('(hover: hover)').matches &&
                      event.detail > 0
                    if (dragged.current || firstTap) event.preventDefault()
                    if (firstTap && !dragged.current) setX(i / items.length)
                  }}
                  className={cn(
                    'relative flex h-full overflow-hidden rounded-sm border-2 focus-visible:outline-2 focus-visible:outline-accent',
                    i === index ? 'border-text-heading' : 'border-transparent opacity-45',
                  )}
                >
                  {/* The same picture repeated, like frames along a clip. */}
                  {[0, 1, 2].map((tile) => (
                    <span key={tile} className="relative h-full min-w-0 flex-1" aria-hidden>
                      {item.still ? (
                        <ImageMedia
                          resource={item.still}
                          fill
                          imgClassName="pointer-events-none object-cover"
                          size="120px"
                          alt=""
                        />
                      ) : null}
                    </span>
                  ))}
                  <span className="sr-only md:not-sr-only md:absolute md:bottom-1 md:left-1 md:max-w-[calc(100%-0.5rem)] md:truncate md:rounded-sm md:bg-black/70 md:px-1.5 md:font-mono md:text-[11px] md:text-white">
                    {item.label}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
          <span
            aria-hidden
            className="pointer-events-none absolute -bottom-1 -top-1 w-0.5 -translate-x-1/2 bg-primary"
            style={{ left: `${x * 100}%` }}
          >
            <span className="absolute -left-[5px] -top-0.5 border-x-[6px] border-t-8 border-x-transparent border-t-primary" />
          </span>
        </div>
      </div>
      <div
        className="mt-2 flex justify-between font-mono text-xs text-text-muted tabular-nums"
        aria-hidden
      >
        <span>00:{String(seconds).padStart(2, '0')}</span>
        <span>drag or hover to scrub</span>
      </div>
    </div>
  )
}
