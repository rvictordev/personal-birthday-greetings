import type { CollectionConfig } from 'payload'
import { enforcePublicRateLimit, rejectHoneypot } from '../lib/publicRateLimit'

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: () => true,
    create: () => true,
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  hooks: {
    beforeOperation: [async ({ operation, req }) => {
      if (operation === 'create' && !req.user) {
        rejectHoneypot(req)
        await enforcePublicRateLimit(req, 'media-uploads')
      }
    }],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
  ],
  upload: {
    formatOptions: { format: 'webp' },
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    resizeOptions: { width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true },
  },
}
