import type { Metadata } from 'next'
import configPromise from '@payload-config'
import { About } from '@/components/About'
import { LatestPosts } from '@/components/LatestPosts'
import { HeroHeadline } from '@/components/home/HeroHeadline'
import { Rider } from '@/components/home/rider/Rider'
import { RIDER_TEXTURE, SKIP_SEEN_INTRO } from '@/components/home/rider/intro'
import { FeaturedWork } from '@/components/home/FeaturedWork'
import { Button } from '@/components/ui/button'
import type { SiteSetting } from '@/payload-types'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { pageMeta } from '@/utilities/generateMeta'
import { JsonLd } from '@/components/JsonLd'
import { jsonLdForWebsite } from '@/utilities/jsonLd'
import { queryFeaturedBoardItems } from '@/lib/board/fetch'
import { mixFeaturedWork } from '@/lib/featuredWork'
import { populateProjectGalleryMuxVideos } from '@/utilities/populateProjectGalleryMux'
import { getPayload } from 'payload'
import { preload } from 'react-dom'

export const revalidate = 600

export async function generateMetadata(): Promise<Metadata> {
  const siteSettings = (await getCachedGlobal('site-settings', 0)()) as SiteSetting
  const description =
    siteSettings.aboutBio?.trim() ||
    'Web developer, photographer and filmmaker in north-east Victoria. Sites, AI tools and footage, mostly for motorcycles and cars. Open to freelance and full-time.'

  return pageMeta({
    path: '/',
    title: 'jamjam.dev',
    description,
  })
}

export default async function HomePage() {
  preload(RIDER_TEXTURE, { as: 'image', type: 'image/webp', fetchPriority: 'high' })
  const payload = await getPayload({ config: configPromise })

  const [featuredProjects, latestPosts, siteSettings, featuredGalleryItems] = await Promise.all([
    payload.find({
      collection: 'projects',
      where: {
        _status: { equals: 'published' },
        featured: { equals: true },
      },
      sort: 'order',
      limit: 4,
      depth: 1,
    }),
    payload.find({
      collection: 'posts',
      where: {
        _status: { equals: 'published' },
      },
      sort: '-publishedAt',
      limit: 3,
      depth: 1,
      select: {
        title: true,
        slug: true,
        tags: true,
        publishedAt: true,
      },
    }),
    getCachedGlobal('site-settings', 1)() as Promise<SiteSetting>,
    queryFeaturedBoardItems(4),
  ])

  // Linked clips are admin-read only, so load them here for the hover previews.
  const projectsWithClips = await Promise.all(
    featuredProjects.docs.map(
      async (project) => (await populateProjectGalleryMuxVideos(project, payload, false)) ?? project,
    ),
  )
  const featuredWork = mixFeaturedWork(projectsWithClips, featuredGalleryItems)

  return (
    <div className="w-full max-w-7xl mx-auto px-4">
      <JsonLd data={jsonLdForWebsite(siteSettings)} />
      {/* Hero */}
      <section className="relative flex flex-col items-center pt-10 text-center lg:min-h-[min(820px,calc(100svh-5.5rem))] lg:items-start lg:justify-center lg:py-12 lg:text-left">
        <script dangerouslySetInnerHTML={{ __html: SKIP_SEEN_INTRO }} />
        <div className="hero-intro-text relative z-10">
          <HeroHeadline
            heroWeb={siteSettings.heroWeb}
            heroFilm={siteSettings.heroFilm}
            heroPhotos={siteSettings.heroPhotos}
          />
          {siteSettings.heroSubheading ? (
            <p className="mx-auto mt-5 max-w-xl text-balance text-lg text-text-secondary md:text-xl lg:mx-0">
              {siteSettings.heroSubheading}
            </p>
          ) : null}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <Button href="/contact" variant="default" size="lg">
              <span aria-hidden className="text-text-prompt">
                $
              </span>{' '}
              say hello
            </Button>
            <Button href="/what-i-do" variant="outline" size="lg" showArrow>
              what I do
            </Button>
          </div>
        </div>
        <Rider className="hero-intro-rider -mb-8 mt-8 w-[min(66vw,300px)] lg:absolute lg:-right-4 lg:bottom-0 min-[1400px]:-right-10 lg:m-0 lg:h-full lg:w-auto" />
      </section>

      <FeaturedWork items={featuredWork} />

      <LatestPosts posts={latestPosts.docs} totalDocs={latestPosts.totalDocs} />

      <About
        name={siteSettings.name}
        aboutSectionLabel={siteSettings.aboutSectionLabel}
        aboutHeadline={siteSettings.aboutHeadline}
        aboutBio={siteSettings.aboutBio}
        aboutPhoto={siteSettings.aboutPhoto}
        statusText={siteSettings.statusText}
        email={siteSettings.email}
      />
    </div>
  )
}
