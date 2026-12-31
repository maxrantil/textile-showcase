// ABOUTME: Studio entry for the About page: the photograph shown beside the artist statement
// There is one such entry, with a fixed id; sanity.config.ts keeps the Studio from making more

import { defineField, defineType } from 'sanity'

export const ABOUT_PAGE_ID = 'aboutPage'

export default defineType({
  name: 'aboutPage',
  type: 'document',
  title: 'About page',
  fields: [
    defineField({
      name: 'photo',
      type: 'image',
      title: 'Photograph',
      description:
        'Shown beside the text on computers and above it on phones. At least 1600 pixels on the short side. Computers show a tall slice of a wide photograph: use "Edit hotspot" to mark what must stay in view. The crop is not used.',
      options: {
        hotspot: true,
      },
      fields: [
        defineField({
          name: 'alt',
          type: 'string',
          title: 'What the photograph shows',
          description:
            'Read aloud to visitors who cannot see it, e.g. "Ida Romme at a loom in her studio"',
          validation: (Rule) => Rule.required(),
        }),
      ],
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: { media: 'photo' },
    prepare: ({ media }) => ({ title: 'About page', media }),
  },
})
