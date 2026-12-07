import { z } from 'zod';

// -----------------------------------------------------------------------------
// Shared schemas
// -----------------------------------------------------------------------------

const categoryIdSchema = z.string().uuid('Invalid category ID').nullable();

const mediaAssetIdsSchema = z
  .array(z.string().uuid('Invalid media asset ID'))
  .max(5, 'A maximum of five images is allowed')
  .refine((ids) => new Set(ids).size === ids.length, {
    message: 'The same image cannot be added more than once',
  });

const productNameSchema = z
  .string()
  .trim()
  .min(1, 'Product name is required')
  .max(100, 'Product name cannot exceed 100 characters');

const productDescriptionSchema = z
  .string()
  .trim()
  .max(500, 'Description cannot exceed 500 characters')
  .nullable();

const priceSchema = z
  .number()
  .nonnegative('Price cannot be negative')
  .nullable();

const pricingFieldsSchema = z
  .object({
    pricingType: z.enum(['FIXED', 'STARTING_AT', 'RANGE']),
    basePrice: priceSchema,
    minimumPrice: priceSchema,
    maximumPrice: priceSchema,
  })
  .superRefine((data, ctx) => {
    if (data.pricingType === 'FIXED' || data.pricingType === 'STARTING_AT') {
      if (data.basePrice === null) {
        ctx.addIssue({
          code: 'custom',
          path: ['basePrice'],
          message: 'A price is required',
        });
      }

      if (data.minimumPrice !== null || data.maximumPrice !== null) {
        ctx.addIssue({
          code: 'custom',
          path: ['minimumPrice'],
          message: 'Minimum and maximum prices are only used for range pricing',
        });
      }
    }

    if (data.pricingType === 'RANGE') {
      if (data.minimumPrice === null) {
        ctx.addIssue({
          code: 'custom',
          path: ['minimumPrice'],
          message: 'Minimum price is required for range pricing',
        });
      }

      if (data.maximumPrice === null) {
        ctx.addIssue({
          code: 'custom',
          path: ['maximumPrice'],
          message: 'Maximum price is required for range pricing',
        });
      }

      if (
        data.minimumPrice !== null &&
        data.maximumPrice !== null &&
        data.minimumPrice > data.maximumPrice
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['maximumPrice'],
          message:
            'Maximum price must be greater than or equal to minimum price',
        });
      }

      if (data.basePrice !== null) {
        ctx.addIssue({
          code: 'custom',
          path: ['basePrice'],
          message: 'Base price is not used for range pricing',
        });
      }
    }
  });

// -----------------------------------------------------------------------------
// Category
// -----------------------------------------------------------------------------

export const createCategorySchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(1, 'Category name is required')
      .max(50, 'Category name cannot exceed 50 characters'),
  }),
  params: z.object({}),
  query: z.object({}),
});


export const updateCollectionSchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(1, 'Collection name is required')
      .max(50, 'Collection name cannot exceed 50 characters'),
  }),
  params: z.object({
    collectionId: z.string().min(1, 'Collection ID is required'),
  }),
  query: z.object({}),
});

export const deleteCollectionSchema = z.object({
  body: z.object({}),
  params: z.object({
    collectionId: z.string().min(1, 'Collection ID is required'),
  }),
  query: z.object({}),
});

export const reorderCollectionsSchema = z.object({
  body: z.object({
    categoryIds: z
      .array(z.string().min(1, 'Collection ID cannot be empty'))
      .min(1, 'At least one collection is required')
      .max(100, 'Cannot reorder more than 100 collections'),
  }),
  params: z.object({}),
  query: z.object({}),
});

// -----------------------------------------------------------------------------
// Create product
// -----------------------------------------------------------------------------

