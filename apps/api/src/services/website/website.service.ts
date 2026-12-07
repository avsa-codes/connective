import { db } from '../../lib/db.js';
import { AppError } from '../../utils/app-error.js';
import type { Prisma } from '../../../generated/prisma/client.js';
import type { WebsiteContentDocument } from '@connective/contracts';
const getWebsiteInclude = {
  selectedTemplateRelease: {
    include: {
      template: true,
    },
  },
  draft: true,
  domains: true,
} as const;

export const getOrCreateWebsite = async (userId: string) => {
  // 1. Find the organization belonging to the authenticated user.
  const organization = await db.organization.findUnique({
    where: {
      ownerUserId: userId,
    },
    select: {
      id: true,
      businessCategory: true,
      website: {
        include: getWebsiteInclude,
      },
    },
  });

  if (!organization) {
    throw new AppError(
      'No organization found for this account',
      404,
      'ORGANIZATION_NOT_FOUND'
    );
  }

  // 2. Return the existing website if it has already been initialized.
  if (organization.website) {
    return organization.website;
  }

  // 3. Find active templates for this business category
  //    that have at least one released version.
  const availableTemplates = await db.websiteTemplate.findMany({
    where: {
      businessCategory: organization.businessCategory,
      status: 'ACTIVE',
      releases: {
        some: {
          status: 'RELEASED',
        },
      },
    },
    include: {
      releases: {
        where: {
          status: 'RELEASED',
        },
        orderBy: {
          versionNumber: 'desc',
        },
        take: 1,
      },
    },
  });

  if (availableTemplates.length === 0) {
    throw new AppError(
      'No released website template is available for this business category',
      409,
      'WEBSITE_TEMPLATE_NOT_AVAILABLE'
    );
  }

  // 4. We expect exactly one active template per business category.
  //    Do not silently choose one if the database contains duplicates.
  if (availableTemplates.length > 1) {
    throw new AppError(
      'Multiple active website templates were found for this business category',
      409,
      'MULTIPLE_ACTIVE_WEBSITE_TEMPLATES'
    );
  }

  const selectedTemplate = availableTemplates[0];
  const selectedRelease = selectedTemplate.releases[0];

  // 5. Create the website and its initial draft in one transaction.
  //    If either creation fails, neither record is committed.
  try {
    return await db.$transaction(async (tx) => {
      const website = await tx.website.create({
        data: {
          organizationId: organization.id,
          selectedTemplateReleaseId: selectedRelease.id,
          status: 'DRAFT',
          draft: {
            create: {
              templateReleaseId: selectedRelease.id,
              updatedByUserId: userId,
              contentDocument: {
                schemaVersion: 1,
                sections: [],
              },
            },
          },
        },
        include: getWebsiteInclude,
      });

      return website;
    });
  } catch (error) {
    // 6. Handle two simultaneous initialization requests.
    //    The unique organizationId constraint allows only one website.
    //    If another request created it first, return that website.
    const existingWebsite = await db.website.findUnique({
      where: {
        organizationId: organization.id,
      },
      include: getWebsiteInclude,
    });

    if (existingWebsite) {
      return existingWebsite;
    }

    throw error;
  }
};


export const updateWebsiteDraft = async (
  userId: string,
  contentDocument: WebsiteContentDocument
) => {
  // Ensure this account has an initialized website and draft.
  const website = await getOrCreateWebsite(userId);

  // Find every category referenced by a featured-collection section.
  const categoryIds = [
    ...new Set(
      contentDocument.sections.flatMap((section) =>
        section.type === 'featuredCollection' && section.content.categoryId
          ? [section.content.categoryId]
          : []
      )
    ),
  ];

  // Find every image referenced by an image-bearing section.
  const mediaIds = [
    ...new Set(
      contentDocument.sections.flatMap((section) =>
        (section.type === 'hero' || section.type === 'imageWithText') &&
        section.content.imageMediaId
          ? [section.content.imageMediaId]
          : []
      )
    ),
  ];

  // Verify that referenced categories belong to this merchant.
  if (categoryIds.length > 0) {
    const categories = await db.catalogueCategory.findMany({
      where: {
        id: { in: categoryIds },
        organizationId: website.organizationId,
      },
      select: { id: true },
    });

    if (categories.length !== categoryIds.length) {
      throw new AppError(
        'One or more catalogue categories do not belong to this account',
        400,
        'INVALID_WEBSITE_CATEGORY_REFERENCE'
      );
    }
  }

  // Verify that referenced images belong to this merchant and aren't deleted.
  if (mediaIds.length > 0) {
    const media = await db.mediaAsset.findMany({
      where: {
        id: { in: mediaIds },
        organizationId: website.organizationId,
        deletedAt: null,
      },
      select: { id: true },
    });

    if (media.length !== mediaIds.length) {
      throw new AppError(
        'One or more images do not belong to this account or are unavailable',
        400,
        'INVALID_WEBSITE_MEDIA_REFERENCE'
      );
    }
  }

  // Save the document and record who edited it.
  // Incrementing the revision makes each successful save identifiable.
  return db.websiteDraft.update({
    where: {
      websiteId: website.id,
    },
    data: {
      contentDocument: contentDocument as Prisma.InputJsonValue,
      revisionNumber: {
        increment: 1,
      },
      updatedByUserId: userId,
    },
  });
};