import React from 'react'

import { EditTimeline } from '@/components/home/EditTimeline'
import { Button } from '@/components/ui/button'
import type { FeaturedWorkItem } from '@/lib/featuredWork'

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
      <EditTimeline items={items} />
    </section>
  )
}
