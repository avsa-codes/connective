import { db } from '../../lib/db.js';
import { AppError } from '../../utils/app-error.js';
import { Prisma } from '../../../generated/prisma/client.js';

const MAX_SERVICE_IMAGES = 5;

export type CreateSalonServiceInput = {
  name: string;
  categoryId?: string | null;
  description?: string | null;
  pricingType: 'FIXED' | 'STARTING_AT' | 'RANGE';
  basePrice?: number | null;
  minimumPrice?: number | null;
  maximumPrice?: number | null;
  durationMinutes?: number | null;
  mediaAssetIds?: string[];
};

export type UpdateSalonServiceInput = Partial<CreateSalonServiceInput> & {
  availabilityStatus?: 'AVAILABLE' | 'UNAVAILABLE';
  sortOrder?: number;
};

function createSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

async function generateUniqueServiceSlug(
  organizationId: string,
  name: string
): Promise<string> {
  const baseSlug = createSlug(name);
  let slug = baseSlug;
  let suffix = 1;

  while (
    await db.salonService.findFirst({
      where: {
        organizationId,
        slug,
      },
      select: { id: true },
    })
  ) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  return slug;
}

const getOrganization = async (userId: string) => {
  const organization = await db.organization.findUnique({
    where: { ownerUserId: userId },
    select: { id: true, businessCategory: true },
  });

  if (!organization) {
    throw new AppError(
      'No organization found for this account',
      404,
      'ORGANIZATION_NOT_FOUND'
    );
  }

  return organization;
};

const validateCategory = async (
  organizationId: string,
  categoryId: string | null
) => {
  if (!categoryId) return;

  const category = await db.catalogueCategory.findFirst({
    where: {
      id: categoryId,
      organizationId,
      catalogueType: 'SERVICE',
      status: 'ACTIVE',
    },
    select: { id: true },
  });

  if (!category) {
    throw new AppError(
      'Service category not found or unavailable',
      404,
      'CATEGORY_NOT_FOUND'
    );
  }
};

const normalizeImageIds = (ids?: string[]) => {
  const normalized = ids ?? [];

  if (normalized.length > MAX_SERVICE_IMAGES) {
    throw new AppError(
      `A service can have a maximum of ${MAX_SERVICE_IMAGES} images`,
      400,
      'SERVICE_IMAGE_LIMIT_EXCEEDED'
    );
  }

  if (new Set(normalized).size !== normalized.length) {
    throw new AppError(
      'The same image cannot be added more than once',
      400,
      'DUPLICATE_SERVICE_IMAGE'
    );
  }

  return normalized;
};

const validateImages = async (organizationId: string, ids: string[]) => {
  if (ids.length === 0) return;

  const assets = await db.mediaAsset.findMany({
    where: {
      id: { in: ids },
      organizationId,
      mediaType: 'IMAGE',
      processingStatus: 'READY',
      deletedAt: null,
    },
    select: { id: true },
  });

  if (assets.length !== ids.length) {
    throw new AppError(
      'One or more images are unavailable. Use ready images uploaded to this business.',
      400,
      'INVALID_SERVICE_IMAGES'
    );
  }
};

const replaceServiceImages = async (
  tx: Prisma.TransactionClient, //This helper expects a Prisma client that is being used inside a transaction.
  serviceId: string,
  mediaAssetIds: string[]
) => {
  await tx.serviceImage.deleteMany({ where: { serviceId } });

  if (mediaAssetIds.length === 0) return;

  await tx.serviceImage.createMany({
    data: mediaAssetIds.map((mediaAssetId, index) => ({
      serviceId,
      mediaAssetId,
      sortOrder: index,
      role: index === 0 ? 'PRIMARY' : 'GALLERY',
    })),
  });
};

const serviceInclude = {
  category: {
    select: { id: true, name: true, slug: true },
  },
  images: {
    orderBy: { sortOrder: 'asc' as const },
    include: {
      mediaAsset: {
        select: {
          id: true,
          originalFileName: true,
          mimeType: true,
          width: true,
          height: true,
          processingStatus: true,
          accessLevel: true,
        },
      },
    },
  },
};

export const createSalonService = async (
  userId: string,
  input: CreateSalonServiceInput
) => {
const organization = await getOrganization(userId);
const organizationId = organization.id;

const mediaAssetIds = normalizeImageIds(input.mediaAssetIds);

  await validateCategory(organization.id, input.categoryId ?? null);
  await validateImages(organization.id, mediaAssetIds);

  const slug = await generateUniqueServiceSlug(organizationId, input.name);

  return db.$transaction(async (tx) => {
    const service = await tx.salonService.create({
      data: {
        organizationId,
        categoryId: input.categoryId,
        name: input.name,
        slug,
        description: input.description ?? null,
        pricingType: input.pricingType,
        basePrice: input.basePrice ?? null,
        minimumPrice: input.minimumPrice ?? null,
        maximumPrice: input.maximumPrice ?? null,
        durationMinutes: input.durationMinutes ?? null,
      },
    });

    await replaceServiceImages(tx, service.id, mediaAssetIds);

    return tx.salonService.findUniqueOrThrow({
      where: { id: service.id },
      include: serviceInclude,
    });
  });
};

export const getSalonServices = async (userId: string) => {
  const organization = await getOrganization(userId);

  return db.salonService.findMany({
    where: {
      organizationId: organization.id,
      archivedAt: null,
    },
    include: serviceInclude,
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
  });
};

export const updateSalonService = async (
  userId: string,
  serviceId: string,
  input: UpdateSalonServiceInput
) => {
  const organization = await getOrganization(userId);

  const existingService = await db.salonService.findFirst({
    where: {
      id: serviceId,
      organizationId: organization.id,
      archivedAt: null,
    },
    select: { id: true },
  });

  if (!existingService) {
    throw new AppError(
      'Salon service not found',
      404,
      'SALON_SERVICE_NOT_FOUND'
    );
  }

  if (input.categoryId !== undefined) {
    await validateCategory(organization.id, input.categoryId);
  }

  const mediaAssetIds =
    input.mediaAssetIds === undefined
      ? undefined
      : normalizeImageIds(input.mediaAssetIds);

  if (mediaAssetIds !== undefined) {
    await validateImages(organization.id, mediaAssetIds);
  }

const data: Prisma.SalonServiceUncheckedUpdateInput = {};

if (input.name !== undefined) data.name = input.name;
if (input.categoryId !== undefined) data.categoryId = input.categoryId;
  if (input.description !== undefined) data.description = input.description;
  if (input.pricingType !== undefined) data.pricingType = input.pricingType;
  if (input.basePrice !== undefined) data.basePrice = input.basePrice;
  if (input.minimumPrice !== undefined) data.minimumPrice = input.minimumPrice;
  if (input.maximumPrice !== undefined) data.maximumPrice = input.maximumPrice;
  if (input.durationMinutes !== undefined) {
    data.durationMinutes = input.durationMinutes;
  }
  if (input.availabilityStatus !== undefined) {
    data.availabilityStatus = input.availabilityStatus;
  }
  if (input.sortOrder !== undefined) data.sortOrder = input.sortOrder;

  return db.$transaction(async (tx) => {
    await tx.salonService.update({
      where: { id: serviceId },
      data,
    });

    if (mediaAssetIds !== undefined) {
      await replaceServiceImages(tx, serviceId, mediaAssetIds);
    }

    return tx.salonService.findUniqueOrThrow({
      where: { id: serviceId },
      include: serviceInclude,
    });
  });
};