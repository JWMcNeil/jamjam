import type { Project } from '@/payload-types'

import { projectLifecycleBadgeLabel } from '@/utilities/projectLabels'
import { cn } from '@/utilities/ui'

const dotClasses: Record<Project['lifecycle'], string> = {
  live: 'bg-accent-dot',
  'in-progress': 'bg-warning',
  archived: 'border border-text-secondary',
}

/** A status reports a project's state: a dot and a word, never a box. */
export function Status({
  lifecycle,
  className,
}: {
  lifecycle: Project['lifecycle']
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap font-mono text-xs text-text-secondary',
        className,
      )}
    >
      <span aria-hidden className={cn('size-[7px] rounded-full', dotClasses[lifecycle])} />
      {projectLifecycleBadgeLabel[lifecycle]}
    </span>
  )
}
