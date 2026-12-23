import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { cache } from 'react'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import React from 'react'

import { ImageMedia } from '@/components/Media/ImageMedia'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { StatusDot } from '@/components/StatusDot'
import { Button } from '@/components/ui/button'
import { CapabilityIndex } from '@/components/whatIDo/CapabilityIndex'
import { ReelPlayer } from '@/components/whatIDo/ReelPlayer'
import { queryPublishedBoardItems } from '@/lib/board/fetch'
import { isMedia } from '@/lib/board/media'
import { isMuxVideo } from '@/lib/board/video'
import {
  buildWorkIndex,
  getCapabilityRows,
  HOW_I_WORK,
  WHAT_I_DO_DEFAULTS as D,
} from '@/lib/whatIDo'
import type { Page, Project, SiteSetting } from '@/payload-types'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { pageMeta } from '@/utilities/generateMeta'
import { getMuxPlayback } from '@/utilities/muxPlayback'

export const revalidate = 600

const queryWhatIDoPage = cache(async (): Promise<Page | null> => {
  const { isEnabled: draft } = await draftMode()
  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'pages',
    draft,
    depth: 1,
    limit: 1,
    // Skip access so the linked Mux videos populate (mux-video is admin-read only); the
    // published filter keeps drafts private.
    overrideAccess: true,
    pagination: false,
    where: {
      and: [
        { slug: { equals: D.slug } },
        ...(draft ? [] : [{ _status: { equals: 'published' as const } }]),
      ],
    },
  })

  return (result.docs[0] as Page | undefined) ?? null
})

const queryPublishedProjects = cache(async (): Promise<Project[]> => {
  const payload = await getPayload({ config: configPromise })
  const result = await payload.find({
    collection: 'projects',
    depth: 0,
    limit: 100,
    pagination: false,
    sort: 'order',
    where: { _status: { equals: 'published' } },
  })
  return result.docs
})

export async function generateMetadata(): Promise<Metadata> {
  const page = await queryWhatIDoPage()
  const title = page?.meta?.title?.trim() || `${page?.title || 'What I do'} — jamjam.dev`
  return pageMeta({
    path: '/what-i-do',
    title,
    description: page?.meta?.description?.trim() || D.metaDescription,
    imageTitle: 'What I do',
  })
}

