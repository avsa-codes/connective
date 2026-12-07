import { db } from '../../lib/db.js';
import { AppError } from '../../utils/app-error.js';
import type { OnboardingInput } from '../../validators/onboarding.validator.js';

export const createOrganization = async (
  userId: string,
  data: OnboardingInput
) => {
  return db.$transaction(async (tx) => {
    // Check whether this user already owns an organization.
    const existingOrganization = await tx.organization.findUnique({
      where: {
        ownerUserId: userId,
      },
      select: {
        id: true,
      },
    });

    if (existingOrganization) {
      throw new AppError(
        'An organization already exists for this account',
        409,
        'ORGANIZATION_ALREADY_EXISTS'
      );
    }

    // Update the merchant's personal name.
    await tx.user.update({
      where: {
        id: userId,
      },
      data: {
        name: data.ownerName,
      },
    });

    // Create the organization and its business profile.
    const organization = await tx.organization.create({
      data: {
        ownerUserId: userId,
        businessName: data.businessName,
        businessCategory: data.businessCategory,
        onboardingStatus: 'COMPLETED',

        businessProfile: {
          create: {
            displayName: data.businessName,
            contactEmail: data.contactEmail ?? null,
            contactPhone: data.contactPhone ?? null,
          },
        },
      },

      include: {
        businessProfile: true,
      },
    });

    return organization;
  });
};

export const getOnboardingStatus = async (userId: string) => {
  const organization = await db.organization.findUnique({
    where: {
      ownerUserId: userId,
    },
    select: {
      id: true,
      businessName: true,
      businessCategory: true,
      onboardingStatus: true,
    },
  });

  return {
    hasOrganization: Boolean(organization),
    onboardingStatus: organization?.onboardingStatus ?? 'PENDING',
    organization,
  };
};