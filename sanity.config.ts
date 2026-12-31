// sanity.config.ts
import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { schemaTypes } from './src/sanity/schemas'
import { ABOUT_PAGE_ID } from './src/sanity/schemas/aboutPage'

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
if (!projectId) {
  throw new Error(
    'NEXT_PUBLIC_SANITY_PROJECT_ID is required but not configured in environment variables'
  )
}

export default defineConfig({
  name: 'default',
  title: 'Textile Showcase CMS',
  projectId,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Content')
          .items([
            S.documentTypeListItem('textileDesign'),
            S.listItem()
              .title('About page')
              .id(ABOUT_PAGE_ID)
              .child(
                S.document().schemaType('aboutPage').documentId(ABOUT_PAGE_ID)
              ),
          ]),
    }),
  ],
  document: {
    // The site reads one About entry, so it can be neither added nor copied
    newDocumentOptions: (options) =>
      options.filter(({ templateId }) => templateId !== 'aboutPage'),
    actions: (actions, { schemaType }) =>
      schemaType === 'aboutPage'
        ? actions.filter(({ action }) => action !== 'duplicate')
        : actions,
  },
  schema: {
    types: schemaTypes,
  },
  basePath: '/studio',
  studioHost: 'textile-studio',
})
