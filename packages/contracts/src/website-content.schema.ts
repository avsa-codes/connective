import { z } from 'zod';

const uuidSchema = z.string().uuid();
const sectionIdSchema = z.string().min(1).max(100);

const sectionBase = {
  id: sectionIdSchema,
  enabled: z.boolean().default(true),
};

const heroSectionSchema = z.object({
  ...sectionBase,
  type: z.literal('hero'),
  content: z.object({
    headline: z.string().max(160).default(''),
    description: z.string().max(500).default(''),
    imageMediaId: uuidSchema.nullable().default(null),
    primaryAction: z
      .object({
        label: z.string().max(60).default(''),
        target: z.literal('catalogue').default('catalogue'),
      })
      .default({ label: '', target: 'catalogue' }),
  }),
});

const featuredCollectionSectionSchema = z.object({
  ...sectionBase,
  type: z.literal('featuredCollection'),
  content: z.object({
    title: z.string().max(120).default(''),
    categoryId: uuidSchema.nullable().default(null),
  }),
});

const imageWithTextSectionSchema = z.object({
  ...sectionBase,
  type: z.literal('imageWithText'),
  content: z.object({
    title: z.string().max(160).default(''),
    body: z.string().max(1000).default(''),
    imageMediaId: uuidSchema.nullable().default(null),
    imagePosition: z.enum(['left', 'right']).default('left'),
  }),
});

const businessInfoSectionSchema = z.object({
  ...sectionBase,
  type: z.literal('businessInfo'),
  content: z.object({
    title: z.string().max(120).default(''),
  }),
});

export const websiteSectionSchema = z.discriminatedUnion('type', [
  heroSectionSchema,
  featuredCollectionSectionSchema,
  imageWithTextSectionSchema,
  businessInfoSectionSchema,
]);

export const websiteContentDocumentSchema = z
  .object({
    schemaVersion: z.literal(1),
    sections: z.array(websiteSectionSchema).max(30),
  })
  .superRefine((document, ctx) => {
    const seenIds = new Set<string>();

    document.sections.forEach((section, index) => {
      if (seenIds.has(section.id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['sections', index, 'id'],
          message: 'Section IDs must be unique within a document.',
        });
      }

      seenIds.add(section.id);
    });
  });

export type WebsiteSection = z.infer<typeof websiteSectionSchema>;
export type WebsiteContentDocument = z.infer<
  typeof websiteContentDocumentSchema
>;
