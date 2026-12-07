import { db } from '../../lib/db.js';
import { AppError } from '../../utils/app-error.js';
import { Prisma } from '../../../generated/prisma/client.js';
import { z } from 'zod';

// -----------------------------------------------------------------------------
// Validation and types
// -----------------------------------------------------------------------------

const productDraftDataSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    slug: z.string().min(1),
    categoryId: z.string().nullable(),
    description: z.string().nullable(),
    pricingType: z.enum(['FIXED', 'STARTING_AT', 'RANGE']),
    basePrice: z.number().nonnegative().nullable(),
    minimumPrice: z.number().nonnegative().nullable(),
    maximumPrice: z.number().nonnegative().nullable(),
    imageMediaAssetIds: z.array(z.string().min(1)).max(5).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.pricingType === 'RANGE') {
      if (data.minimumPrice === null || data.maximumPrice === null) {
        ctx.addIssue({
          code: 'custom',
          message: 'Range pricing requires minimum and maximum prices',
        });
      }

      if (
        data.minimumPrice !== null &&
        data.maximumPrice !== null &&
        data.minimumPrice > data.maximumPrice
      ) {
        ctx.addIssue({
          code: 'custom',
          message: 'Minimum price cannot exceed maximum price',
        });
      }

      if (data.basePrice !== null) {
        ctx.addIssue({
          code: 'custom',
          message: 'Range pricing cannot have a base price',
        });
      }
    } else {
      if (data.basePrice === null) {
        ctx.addIssue({
          code: 'custom',
          message: 'A base price is required',
        });
      }

      if (data.minimumPrice !== null || data.maximumPrice !== null) {
        ctx.addIssue({
          code: 'custom',
          message: 'Minimum and maximum prices are only used for range pricing',
        });
      }
    }
  });

const productContentInputSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    categoryId: z.string().nullable(),
    description: z.string().nullable(),
    pricingType: z.enum(['FIXED', 'STARTING_AT', 'RANGE']),
    basePrice: z.number().nonnegative().nullable(),
    minimumPrice: z.number().nonnegative().nullable(),
    maximumPrice: z.number().nonnegative().nullable(),
  })
  .superRefine((data, ctx) => {
    if (data.pricingType === 'RANGE') {
      if (data.minimumPrice === null || data.maximumPrice === null) {
        ctx.addIssue({
          code: 'custom',
          message: 'Range pricing requires minimum and maximum prices',
        });
      }

      if (
        data.minimumPrice !== null &&
        data.maximumPrice !== null &&
        data.minimumPrice > data.maximumPrice
      ) {
        ctx.addIssue({
          code: 'custom',
          message: 'Minimum price cannot exceed maximum price',
        });
      }

      if (data.basePrice !== null) {
        ctx.addIssue({
          code: 'custom',
          message: 'Range pricing cannot have a base price',
        });
      }
    } else {
      if (data.basePrice === null) {
        ctx.addIssue({
          code: 'custom',
          message: 'A base price is required',
        });
      }

      if (data.minimumPrice !== null || data.maximumPrice !== null) {
        ctx.addIssue({
          code: 'custom',
          message: 'Minimum and maximum prices are only used for range pricing',
        });
      }
    }
  });

export type CreateProductInput = {
  name: string;
  categoryId?: string | null;
  description?: string | null;
  pricingType: 'FIXED' | 'STARTING_AT' | 'RANGE';
  basePrice?: number | null;
  minimumPrice?: number | null;
  maximumPrice?: number | null;
  mediaAssetIds?: string[];
};

export type UpdateProductInput = {
  name?: string;
  categoryId?: string | null;
  description?: string | null;
  pricingType?: 'FIXED' | 'STARTING_AT' | 'RANGE';
  basePrice?: number | null;
  minimumPrice?: number | null;
  maximumPrice?: number | null;
  mediaAssetIds?: string[];
  availabilityStatus?: 'AVAILABLE' | 'UNAVAILABLE';
  sortOrder?: number;
};

type ProductDraftData = z.infer<typeof productDraftDataSchema>;