export const createProductSchema = z.object({
  body: z
    .object({
      name: productNameSchema,

      categoryId: categoryIdSchema.optional(),

      description: productDescriptionSchema.optional(),

      pricingType: z.enum(['FIXED', 'STARTING_AT', 'RANGE']).default('FIXED'),

      basePrice: priceSchema.optional(),
      minimumPrice: priceSchema.optional(),
      maximumPrice: priceSchema.optional(),

      mediaAssetIds: mediaAssetIdsSchema.optional(),
    })
    .superRefine((data, ctx) => {
      const pricingResult = pricingFieldsSchema.safeParse({
        pricingType: data.pricingType,
        basePrice: data.basePrice ?? null,
        minimumPrice: data.minimumPrice ?? null,
        maximumPrice: data.maximumPrice ?? null,
      });

      if (!pricingResult.success) {
        for (const issue of pricingResult.error.issues) {
          ctx.addIssue({
            ...issue,
            path: issue.path,
          });
        }
      }
    }),

  params: z.object({}),
  query: z.object({}),
});

// -----------------------------------------------------------------------------
// Update product
// -----------------------------------------------------------------------------

export const updateProductSchema = z.object({
  body: z
    .object({
      name: productNameSchema.optional(),

      categoryId: categoryIdSchema.optional(),

      description: productDescriptionSchema.optional(),

      pricingType: z.enum(['FIXED', 'STARTING_AT', 'RANGE']).optional(),

      basePrice: priceSchema.optional(),
      minimumPrice: priceSchema.optional(),
      maximumPrice: priceSchema.optional(),

      mediaAssetIds: mediaAssetIdsSchema.optional(),

      availabilityStatus: z.enum(['AVAILABLE', 'UNAVAILABLE']).optional(),

      sortOrder: z
        .number()
        .int('Sort order must be an integer')
        .nonnegative('Sort order cannot be negative')
        .optional(),
      imageMediaAssetIds: z
        .array(z.string().uuid())
        .max(5, 'A product can have a maximum of five images')
        .optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided',
    }),

  params: z.object({
    productId: z.string().uuid('Invalid product ID'),
  }),

  query: z.object({}),
});

// -----------------------------------------------------------------------------
// Publish, unpublish and delete
// -----------------------------------------------------------------------------

const productIdParamsSchema = z.object({
  productId: z.string().uuid('Invalid product ID'),
});

export const publishProductSchema = z.object({
  body: z.object({}),
  params: productIdParamsSchema,
  query: z.object({}),
});

export const unpublishProductSchema = z.object({
  body: z.object({}),
  params: productIdParamsSchema,
  query: z.object({}),
});

export const deleteProductSchema = z.object({
  body: z.object({}),
  params: productIdParamsSchema,
  query: z.object({}),
});


// Service Based Catalogue 

// -----------------------------------------------------------------------------
// Salon service
// -----------------------------------------------------------------------------

const salonServiceNameSchema = z
  .string()
  .trim()
  .min(1, 'Service name is required')
  .max(100, 'Service name cannot exceed 100 characters');

const salonServiceDescriptionSchema = z
  .string()
  .trim()
  .max(500, 'Description cannot exceed 500 characters')
  .nullable();

const durationMinutesSchema = z
  .number()
  .int('Duration must be a whole number of minutes')
  .positive('Duration must be greater than zero')
  .nullable();

// -----------------------------------------------------------------------------
// Create salon service
// -----------------------------------------------------------------------------

export const createSalonServiceSchema = z.object({
  body: z
    .object({
      name: salonServiceNameSchema,

      categoryId: categoryIdSchema.optional(),

      description: salonServiceDescriptionSchema.optional(),

      pricingType: z.enum(['FIXED', 'STARTING_AT', 'RANGE']).default('FIXED'),

      basePrice: priceSchema.optional(),
      minimumPrice: priceSchema.optional(),
      maximumPrice: priceSchema.optional(),

      durationMinutes: durationMinutesSchema.optional(),

      mediaAssetIds: mediaAssetIdsSchema.optional(),
    })
    .superRefine((data, ctx) => {
      const pricingResult = pricingFieldsSchema.safeParse({
        pricingType: data.pricingType,
        basePrice: data.basePrice ?? null,
        minimumPrice: data.minimumPrice ?? null,
        maximumPrice: data.maximumPrice ?? null,
      });

      if (!pricingResult.success) {
        for (const issue of pricingResult.error.issues) {
          ctx.addIssue({
            ...issue,
            path: issue.path,
          });
        }
      }
    }),

  params: z.object({}),
  query: z.object({}),
});

