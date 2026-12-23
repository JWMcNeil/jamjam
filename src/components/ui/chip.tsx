import { cn } from '@/utilities/ui'
import { Check } from 'lucide-react'
import * as React from 'react'

/** A chip filters or selects: a pill that stays filled while it is on. */
export function Chip({
  selected,
  count,
  icon,
  size = 'default',
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  selected: boolean
  count?: number
  /** Choice chips show this until picked, then a tick. */
  icon?: React.ReactNode
  size?: 'default' | 'choice'
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        'group relative inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border px-3 font-mono text-[13px] transition-colors after:absolute after:-inset-x-0.5 after:-inset-y-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        size === 'choice' ? 'h-9' : 'h-7',
        selected
          ? 'border-text-heading bg-text-heading text-page'
          : 'border-border text-text-secondary hover:border-grey-350 hover:text-text-heading',
        className,
      )}
      {...props}
    >
      {size === 'choice' ? (
        selected ? (
          <Check aria-hidden className="size-3.5" strokeWidth={2.5} />
        ) : (
          icon
        )
      ) : null}
      {children}
      {count === undefined ? null : (
        <span className={cn('text-[11px]', selected ? 'text-grey-250' : 'text-text-muted')}>
          {count}
        </span>
      )}
    </button>
  )
}

/** One scrolling row on phones, wrapping from `md` up. */
export function ChipRow({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        '-mx-1 flex gap-2 overflow-x-auto px-1 py-2 [scrollbar-width:none] md:flex-wrap md:overflow-visible',
        className,
      )}
      {...props}
    />
  )
}
