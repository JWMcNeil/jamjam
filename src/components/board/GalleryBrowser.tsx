'use client'

import { Chip, ChipRow } from '@/components/ui/chip'
import { useMemo, useState } from 'react'

import type { BoardItem } from '@/payload-types'

import { boardKindHash, gallerySubjectLabel } from '@/lib/board/labels'
import { isPublicBoardKind } from '@/lib/board/query'

import { BoardGrid } from './BoardGrid'

type Filter = { type: 'kind' | 'subject'; value: string } | null

function matches(item: BoardItem, filter: NonNullable<Filter>): boolean {
  return filter.type === 'kind'
    ? item.kind === filter.value
    : (item.subjects ?? []).includes(filter.value as never)
}

export function GalleryBrowser({ items }: { items: BoardItem[] }) {
  const [filter, setFilter] = useState<Filter>(null)

  const kinds = useMemo(
    () => [...new Set(items.map((i) => i.kind))].filter(isPublicBoardKind),
    [items],
  )
  const subjects = useMemo(
    () => [...new Set(items.flatMap((i) => i.subjects ?? []))],
    [items],
  )

  const visible = useMemo(() => {
    return filter ? items.filter((item) => matches(item, filter)) : items
  }, [items, filter])

  const chips: { type: 'kind' | 'subject'; value: string; label: string }[] = [
    ...kinds.map((k) => ({ type: 'kind' as const, value: k, label: boardKindHash[k] })),
    ...subjects.map((s) => ({
      type: 'subject' as const,
      value: s,
      label: gallerySubjectLabel[s] ?? `#${s}`,
    })),
  ]

  return (
    <>
      <p className="mb-4 font-mono text-sm text-text-muted">
        {visible.length} {visible.length === 1 ? 'item' : 'items'}
      </p>
      {chips.length > 1 ? (
        <ChipRow className="mb-6" role="group" aria-label="Filter gallery">
          <Chip selected={filter === null} count={items.length} onClick={() => setFilter(null)}>
            all
          </Chip>
          {chips.map((chip) => {
            const active = filter?.type === chip.type && filter.value === chip.value
            return (
              <Chip
                key={`${chip.type}-${chip.value}`}
                selected={active}
                count={items.filter((item) => matches(item, chip)).length}
                onClick={() => setFilter(active ? null : { type: chip.type, value: chip.value })}
              >
                {chip.label.replace(/^#/, '')}
              </Chip>
            )
          })}
        </ChipRow>
      ) : (
        <div className="mb-8" />
      )}
      <BoardGrid items={visible} />
    </>
  )
}
