'use client'

import Link from 'next/link'
import { ChevronDownIcon } from '@heroicons/react/24/outline'
import { useState } from 'react'

import { TileHoverPreview } from '@/components/board/TileHoverPreview'
import { ImageMedia } from '@/components/Media/ImageMedia'
import type { CapabilityRow, ProofItem } from '@/lib/whatIDo'
import { cn } from '@/utilities/ui'

/** One piece of real work: a small still, what it is, and a link when it has its own page. */
function ProofEntry({ item }: { item: ProofItem }) {
  const content = (
    <>
      <TileHoverPreview
        gifUrl={item.gifUrl}
        className="aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-sm border border-border bg-divider sm:w-32"
      >
        {item.still ? (
          <ImageMedia
            resource={item.still}
            fill
            pictureClassName="absolute inset-0 block h-full w-full"
            imgClassName="h-full w-full object-cover object-top"
            size="128px"
            alt=""
          />
        ) : item.posterUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.posterUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : null}
      </TileHoverPreview>
      <span className="min-w-0">
        <span
          className={cn(
            'block text-pretty font-sans font-bold leading-snug text-text-heading',
            item.work && 'underline-offset-4 group-hover:underline',
          )}
        >
          {item.title}
        </span>
        {item.work?.line ? (
          <span className="mt-1 line-clamp-2 block text-pretty text-sm text-text-secondary">
            {item.work.line}
          </span>
        ) : null}
        {item.work?.detail ? (
          <span className="mt-1.5 block font-mono text-xs text-text-muted">{item.work.detail}</span>
        ) : null}
      </span>
    </>
  )

  if (!item.work) return <div className="flex items-start gap-4">{content}</div>

  return (
    <Link
      href={item.work.href}
      className="group flex items-start gap-4 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
    >
      {content}
    </Link>
  )
}

/**
 * Index of what Jamie does, one row open at a time. An open row explains the work on the left and
 * lists real examples on the right. Closed panels are inert, so their links stay out of tab order.
 */
export function CapabilityIndex({ rows }: { rows: CapabilityRow[] }) {
  const [openId, setOpenId] = useState<string | null>(rows.find((r) => r.open)?.id ?? null)

  return (
    <ul className="border-t border-border">
      {rows.map((row) => {
        const isOpen = row.id === openId
        const panelId = `capability-${row.id}`
        const headingId = `${panelId}-heading`
        return (
          <li key={row.id} className="border-b border-border">
            <h3>
              <button
                type="button"
                id={headingId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId(isOpen ? null : row.id)}
                className="group grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_1.25rem] items-center gap-x-8 py-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)_1.25rem]"
              >
                <span className="text-[clamp(1.8rem,3.4vw,2.75rem)] font-black leading-none tracking-[-0.03em] text-text-heading transition-colors group-hover:text-white">
                  {row.name}
                </span>
                <span className="col-start-1 row-start-2 mt-2 text-text-secondary md:col-start-2 md:row-start-1 md:mt-0 md:text-lg">
                  {row.line}
                </span>
                <ChevronDownIcon
                  aria-hidden
                  className={cn(
                    'col-start-2 row-start-1 h-5 w-5 text-text-muted transition-transform duration-200 ease-out group-hover:text-text-heading motion-reduce:transition-none md:col-start-3',
                    isOpen && 'rotate-180',
                  )}
                />
              </button>
            </h3>

            <div
              id={panelId}
              role="region"
              aria-labelledby={headingId}
              inert={!isOpen}
              className={cn(
                'grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none',
                isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
              )}
            >
              <div className="-mx-2 overflow-hidden px-2">
                <div className="grid gap-x-8 gap-y-8 pb-10 pt-2 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)_1.25rem]">
                  <div className="max-w-[60ch]">
                    {row.body
                      .split(/\n\s*\n/)
                      .filter(Boolean)
                      .map((paragraph, i) => (
                        <p key={i} className="mt-4 text-pretty text-text-primary first:mt-0">
                          {paragraph}
                        </p>
                      ))}
                    {row.tags.length > 0 ? (
                      <p className="mt-5 font-mono text-xs leading-relaxed text-text-muted">
                        {row.tags.map((t) => `#${t}`).join(' ')}
                      </p>
                    ) : null}
                  </div>
                  {row.proof.length > 0 ? (
                    <ul className="space-y-5">
                      {row.proof.map((item) => (
                        <li key={item.id}>
                          <ProofEntry item={item} />
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
