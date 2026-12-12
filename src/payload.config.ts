import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { postgresAdapter } from '@payloadcms/db-postgres'
import {
  FixedToolbarFeature,
  HeadingFeature,
  lexicalEditor,
  LinkFeature,
} from '@payloadcms/richtext-lexical'
import { buildConfig } from 'payload'
import sharp from 'sharp'

import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Users } from './collections/Users'
import { serverEnv } from './config/env'
import { Footer } from './globals/Footer'
import { Header } from './globals/Header'
import { migrations } from './migrations'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

/** Editor features removed to keep content consistent with the design system. */
const REMOVED_FEATURES = new Set([
  'checklist',
  'relationship',
  'upload',
  'subscript',
  'superscript',
  'heading',
  'link',
])

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: ' | Next.js CMS',
    },
    livePreview: {
      breakpoints: [
        { label: 'Mobile', name: 'mobile', width: 390, height: 844 },
        { label: 'Tablet', name: 'tablet', width: 768, height: 1024 },
        { label: 'Desktop', name: 'desktop', width: 1440, height: 900 },
      ],
    },
  },
  collections: [Pages, Media, Users],
  globals: [Header, Footer],
  editor: lexicalEditor({
    features: ({ defaultFeatures }) => [
      ...defaultFeatures.filter((feature) => !REMOVED_FEATURES.has(feature.key)),
      HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
      LinkFeature({ enabledCollections: ['pages'] }),
      FixedToolbarFeature(),
    ],
  }),
  sharp,
  secret: serverEnv.PAYLOAD_SECRET,
  db: postgresAdapter({
    pool: {
      connectionString: serverEnv.DATABASE_URL,
      // Generous: in development the event loop can be busy compiling for several seconds.
      connectionTimeoutMillis: 10_000,
    },
    // Schema push is for local development only. Use migrations for staging/production.
    push: process.env.NODE_ENV !== 'production',
    migrationDir: path.resolve(dirname, 'migrations'),
    // Pending migrations run automatically when the production server starts — never during `next build`,
    // which must not modify a database (and usually has none, e.g. in Docker).
    prodMigrations: process.env.NEXT_PHASE === 'phase-production-build' ? undefined : migrations,
  }),
  graphQL: {
    disable: true,
  },
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  telemetry: false,
})