export default async function WhatIDoPage() {
  const { isEnabled: draft } = await draftMode()
  const [page, projects, galleryItems, settings] = await Promise.all([
    queryWhatIDoPage(),
    queryPublishedProjects(),
    queryPublishedBoardItems(),
    getCachedGlobal('site-settings', 1)() as Promise<SiteSetting>,
  ])

  const title = page?.title?.trim() || D.title
  const lede = page?.lede?.trim() || D.lede
  const indexLabel = page?.indexLabel?.trim() || D.indexLabel
  const reelTag = page?.reelTag?.trim() || D.reelTag
  const reelCaption = page?.reelCaption?.trim() || D.reelCaption
  const closingHeadline = page?.closingHeadline?.trim() || D.closingHeadline
  const closingLine = page?.closingLine?.trim() || D.closingLine
  const closingCtaLabel = page?.closingCtaLabel?.trim() || D.closingCtaLabel
  const closingCtaHref = page?.closingCtaHref?.trim() || D.closingCtaHref

  const rows = getCapabilityRows(page, buildWorkIndex(projects, galleryItems))
  const reelVideo = isMuxVideo(page?.reelVideo) ? page.reelVideo : null
  const reelPoster = isMedia(page?.reelPoster) ? page.reelPoster : null
  const playback = getMuxPlayback(reelVideo)
  const hasReel = Boolean(playback.playbackId || reelPoster)
  const portrait = isMedia(settings.aboutPhoto) ? settings.aboutPhoto : null

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16">
      {draft ? <LivePreviewListener /> : null}
      <header className="mt-10 grid items-end gap-x-12 gap-y-10 md:mt-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div>
          <h1 className="text-balance text-[clamp(2.25rem,5vw,4rem)] font-black leading-[1.05] tracking-[-0.035em] text-text-heading motion-safe:animate-subtle-fade">
            {title}
          </h1>
          <p className="mt-5 max-w-xl text-pretty text-lg text-text-secondary md:text-xl">{lede}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Button href={closingCtaHref} variant="default" size="lg">
              <span aria-hidden className="text-text-prompt">
                $
              </span>{' '}
              {closingCtaLabel}
            </Button>
            <p className="flex items-center gap-x-1 font-mono text-sm text-accent">
              {settings.statusText}
              <StatusDot />
            </p>
          </div>
        </div>

        {hasReel ? (
          <figure className="overflow-hidden rounded-sm border border-border bg-card">
            <ReelPlayer
              playbackId={playback.playbackId}
              posterUrl={playback.posterUrl}
              poster={reelPoster}
              title={reelCaption}
            />
            <figcaption className="flex items-baseline justify-between gap-4 px-2.5 py-2 font-mono text-xs">
              <span className="shrink-0 text-text-prompt">{reelTag}</span>
              <span className="min-w-0 text-right text-text-muted">{reelCaption}</span>
            </figcaption>
          </figure>
        ) : process.env.NODE_ENV !== 'production' ? (
          <p className="rounded-sm border border-dashed border-border bg-card p-4 font-mono text-sm text-text-muted">
            dev placeholder: add the reel in Admin &rarr; Pages &rarr; What I do.
          </p>
        ) : null}
      </header>

      <section className="mt-16" aria-labelledby="capabilities-heading">
        <h2
          id="capabilities-heading"
          className="mb-4 font-mono text-xs font-normal text-text-muted lg:text-sm"
        >
          {indexLabel}
        </h2>
        <CapabilityIndex rows={rows} />
      </section>

      <div className="mt-20 grid gap-x-8 gap-y-14 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)_1.25rem]">
        <section aria-labelledby="about-heading">
          <div className="flex items-center gap-4">
            {portrait ? (
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-sm border border-border bg-divider">
                <ImageMedia
                  resource={portrait}
                  fill
                  pictureClassName="absolute inset-0 block h-full w-full"
                  imgClassName="h-full w-full object-cover object-top grayscale"
                  size="80px"
                  alt={portrait.alt || `Portrait of ${settings.name}`}
                />
              </div>
            ) : null}
            <h2 id="about-heading" className="text-2xl font-bold leading-tight text-text-heading">
              {settings.name}
            </h2>
          </div>
          <p className="mt-5 max-w-[60ch] text-pretty text-text-secondary">{settings.aboutBio}</p>
        </section>

        <section aria-labelledby="how-i-work-heading">
          <h2
            id="how-i-work-heading"
            className="text-2xl font-bold leading-tight text-text-heading"
          >
            How I work
          </h2>
          <dl className="mt-5 space-y-3">
            {HOW_I_WORK.map(({ term, detail }) => (
              <div key={term} className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-4">
                <dt className="text-text-muted">{term}</dt>
                <dd className="text-pretty text-text-primary">{detail}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <section className="mt-20 flex flex-wrap items-center justify-between gap-6 border-t border-border py-10">
        <div>
          <h2 className="text-[clamp(1.8rem,3.4vw,3rem)] font-black leading-[1.05] tracking-[-0.03em] text-text-heading">
            {closingHeadline}
          </h2>
          <p className="mt-2 text-text-secondary">{closingLine}</p>
          <a
            href={`mailto:${settings.email}`}
            className="mt-2 inline-block break-all text-primary underline-offset-4 hover:underline"
          >
            {settings.email}
          </a>
        </div>
        <Button href={closingCtaHref} variant="default" size="lg">
          <span aria-hidden className="text-text-prompt">
            $
          </span>{' '}
          {closingCtaLabel}
        </Button>
      </section>
    </div>
  )
}
