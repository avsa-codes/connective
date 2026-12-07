import { db } from '../../lib/db.js';
import { AppError } from '../../utils/app-error.js';

const getCatalogueType = (businessCategory: string) => {
  switch (businessCategory) {
    case 'CLOTHING':
      return 'PRODUCT' as const;

    case 'SALON_SPA_WELLNESS':
      return 'SERVICE' as const;

    default:
      throw new AppError(
        'Unsupported business category for catalogue',
        400,
        'UNSUPPORTED_CATALOGUE_TYPE'
      );
  }
};

const createSlug = (name: string) => {
  return (
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'category'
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

  return organization;
};

export const getCategories = async (userId: string) => {
  const organization = await getOrganization(userId);

  const catalogueType = getCatalogueType(organization.businessCategory);

  return db.catalogueCategory.findMany({
    where: {
      organizationId: organization.id,
      catalogueType,
    },
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
  });
};

export const createCategory = async (userId: string, name: string) => {
  const organization = await getOrganization(userId);

  const catalogueType = getCatalogueType(organization.businessCategory);

  const existingCategory = await db.catalogueCategory.findFirst({
    where: {
      organizationId: organization.id,
      catalogueType,
      name: {
        equals: name,
        mode: 'insensitive',
      },
    },
  });

  if (existingCategory) {
    throw new AppError(
      'A category with this name already exists',
      409,
      'CATEGORY_ALREADY_EXISTS'
    );
  }

  const baseSlug = createSlug(name);
  let slug = `${catalogueType.toLowerCase()}-${baseSlug}`;
  let suffix = 2;

  while (
    await db.catalogueCategory.findFirst({
      where: {
        organizationId: organization.id,
        slug,
      },
      select: {
        id: true,
      },
    })
  ) {
    slug = `${catalogueType.toLowerCase()}-${baseSlug}-${suffix}`;
    suffix++;
  }

  return db.catalogueCategory.create({
    data: {
      organizationId: organization.id,
      name,
      slug,
      catalogueType,
    },
  });
};



/**
 * Returns categories with the number of active catalogue items assigned.
 * Clothing categories count Products; Salon categories count SalonServices.
 */
export const getCategoriesWithCounts = async (userId: string) => {
  const organization = await getOrganization(userId);
  const catalogueType = getCatalogueType(organization.businessCategory);

  const categories = await db.catalogueCategory.findMany({
    where: {
      organizationId: organization.id,
      catalogueType,
    },
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
  });

  return Promise.all(
    categories.map(async (category) => {
      const itemCount =
        catalogueType === 'PRODUCT'
          ? await db.product.count({
              where: {
                organizationId: organization.id,
                categoryId: category.id,
                archivedAt: null,
              },
            })
          : await db.salonService.count({
              where: {
                organizationId: organization.id,
                categoryId: category.id,
                archivedAt: null,
              },
            });

      return {
        ...category,
        itemCount,
      };
    })
  );
};

/**
 * Generates a unique category slug within the organization.
 * An existing category ID can be excluded during rename.
 */
const generateUniqueCategorySlug = async (
  organizationId: string,
  catalogueType: 'PRODUCT' | 'SERVICE',
  name: string,
  excludeCategoryId?: string
) => {
  const baseSlug = createSlug(name);
  const base = `${catalogueType.toLowerCase()}-${baseSlug}`;

  let slug = base;
  let suffix = 2;

  while (
    await db.catalogueCategory.findFirst({
      where: {
        organizationId,
        slug,
        ...(excludeCategoryId
          ? { id: { not: excludeCategoryId } }
          : {}),
      },
      select: {
        id: true,
      },
    })
  ) {
    slug = `${base}-${suffix}`;
    suffix++;
  }

  return slug;
};

/**
 * Renames a category without changing its assigned products.
 */
export const renameCategory = async (
  userId: string,
  categoryId: string,
  name: string
) => {
  const organization = await getOrganization(userId);
  const catalogueType = getCatalogueType(organization.businessCategory);

  const category = await db.catalogueCategory.findFirst({
    where: {
      id: categoryId,
      organizationId: organization.id,
      catalogueType,
    },
  });

  if (!category) {
    throw new AppError('Collection not found', 404, 'CATEGORY_NOT_FOUND');
  }

  const existingCategory = await db.catalogueCategory.findFirst({
    where: {
      organizationId: organization.id,
      catalogueType,
      id: { not: categoryId },
      name: {
        equals: name,
        mode: 'insensitive',
      },
    },
  });

  if (existingCategory) {
    throw new AppError(
      'A collection with this name already exists',
      409,
      'CATEGORY_ALREADY_EXISTS'
    );
  }

  const slug = await generateUniqueCategorySlug(
    organization.id,
    catalogueType,
    name,
    categoryId
  );

  return db.catalogueCategory.update({
    where: { id: categoryId },
    data: {
      name,
      slug,
    },
  });
};

/**
 * Deletes a category and leaves its products/services uncategorized.
 * Catalogue item publication and availability are not modified.
 */
export const deleteCategory = async (
  userId: string,
  categoryId: string
) => {
  const organization = await getOrganization(userId);
  const catalogueType = getCatalogueType(organization.businessCategory);

  const category = await db.catalogueCategory.findFirst({
    where: {
      id: categoryId,
      organizationId: organization.id,
      catalogueType,
    },
    select: {
      id: true,
    },
  });

  if (!category) {
    throw new AppError('Collection not found', 404, 'CATEGORY_NOT_FOUND');
  }

  await db.$transaction(async (tx) => {
    if (catalogueType === 'PRODUCT') {
      await tx.product.updateMany({
        where: {
          organizationId: organization.id,
          categoryId,
        },
        data: {
          categoryId: null,
        },
      });
    } else {
      await tx.salonService.updateMany({
        where: {
          organizationId: organization.id,
          categoryId,
        },
        data: {
          categoryId: null,
        },
      });
    }

    await tx.catalogueCategory.delete({
      where: {
        id: categoryId,
      },
    });
  });

  return { id: categoryId };
};

/**
 * Saves the merchant's collection order.
 * The submitted IDs must contain every category exactly once.
 */
export const reorderCategories = async (
  userId: string,
  categoryIds: string[]
) => {
  const organization = await getOrganization(userId);
  const catalogueType = getCatalogueType(organization.businessCategory);

  if (new Set(categoryIds).size !== categoryIds.length) {
    throw new AppError(
      'Duplicate collection IDs are not allowed',
      400,
      'INVALID_CATEGORY_ORDER'
    );
  }

  const categories = await db.catalogueCategory.findMany({
    where: {
      organizationId: organization.id,
      catalogueType,
    },
    select: {
      id: true,
    },
  });

  const existingIds = new Set(categories.map((category) => category.id));

  if (
    categoryIds.length !== existingIds.size ||
    categoryIds.some((id) => !existingIds.has(id))
  ) {
    throw new AppError(
      'The collection order is invalid. Refresh and try again.',
      400,
      'INVALID_CATEGORY_ORDER'
    );
  }

  await db.$transaction(
    categoryIds.map((id, index) =>
      db.catalogueCategory.update({
        where: { id },
        data: { sortOrder: index },
      })
    )
  );

  return { success: true };
};
