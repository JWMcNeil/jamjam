import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
  Plugin,
} from 'payload'

import { revalidatePath } from 'next/cache'

/**
 * Pages are static and only rebuilt weekly on their own, so editing any of these has to refresh
 * them. The content shows up across pages (a project is on the home page, /projects, /what-i-do and
 * the previous project's "next" link), so every page is refreshed rather than tracking each use.
 * `hearts` is left out: the browser fetches the live count.
 */
const COLLECTIONS = [
  'board-items',
  'lab',
  'media',
  'mux-video',
  'pages',
  'posts',
  'projects',
  'tags',
]
const GLOBALS = ['footer', 'header', 'site-settings']

function revalidateSite() {
  try {
    revalidatePath('/', 'layout')
  } catch {
    // Outside a Next request (scripts, tests) there is no page cache to refresh.
  }
}

const afterChange: CollectionAfterChangeHook = ({ doc, previousDoc, req: { context } }) => {
  const draftOnly = doc?._status === 'draft' && previousDoc?._status !== 'published'
  if (!context.disableRevalidate && !draftOnly) revalidateSite()
  return doc
}

const afterDelete: CollectionAfterDeleteHook = ({ doc, req: { context } }) => {
  if (!context.disableRevalidate) revalidateSite()
  return doc
}

const afterGlobalChange: GlobalAfterChangeHook = ({ doc, req: { context } }) => {
  if (!context.disableRevalidate) revalidateSite()
  return doc
}

/** Must run after the plugins that add collections (Mux). */
export const revalidateSitePlugin: Plugin = (config) => ({
  ...config,
  collections: config.collections?.map((collection) =>
    COLLECTIONS.includes(collection.slug)
      ? {
          ...collection,
          hooks: {
            ...collection.hooks,
            afterChange: [...(collection.hooks?.afterChange ?? []), afterChange],
            afterDelete: [...(collection.hooks?.afterDelete ?? []), afterDelete],
          },
        }
      : collection,
  ),
  globals: config.globals?.map((global) =>
    GLOBALS.includes(global.slug)
      ? {
          ...global,
          hooks: {
            ...global.hooks,
            afterChange: [...(global.hooks?.afterChange ?? []), afterGlobalChange],
          },
        }
      : global,
  ),
})