type ProductContentData = z.infer<typeof productContentInputSchema>;

const productInclude = {
  category: {
    select: {
      id: true,
      name: true,
      slug: true,
    },
  },
  images: {
    orderBy: {
      sortOrder: 'asc' as const,
    },
    include: {
      mediaAsset: {
        select: {
          id: true,
          originalFileName: true,
          mimeType: true,
          width: true,
          height: true,
        },
      },
    },
  },
};

// -----------------------------------------------------------------------------
// Shared helpers
// -----------------------------------------------------------------------------

const createSlug = (name: string) => {
  return (
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'product'
  );
};

const getOrganization = async (userId: string) => {
  const organization = await db.organization.findUnique({
    where: {
      ownerUserId: userId,
    },
    select: {
      id: true,
      businessCategory: true,
    },
  });

  if (!organization) {
    throw new AppError(
      'No organization found for this account',
      404,
      'ORGANIZATION_NOT_FOUND'
    );
  }

  if (organization.businessCategory !== 'CLOTHING') {
    throw new AppError(
      'Product catalogue is only available for clothing businesses',
      400,
      'UNSUPPORTED_CATALOGUE_TYPE'
    );
  }

  return organization;
};

const generateUniqueSlug = async (
  organizationId: string,
  name: string,
  excludeProductId?: string
) => {
  const baseSlug = createSlug(name);
  let slug = baseSlug;
  let suffix = 2;

  while (
    await db.product.findFirst({
      where: {
        organizationId,
        slug,
        ...(excludeProductId ? { id: { not: excludeProductId } } : {}),
      },
      select: {
        id: true,
      },
    })
  ) {
    slug = `${baseSlug}-${suffix}`;
    suffix++;
  }

  return slug;
};

const validateCategory = async (
  organizationId: string,
  categoryId: string | null
) => {
  if (categoryId === null) {
    return;
  }

  const category = await db.catalogueCategory.findFirst({
    where: {
      id: categoryId,
      organizationId,
      catalogueType: 'PRODUCT',
      status: 'ACTIVE',
    },
    select: {
      id: true,
    },
  });

  if (!category) {
    throw new AppError(
      'Category not found or unavailable',
      404,
      'CATEGORY_NOT_FOUND'
    );
  }
};

const validateMediaAssets = async (
  organizationId: string,
  mediaAssetIds: string[]
) => {
  if (mediaAssetIds.length > 5) {
    throw new AppError(
      'A product can have a maximum of five images',
      400,
      'PRODUCT_IMAGE_LIMIT_EXCEEDED'
    );
  }

  if (new Set(mediaAssetIds).size !== mediaAssetIds.length) {
    throw new AppError(
      'The same image cannot be added more than once',
      400,
      'DUPLICATE_PRODUCT_IMAGE'
    );
  }

  if (mediaAssetIds.length === 0) {
    return;
  }

  const assets = await db.mediaAsset.findMany({
    where: {
      id: {
        in: mediaAssetIds,
      },
      organizationId,
      mediaType: 'IMAGE',
      processingStatus: 'READY',
      deletedAt: null,
    },
    select: {
      id: true,
    },
  });

  if (assets.length !== mediaAssetIds.length) {
    throw new AppError(
      'One or more selected images are unavailable or not ready',
      400,
      'INVALID_PRODUCT_IMAGES'
    );
  }
};

const replaceProductImages = async (
  tx: Prisma.TransactionClient,
  productId: string,
  mediaAssetIds: string[]
) => {
  await tx.productImage.deleteMany({
    where: {
      productId,
    },
  });

  if (mediaAssetIds.length === 0) {
    return;
  }

  await tx.productImage.createMany({
    data: mediaAssetIds.map((mediaAssetId, index) => ({
      productId,
      mediaAssetId,
      sortOrder: index,
      role: index === 0 ? 'PRIMARY' : 'GALLERY',
    })),
  });
};

