import { z } from 'zod';

export const initializeMediaUploadSchema = z.object({
  body: z.object({
    fileName: z
      .string()
      .trim()
      .min(1, 'File name is required')
      .max(255, 'File name cannot exceed 255 characters'),

    mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp'], {
      message: 'Only JPEG, PNG and WebP images are allowed',
    }),

    fileSizeBytes: z
      .number()
      .int('File size must be an integer')
      .positive('File size must be greater than zero')
      .max(10 * 1024 * 1024, 'Image size cannot exceed 10 MB'),
  }),

  params: z.object({}),
  query: z.object({}),
});


export const completeMediaUploadSchema = z.object({
  body: z.object({}),

  params: z.object({
    mediaAssetId: z.string().uuid('Invalid media asset ID'),
  }),

  query: z.object({}),
});




export const getMediaDownloadUrlsSchema = z.object({
  body: z.object({}).default({}),

  params: z.object({
    mediaAssetId: z.string().uuid('Invalid media asset ID'),
  }),

  query: z.object({}),
});

