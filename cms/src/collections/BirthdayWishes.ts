import type { CollectionConfig } from 'payload'
import { enforcePublicRateLimit, rejectHoneypot } from '../lib/publicRateLimit'

export const BirthdayWishes: CollectionConfig = {
  slug: 'birthday-wishes',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'status', 'createdAt'],
    description: 'Visitor wishes are private until approved.',
  },
  access: {
    read: ({ req }) => req.user ? true : { status: { equals: 'approved' } },
    create: () => true,
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  hooks: {
    beforeOperation: [async ({ operation, req }) => {
      if (operation !== 'create' || req.user) return

      rejectHoneypot(req)
      await enforcePublicRateLimit(req, 'birthday-wishes')
    }],
    beforeChange: [({ data, operation }) => operation === 'create' ? { ...data, status: 'pending' } : data],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      maxLength: 80,
    },
    {
      name: 'message',
      type: 'textarea',
      required: true,
      maxLength: 2000,
    },
    {
      name: 'photos',
      type: 'relationship',
      relationTo: 'media',
      hasMany: true,
      maxRows: 5,
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Approved', value: 'approved' },
        { label: 'Rejected', value: 'rejected' },
      ],
      admin: { position: 'sidebar' },
    },
  ],
}