const getLiveProductContent = (product: {
  name: string;
  slug: string;
  categoryId: string | null;
  description: string | null;
  pricingType: 'FIXED' | 'STARTING_AT' | 'RANGE';
  basePrice: Prisma.Decimal | null;
  minimumPrice: Prisma.Decimal | null;
  maximumPrice: Prisma.Decimal | null;
}): ProductContentData => ({
  name: product.name,
  categoryId: product.categoryId,
  description: product.description,
  pricingType: product.pricingType,
  basePrice: product.basePrice === null ? null : Number(product.basePrice),
  minimumPrice:
    product.minimumPrice === null ? null : Number(product.minimumPrice),
  maximumPrice:
    product.maximumPrice === null ? null : Number(product.maximumPrice),
});

// -----------------------------------------------------------------------------
// Create product
// -----------------------------------------------------------------------------

export const createProduct = async (
  userId: string,
  input: CreateProductInput
) => {
  const organization = await getOrganization(userId);

  const parsedContent = productContentInputSchema.safeParse({
    name: input.name,
    categoryId: input.categoryId ?? null,
    description: input.description ?? null,
    pricingType: input.pricingType,
    basePrice: input.basePrice ?? null,
    minimumPrice: input.minimumPrice ?? null,
    maximumPrice: input.maximumPrice ?? null,
  });

  if (!parsedContent.success) {
    throw new AppError(
      'Invalid product information or pricing',
      400,
      'INVALID_PRODUCT_DATA'
    );
  }

  const content = parsedContent.data;
  const mediaAssetIds = input.mediaAssetIds ?? [];

  await validateCategory(organization.id, content.categoryId);
  await validateMediaAssets(organization.id, mediaAssetIds);

  const slug = await generateUniqueSlug(organization.id, content.name);

  return db.$transaction(async (tx) => {
    const product = await tx.product.create({
      data: {
        organizationId: organization.id,
        categoryId: content.categoryId,
        name: content.name,
        slug,
        description: content.description,
        pricingType: content.pricingType,
        basePrice: content.basePrice,
        minimumPrice: content.minimumPrice,
        maximumPrice: content.maximumPrice,
        publicationStatus: 'DRAFT',
      },
    });

    await replaceProductImages(tx, product.id, mediaAssetIds);

    return tx.product.findUniqueOrThrow({
      where: {
        id: product.id,
      },
      include: productInclude,
    });
  });
};

// -----------------------------------------------------------------------------
// List products
// -----------------------------------------------------------------------------

export const getProducts = async (userId: string) => {
  const organization = await getOrganization(userId);

  return db.product.findMany({
    where: {
      organizationId: organization.id,
      archivedAt: null,
    },
    include: productInclude,
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
  });
};

// -----------------------------------------------------------------------------
// Update product
// -----------------------------------------------------------------------------

