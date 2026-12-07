import { z } from 'zod';
import { websiteContentDocumentSchema } from '@connective/contracts';

export const updateWebsiteDraftSchema = z.object({
  body: z.object({
    contentDocument: websiteContentDocumentSchema,
  }),
});