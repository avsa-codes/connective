import { db } from '../../lib/db.js';
import { AppError } from '../../utils/app-error.js';
import {
  getCategoriesWithCounts,
  createCategory,
  renameCategory,
  deleteCategory,
  reorderCategories,
} from './category.service.js';

const assertSalonAccount = async (userId: string) => {
  const organization = await db.organization.findUnique({
    where: { ownerUserId: userId },
    select: { businessCategory: true },
  });

  if (!organization) {
    throw new AppError(
      'No organization found for this account',
      404,
      'ORGANIZATION_NOT_FOUND'
    );
  }

  if (organization.businessCategory !== 'SALON_SPA_WELLNESS') {
    throw new AppError(
      'Packages are only available for salon, spa, and wellness businesses',
      403,
      'SALON_PACKAGES_NOT_AVAILABLE'
    );
  }
};

export const getSalonPackages = async (userId: string) => {
  await assertSalonAccount(userId);
  return getCategoriesWithCounts(userId);
};

export const createSalonPackage = async (userId: string, name: string) => {
  await assertSalonAccount(userId);
  return createCategory(userId, name);
};

export const renameSalonPackage = async (
  userId: string,
  packageId: string,
  name: string
) => {
  await assertSalonAccount(userId);
  return renameCategory(userId, packageId, name);
};

export const deleteSalonPackage = async (userId: string, packageId: string) => {
  await assertSalonAccount(userId);
  return deleteCategory(userId, packageId);
};

export const reorderSalonPackages = async (
  userId: string,
  categoryIds: string[]
) => {
  await assertSalonAccount(userId);
  return reorderCategories(userId, categoryIds);
};