export const updateProduct = async (
  userId: string,
  productId: string,
  input: UpdateProductInput
) => {
  const organization = await getOrganization(userId);

  const product = await db.product.findFirst({
    where: {
      id: productId,
      organizationId: organization.id,
      archivedAt: null,
    },
    include: {
      images: {
        orderBy: {
          sortOrder: 'asc',
        },
        select: {
          mediaAssetId: true,
        },
      },
    },
  });

  if (!product) {
    throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  }

  const existingDraft = product.draftData as
    | (Partial<ProductDraftData> & Record<string, unknown>)
    | null;

  const currentContent: ProductContentData =
    product.publicationStatus === 'PUBLISHED' && existingDraft
      ? {
          name: existingDraft.name ?? product.name,
          categoryId:
            existingDraft.categoryId === undefined
              ? product.categoryId
              : existingDraft.categoryId,
          description:
            existingDraft.description === undefined
              ? product.description
              : existingDraft.description,
          pricingType: existingDraft.pricingType ?? product.pricingType,
          basePrice:
            existingDraft.basePrice === undefined
              ? product.basePrice === null
                ? null
                : Number(product.basePrice)
              : existingDraft.basePrice,
          minimumPrice:
            existingDraft.minimumPrice === undefined
              ? product.minimumPrice === null
                ? null
                : Number(product.minimumPrice)
              : existingDraft.minimumPrice,
          maximumPrice:
            existingDraft.maximumPrice === undefined
              ? product.maximumPrice === null
                ? null
                : Number(product.maximumPrice)
              : existingDraft.maximumPrice,
        }
      : getLiveProductContent(product);

  const nextContent = {
    ...currentContent,
    ...(input.name !== undefined ? { name: input.name } : {}),
    ...(input.categoryId !== undefined ? { categoryId: input.categoryId } : {}),
    ...(input.description !== undefined
      ? { description: input.description }
      : {}),
    ...(input.pricingType !== undefined
      ? { pricingType: input.pricingType }
      : {}),
    ...(input.basePrice !== undefined ? { basePrice: input.basePrice } : {}),
    ...(input.minimumPrice !== undefined
      ? { minimumPrice: input.minimumPrice }
      : {}),
    ...(input.maximumPrice !== undefined
      ? { maximumPrice: input.maximumPrice }
      : {}),
  };

  const parsedContent = productContentInputSchema.safeParse(nextContent);

  if (!parsedContent.success) {
    throw new AppError(
      'Invalid product information or pricing',
      400,
      'INVALID_PRODUCT_DATA'
    );
  }

  const content = parsedContent.data;

  await validateCategory(organization.id, content.categoryId);

  const currentImageIds =
    product.publicationStatus === 'PUBLISHED' &&
    existingDraft?.imageMediaAssetIds
      ? existingDraft.imageMediaAssetIds
      : product.images.map((image) => image.mediaAssetId);

  const nextImageIds = input.mediaAssetIds ?? currentImageIds;

  if (input.mediaAssetIds !== undefined) {
    await validateMediaAssets(organization.id, nextImageIds);
  }

  const currentSlug =
    product.publicationStatus === 'PUBLISHED' && existingDraft?.slug
      ? existingDraft.slug
      : product.slug;

  const slug =
    content.name !== currentContent.name
      ? await generateUniqueSlug(organization.id, content.name, product.id)
      : currentSlug;

  const hasContentChanges =
    input.name !== undefined ||
    input.categoryId !== undefined ||
    input.description !== undefined ||
    input.pricingType !== undefined ||
    input.basePrice !== undefined ||
    input.minimumPrice !== undefined ||
    input.maximumPrice !== undefined ||
    input.mediaAssetIds !== undefined;

  const operationalChanges = {
    ...(input.availabilityStatus !== undefined
      ? { availabilityStatus: input.availabilityStatus }
      : {}),
    ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
  };

  // Published product content remains unchanged until explicitly published.
  if (product.publicationStatus === 'PUBLISHED') {
    const updated = await db.$transaction(async (tx) => {
      if (hasContentChanges) {
        const draftData: ProductDraftData = {
          ...content,
          slug,
          imageMediaAssetIds: nextImageIds,
        };

        await tx.product.update({
          where: {
            id: product.id,
          },
          data: {
            draftData: draftData as Prisma.InputJsonValue,
            ...operationalChanges,
          },
        });
      } else if (Object.keys(operationalChanges).length > 0) {
        await tx.product.update({
          where: {
            id: product.id,
          },
          data: operationalChanges,
        });
      }

      return tx.product.findUniqueOrThrow({
        where: {
          id: product.id,
        },
        include: productInclude,
      });
    });

    return updated;
  }

  // Draft and unpublished product content can be updated directly.
  return db.$transaction(async (tx) => {
    await tx.product.update({
      where: {
        id: product.id,
      },
      data: {
        name: content.name,
        slug,
        categoryId: content.categoryId,
        description: content.description,
        pricingType: content.pricingType,
        basePrice: content.basePrice,
        minimumPrice: content.minimumPrice,
        maximumPrice: content.maximumPrice,
        ...operationalChanges,
      },
    });

    if (input.mediaAssetIds !== undefined) {
      await replaceProductImages(tx, product.id, nextImageIds);
    }

    return tx.product.findUniqueOrThrow({
      where: {
        id: product.id,
      },
      include: productInclude,
    });
  });
};

// -----------------------------------------------------------------------------
// Publish product
// -----------------------------------------------------------------------------

