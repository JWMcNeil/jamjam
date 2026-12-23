/**
 * Contact wiring:
 * - Forms: title must be exactly `Contact` (see getCachedContactForm).
 * - Field order recommended: select (what it's about), text (name), email, textarea (message).
 * - Selects with five options or fewer show as buttons, so every choice is visible.
 * - Set name + email blocks to width 50% in the CMS for a two-column row.
 * - Submit label e.g. `send message` — shell adds `$` and `->` via TerminalButton.
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import type { Form as FormType } from '@payloadcms/plugin-form-builder/types'
import type { Footer, SiteSetting } from '@/payload-types'

import { FormBlock } from '@/components/blocks/Form/Component'
import { CopyEmailButton } from '@/components/contact/CopyEmailButton'
import { StatusDot } from '@/components/StatusDot'
import React from 'react'

import { getCachedContactForm } from '@/utilities/getContactForm'
import { pageMeta } from '@/utilities/generateMeta'
import { getCachedGlobal } from '@/utilities/getGlobals'

export const dynamic = 'force-static'
export const revalidate = 600

export default async function ContactPage() {
  const getSiteSettings = getCachedGlobal('site-settings', 0)
  const [siteSettingsRaw, contactForm, footerRaw] = await Promise.all([
    getSiteSettings(),
    getCachedContactForm(),
    getCachedGlobal('footer', 1)(),
  ])
  const siteSettings = siteSettingsRaw as SiteSetting

  if (!contactForm) {
    notFound()
  }

  const contactHeadline =
    siteSettings.contactHeadline ?? 'Reach out about a project or role.'
  const contactIntro =
    siteSettings.contactIntro ??
    'Freelance builds, full-time roles, and one-off questions all start here. Use the form or email me directly; I read every message.'
  const contactResponseTime =
    siteSettings.contactResponseTime ?? 'Usually within one business day'
  const { email, location, statusText } = siteSettings
  const footer = footerRaw as Footer
  const profiles = [
    { label: 'LinkedIn', url: footer?.linkedinUrl?.trim() },
    { label: 'GitHub', url: footer?.githubUrl?.trim() },
  ].filter((profile) => profile.url)

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 pt-10 md:pt-14">
      <h1 className="max-w-4xl text-balance text-[clamp(2.25rem,5vw,4.5rem)] font-black leading-[1.05] tracking-[-0.035em] text-text-heading">
        {contactHeadline}
      </h1>
      <p className="mt-5 max-w-2xl text-pretty text-lg text-text-secondary">{contactIntro}</p>

      <div className="mt-12 grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-20">
        <FormBlock
          enableIntro={false}
          form={contactForm as unknown as FormType}
          variant="contact"
        />

        <aside className="border-t border-border pt-8 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
          <h2 className="text-xl font-bold text-text-heading">Prefer email?</h2>
          <a
            className="mt-2 block break-words text-lg text-primary underline-offset-4 hover:underline"
            href={`mailto:${email}`}
          >
            {email}
          </a>
          <div className="mt-4">
            <CopyEmailButton email={email} />
          </div>

          <dl className="mt-10 space-y-5 text-text-secondary">
            <div>
              <dt className="text-sm text-text-dim">Reply time</dt>
              <dd>{contactResponseTime}</dd>
            </div>
            <div>
              <dt className="text-sm text-text-dim">Based in</dt>
              <dd>{location}</dd>
            </div>
            <div>
              <dt className="text-sm text-text-dim">Status</dt>
              <dd className="flex items-center gap-2">
                {statusText}
                <StatusDot />
              </dd>
            </div>
            {profiles.length > 0 ? (
              <div>
                <dt className="text-sm text-text-dim">Elsewhere</dt>
                <dd className="flex gap-5">
                  {profiles.map(({ label, url }) => (
                    <a
                      key={label}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary underline-offset-4 hover:underline"
                    >
                      {label}
                    </a>
                  ))}
                </dd>
              </div>
            ) : null}
          </dl>
          <p className="mt-10 text-sm text-text-dim">
            No mailing lists. I reply personally, not with auto-responders.
          </p>
        </aside>
      </div>
    </div>
  )
}

export async function generateMetadata(): Promise<Metadata> {
  const description =
    'Contact Jamie for freelance web development, full-time roles, or questions about web and AI work.'

  return pageMeta({
    path: '/contact',
    title: 'Contact — jamjam.dev',
    description,
    imageTitle: 'Contact',
    imageType: 'contact',
  })
}
