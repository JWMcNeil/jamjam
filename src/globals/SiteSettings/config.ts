import type { Field, GlobalConfig } from 'payload'
import {
  FixedToolbarFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { revalidateSiteSettings } from './hooks/revalidateSiteSettings'


const heroChipFields = (label: string): Field[] => [
  {
    name: 'image',
    type: 'upload',
    relationTo: 'media',
    admin: {
      description: `${label} chip still. Shown by default and used as the fallback. Crop wide (about 2.3:1).`,
    },
  },
  {
    name: 'video',
    type: 'relationship',
    relationTo: 'mux-video',
    admin: {
      description:
        'Optional short, silent Mux clip (3-4s). Plays as a looping preview on hover, and automatically on touch devices.',
    },
  },
]

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Identity',
  access: {
    read: () => true,
  },
  admin: {
    group: 'Site',
    description:
      'Name, contact, and status under General; optional home intro under Home; about card under About.',
  },
  hooks: {
    afterChange: [revalidateSiteSettings],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'General',
          admin: {
            description: 'How you appear across the site: hero, footer, and contact details.',
          },
          fields: [
            {
              name: 'name',
              type: 'text',
              required: true,
              defaultValue: 'Jamie McNeil',
              admin: {
                description: 'Your full name. Used in the about section and author bios.',
              },
            },
            {
              name: 'statusText',
              type: 'text',
              required: true,
              defaultValue: 'available for work',
              admin: {
                description:
                  'Free text status shown with the green dot across the site. e.g. "available for work", "open to freelance", "happily employed".',
              },
            },
            {
              name: 'email',
              type: 'text',
              required: true,
              defaultValue: 'jamie@jamjam.dev',
              admin: {
                description: 'Contact email shown on the contact page and footer.',
              },
            },
            {
              name: 'location',
              type: 'text',
              required: true,
              defaultValue: 'North-east Victoria, Australia',
              admin: {
                description: 'Your location shown on the contact page and about section.',
              },
            },
          ],
        },
        {
          label: 'Contact',
          admin: {
            description: 'Copy for the /contact page hero and meta details.',
          },
          fields: [
            {
              name: 'contactHeadline',
              type: 'text',
              required: true,
              defaultValue: 'Reach out about a project or role.',
              admin: {
                description: 'Main headline on the contact page.',
              },
            },
            {
              name: 'contactIntro',
              type: 'textarea',
              required: true,
              defaultValue:
                'Freelance builds, full-time roles, and one-off questions all start here. Use the form or email me directly; I read every message.',
              admin: {
                description: 'Supporting paragraph under the headline.',
              },
            },
            {
              name: 'contactResponseTime',
              type: 'text',
              required: true,
              defaultValue: 'Usually within one business day',
              admin: {
                description: 'Shown next to // typical reply on the contact page.',
              },
            },
          ],
        },
        {
          label: 'Home',
          admin: {
            description:
              'Home page hero: subheading, the media chips inside the headline, and copy. Featured work alternates between Projects and Gallery items marked featured.',
          },
          fields: [
            {
              name: 'heroSubheading',
              type: 'text',
              required: true,
              defaultValue: 'Web, AI and video work, with a soft spot for anything with an engine.',
              admin: {
                description: 'One line under the headline.',
              },
            },
            {
              name: 'heroWeb',
              type: 'group',
              label: 'Hero chip: web',
              fields: heroChipFields('Web'),
            },
            {
              name: 'heroAi',
              type: 'group',
              label: 'Hero chip: Ai (not shown at the moment)',
              fields: heroChipFields('Ai'),
            },
            {
              name: 'heroFilm',
              type: 'group',
              label: 'Hero chip: film',
              fields: heroChipFields('Film'),
            },
            {
              name: 'heroPhotos',
              type: 'array',
              label: 'Hero chip: photography',
              maxRows: 3,
              admin: {
                description: 'Two or three stills that cross-fade in the photography chip. Crop wide.',
              },
              fields: [
                {
                  name: 'image',
                  type: 'upload',
                  relationTo: 'media',
                  required: true,
                },
              ],
            },
            {
              name: 'homeIntro',
              type: 'richText',
              required: false,
              editor: lexicalEditor({
                features: ({ rootFeatures }) => [
                  ...rootFeatures,
                  FixedToolbarFeature(),
                  InlineToolbarFeature(),
                ],
              }),
              admin: {
                description:
                  'No longer shown on the home page (replaced by the hero subheading). Kept for now.',
              },
            },
          ],
        },
        {
          label: 'About',
          admin: {
            description: 'The about card on the home page: label, headline, bio, and portrait.',
          },
          fields: [
            {
              name: 'aboutSectionLabel',
              type: 'text',
              required: true,
              defaultValue: '// about',
              admin: {
                description: 'Small label shown above the about card (e.g. // about).',
              },
            },
            {
              name: 'aboutHeadline',
              type: 'text',
              required: true,
              defaultValue: 'I build the site, then shoot what it’s selling.',
              admin: {
                description: 'Main headline inside the about card.',
              },
            },
            {
              name: 'aboutBio',
              type: 'textarea',
              required: true,
              defaultValue:
                'Web developer, photographer and filmmaker in north-east Victoria. I build sites and AI tools, shoot the photos and footage that go with them, and lean towards motorcycles and cars. Open to freelance and full-time.',
              admin: {
                description: 'Supporting paragraph below the headline.',
              },
            },
            {
              name: 'aboutPhoto',
              type: 'upload',
              relationTo: 'media',
              required: true,
              admin: {
                description:
                  'Portrait shown in the about card. Set alt text on the media for accessibility.',
              },
            },
          ],
        },
      ],
    },
  ],
}