export const publishProduct = async (userId: string, productId: string) => {
  const organization = await getOrganization(userId);

  const product = await db.product.findFirst({
    where: {
      id: productId,
      organizationId: organization.id,
      archivedAt: null,
    },
    include: {
      images: {
        orderBy: {
          sortOrder: 'asc',
        },
        select: {
          mediaAssetId: true,
        },
      },
    },
  });

  if (!product) {
    throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  }

  if (product.publicationStatus === 'PUBLISHED' && product.draftData === null) {
    throw new AppError(
      'Product is already published',
      409,
      'PRODUCT_ALREADY_PUBLISHED'
    );
  }

  const existingDraft = product.draftData as
    | (Partial<ProductDraftData> & Record<string, unknown>)
    | null;

  const rawContent = {
    ...getLiveProductContent(product),
    ...(existingDraft ?? {}),
  };

  const parsedContent = productContentInputSchema.safeParse({
    name: rawContent.name,
    categoryId: rawContent.categoryId,
    description: rawContent.description,
    pricingType: rawContent.pricingType,
    basePrice: rawContent.basePrice,
    minimumPrice: rawContent.minimumPrice,
    maximumPrice: rawContent.maximumPrice,
  });

  if (!parsedContent.success) {
    throw new AppError(
      'Product data is invalid and cannot be published',
      400,
      'INVALID_PRODUCT_DATA'
    );
  }

  const content = parsedContent.data;

  const rawImageIds = existingDraft?.imageMediaAssetIds;
  const imageMediaAssetIds = Array.isArray(rawImageIds)
    ? rawImageIds
    : product.images.map((image) => image.mediaAssetId);

  await validateCategory(organization.id, content.categoryId);
  await validateMediaAssets(organization.id, imageMediaAssetIds);

  const slug = await generateUniqueSlug(
    organization.id,
    content.name,
    product.id
  );

  return db.$transaction(async (tx) => {
    await tx.product.update({
      where: {
        id: product.id,
      },
      data: {
        name: content.name,
        slug,
        categoryId: content.categoryId,
        description: content.description,
        pricingType: content.pricingType,
        basePrice: content.basePrice,
        minimumPrice: content.minimumPrice,
        maximumPrice: content.maximumPrice,
        publicationStatus: 'PUBLISHED',
        draftData: Prisma.DbNull,
      },
    });

    // Apply pending image changes only at publication time.
    await replaceProductImages(tx, product.id, imageMediaAssetIds);

    return tx.product.findUniqueOrThrow({
      where: {
        id: product.id,
      },
      include: productInclude,
    });
  });
};

// -----------------------------------------------------------------------------
// Unpublish product
// -----------------------------------------------------------------------------

export const unpublishProduct = async (userId: string, productId: string) => {
  const organization = await getOrganization(userId);

  const product = await db.product.findFirst({
    where: {
      id: productId,
      organizationId: organization.id,
      archivedAt: null,
    },
  });

  if (!product) {
    throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  }

  if (product.publicationStatus !== 'PUBLISHED') {
    throw new AppError(
      'Only published products can be unpublished',
      409,
      'PRODUCT_NOT_PUBLISHED'
    );
  }

  if (product.draftData !== null) {
    throw new AppError(
      'Publish or resolve pending product changes before unpublishing',
      409,
      'PRODUCT_HAS_PENDING_CHANGES'
    );
  }

  return db.product.update({
    where: {
      id: product.id,
    },
    data: {
      publicationStatus: 'UNPUBLISHED',
    },
    include: productInclude,
  });
};

// -----------------------------------------------------------------------------
// Delete product
// -----------------------------------------------------------------------------

export const deleteProduct = async (userId: string, productId: string) => {
  const organization = await getOrganization(userId);

  const product = await db.product.findFirst({
    where: {
      id: productId,
      organizationId: organization.id,
    },
    select: {
      id: true,
    },
  });

  if (!product) {
    throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  }

  // ProductImage and ProductVariant rows are removed through their
  // database cascade relations. MediaAsset records and stored files remain.
  await db.product.delete({
    where: {
      id: product.id,
    },
  });

  return {
    id: product.id,
  };
};
