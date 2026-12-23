'use client'

import { Chip, ChipRow } from '@/components/ui/chip'
import { ProjectCard, type ProjectCardProject } from '@/components/ProjectCard'
import React, { useMemo, useState } from 'react'

function projectHasTag(project: ProjectCardProject, tagId: number): boolean {
  const tags = project.tags
  if (!tags?.length) return false
  return tags.some((t) => (typeof t === 'object' && t !== null ? t.id === tagId : t === tagId))
}

function deriveTagsFromProjects(projects: ProjectCardProject[]): { id: number; label: string }[] {
  const map = new Map<number, string>()
  for (const p of projects) {
    if (!p.tags) continue
    for (const t of p.tags) {
      if (typeof t === 'object' && t !== null && 'id' in t && typeof t.label === 'string') {
        map.set(t.id, t.label)
      }
    }
  }
  return [...map.entries()]
    .map(([id, label]) => ({ id, label }))
    .sort((a, b) => a.label.localeCompare(b.label))
}

export const ProjectsFilteredGrid: React.FC<{
  projects: ProjectCardProject[]
}> = ({ projects }) => {
  const tagOptions = useMemo(() => deriveTagsFromProjects(projects), [projects])
  const [selectedTagId, setSelectedTagId] = useState<number | null>(null)

  const filtered = useMemo(() => {
    if (selectedTagId === null) return projects
    return projects.filter((p) => projectHasTag(p, selectedTagId))
  }, [projects, selectedTagId])

  return (
    <>
      <ChipRow className="mb-4" role="group" aria-label="Filter by tag">
        <Chip
          selected={selectedTagId === null}
          count={projects.length}
          onClick={() => setSelectedTagId(null)}
        >
          all
        </Chip>
        {tagOptions.map((tag) => {
          const active = selectedTagId === tag.id
          return (
            <Chip
              key={tag.id}
              selected={active}
              count={projects.filter((item) => projectHasTag(item, tag.id)).length}
              onClick={() => setSelectedTagId(active ? null : tag.id)}
            >
              {tag.label}
            </Chip>
          )
        })}
      </ChipRow>
      <p className="mb-6 font-mono text-xs text-text-muted lg:text-sm">// projects + demos</p>
      {filtered.length === 0 ? (
        <p className="text-sm text-text-secondary">No projects with this tag.</p>
      ) : (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-4">
          {filtered.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      )}
    </>
  )
}
