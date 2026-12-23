import Link from 'next/link'
import React from 'react'

import { TileHoverPreview } from '@/components/board/TileHoverPreview'
import { ImageMedia } from '@/components/Media/ImageMedia'
import { Button } from '@/components/ui/button'
import type { FeaturedWorkItem } from '@/lib/featuredWork'
import { cn } from '@/utilities/ui'

/** Wide then narrow, narrow then wide. An odd last item takes the full row. */
function spanFor(count: number, index: number): string {
  if (index === count - 1 && count % 2 === 1) return 'md:col-span-12'
  return index % 4 === 0 || index % 4 === 3 ? 'md:col-span-7' : 'md:col-span-5'
}

function WorkTile({
  item,
  className,
  priority,
}: {
  item: FeaturedWorkItem
  className?: string
  priority: boolean
}) {
  return (
    <Link
      href={item.href}
      className={cn(
        'group block rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent',
        className,
      )}
    >
      <TileHoverPreview
        gifUrl={item.gifUrl}
        className="aspect-[4/3] overflow-hidden rounded-sm border border-border bg-divider md:aspect-auto md:h-[clamp(260px,32vw,440px)]"
      >
        {item.still ? (
          <ImageMedia
            resource={item.still}
            fill
            pictureClassName="absolute inset-0 block h-full w-full"
            imgClassName="h-full w-full object-cover"
            size="(min-width: 768px) 58vw, 100vw"
            priority={priority}
            alt=""
          />
        ) : null}
        {item.duration ? (
          <span className="pointer-events-none absolute bottom-2 right-2 z-10 rounded-sm bg-black/65 px-1.5 py-0.5 font-mono text-[11px] text-white tabular-nums">
            {item.duration}
          </span>
        ) : null}
      </TileHoverPreview>
      <div className="mt-3 flex items-baseline justify-between gap-4">
        <h3 className="text-pretty text-xl font-bold leading-snug text-text-heading underline-offset-4 group-hover:underline md:text-2xl">
          {item.title}
        </h3>
        <span className="shrink-0 font-mono text-xs text-text-prompt">
          {item.tag}
          {item.inProgress ? <span className="text-text-muted"> in progress</span> : null}
        </span>
      </div>
      {item.line ? (
        <p className="mt-1 line-clamp-2 max-w-[60ch] text-pretty text-text-secondary">
          {item.line}
        </p>
      ) : null}
    </Link>
  )
}

export function FeaturedWork({ items }: { items: FeaturedWorkItem[] }) {
  if (items.length === 0) {
    if (process.env.NODE_ENV === 'production') return null
    return (
      <section className="py-2 lg:py-8">
        <p className="mb-6 font-mono text-xs text-text-muted lg:text-sm">// featured work</p>
        <p className="rounded-sm border border-dashed border-border bg-card p-4 font-mono text-sm text-text-muted">
          dev placeholder: tick &quot;featured&quot; on Projects and Gallery items in the admin to
          fill this.
        </p>
      </section>
    )
  }

  return (
    <section className="py-2 lg:py-8" aria-labelledby="featured-work-heading">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2
          id="featured-work-heading"
          className="font-mono text-xs font-normal text-text-muted lg:text-sm"
        >
          // featured work
        </h2>
        <div className="flex gap-2">
          <Button href="/projects" variant="outline" size="default">
            projects
          </Button>
          <Button href="/gallery" variant="outline" size="default">
            gallery
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-x-4 gap-y-10 md:grid-cols-12 md:gap-y-12">
        {items.map((item, index) => (
          <WorkTile
            key={item.id}
            item={item}
            className={spanFor(items.length, index)}
            priority={index === 0}
          />
        ))}
      </div>
    </section>
  )
}