// -----------------------------------------------------------------------------
// Update salon service
// -----------------------------------------------------------------------------

const salonServiceIdParamsSchema = z.object({
  serviceId: z.string().uuid('Invalid service ID'),
});

export const updateSalonServiceSchema = z.object({
  body: z
    .object({
      name: salonServiceNameSchema.optional(),

      categoryId: categoryIdSchema.optional(),

      description: salonServiceDescriptionSchema.optional(),

      pricingType: z.enum(['FIXED', 'STARTING_AT', 'RANGE']).optional(),

      basePrice: priceSchema.optional(),
      minimumPrice: priceSchema.optional(),
      maximumPrice: priceSchema.optional(),

      durationMinutes: durationMinutesSchema.optional(),

      mediaAssetIds: mediaAssetIdsSchema.optional(),

      availabilityStatus: z.enum(['AVAILABLE', 'UNAVAILABLE']).optional(),

      sortOrder: z
        .number()
        .int('Sort order must be an integer')
        .nonnegative('Sort order cannot be negative')
        .optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided',
    }),

  params: salonServiceIdParamsSchema,
  query: z.object({}),
});

// -----------------------------------------------------------------------------
// Publish, unpublish and delete salon service
// -----------------------------------------------------------------------------

export const publishSalonServiceSchema = z.object({
  body: z.object({}),
  params: salonServiceIdParamsSchema,
  query: z.object({}),
});

export const unpublishSalonServiceSchema = z.object({
  body: z.object({}),
  params: salonServiceIdParamsSchema,
  query: z.object({}),
});

export const deleteSalonServiceSchema = z.object({
  body: z.object({}),
  params: salonServiceIdParamsSchema,
  query: z.object({}),
});


const servicePricingSchema = z
  .object({
    pricingType: z.enum(['FIXED', 'STARTING_AT', 'RANGE']),
    basePrice: z.number().positive().nullable().optional(),
    minimumPrice: z.number().positive().nullable().optional(),
    maximumPrice: z.number().positive().nullable().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.pricingType === 'RANGE') {
      if (data.minimumPrice == null) {
        ctx.addIssue({
          code: 'custom',
          path: ['minimumPrice'],
          message: 'Minimum price is required',
        });
      }

      if (data.maximumPrice == null) {
        ctx.addIssue({
          code: 'custom',
          path: ['maximumPrice'],
          message: 'Maximum price is required',
        });
      }

      if (
        data.minimumPrice != null &&
        data.maximumPrice != null &&
        data.minimumPrice > data.maximumPrice
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['maximumPrice'],
          message: 'Maximum price must be at least the minimum price',
        });
      }

      if (data.basePrice != null) {
        ctx.addIssue({
          code: 'custom',
          path: ['basePrice'],
          message: 'Do not send basePrice for range pricing',
        });
      }

      return;
    }

    if (data.basePrice == null) {
      ctx.addIssue({
        code: 'custom',
        path: ['basePrice'],
        message: 'A price is required',
      });
    }

    if (data.minimumPrice != null || data.maximumPrice != null) {
      ctx.addIssue({
        code: 'custom',
        path: ['minimumPrice'],
        message: 'Range prices are only used for range pricing',
      });
    }
  });

export const updateSalonPackageSchema = z.object({
  body: createCategorySchema.shape.body,
  params: z.object({
    packageId: z.string().min(1, 'Package ID is required'),
  }),
  query: z.object({}),
});

export const deleteSalonPackageSchema = z.object({
  body: z.object({}),
  params: z.object({
    packageId: z.string().min(1, 'Package ID is required'),
  }),
  query: z.object({}),
});

export const reorderSalonPackagesSchema = z.object({
  body: z.object({
    categoryIds: z.array(z.string().min(1)).min(1),
  }),
  params: z.object({}),
  query: z.object({}),
});