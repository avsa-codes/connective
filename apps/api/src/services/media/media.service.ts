import { randomUUID } from 'node:crypto';

import { db } from '../../lib/db.js';
import { AppError } from '../../utils/app-error.js';
import { generateImageVariants } from './image-processing.service.js';
import { R2StorageService } from '../storage/r2-storage.service.js';

interface InitializeMediaUploadInput {
  fileName: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  fileSizeBytes: number;
}

const r2StorageService = new R2StorageService();

export async function initializeMediaUpload(
  userId: string,
  input: InitializeMediaUploadInput
) {
  // 1. Find the merchant's organization.
  const organization = await db.organization.findUnique({
    where: { ownerUserId: userId },
    select: { id: true },
  });

  if (!organization) {
    throw new AppError(
      'No organization found for this account',
      404,
      'ORGANIZATION_NOT_FOUND'
    );
  }

  // 2. Generate a unique media asset ID.
  const mediaAssetId = randomUUID();

  // 3. Generate a unique storage key.
  const storageKey = `organizations/${organization.id}/media/${mediaAssetId}/original`;

  // 4. Create the media asset record.
  const mediaAsset = await db.mediaAsset.create({
    data: {
      id: mediaAssetId,
      organizationId: organization.id,
      uploadedByUserId: userId,
      storageKey,
      originalFileName: input.fileName,
      mimeType: input.mimeType,
      fileSizeBytes: BigInt(input.fileSizeBytes),
      mediaType: 'IMAGE',
      storageProvider: 'CLOUDFLARE_R2',
      processingStatus: 'PENDING',
      accessLevel: 'PRIVATE',
    },
  });

  try {
    // 5. Generate the temporary R2 upload URL.
    const upload = await r2StorageService.createUploadUrl({
      storageKey,
      contentType: input.mimeType,
      expiresInSeconds: 300,
    });

    // 6. Return upload information.
    return {
      mediaAssetId: mediaAsset.id,
      uploadUrl: upload.uploadUrl,
      expiresAt: upload.expiresAt,
      requiredHeaders: {
        'Content-Type': input.mimeType,
      },
    };
  } catch (error) {
    // Clean up the database record if URL generation fails.
    try {
      await db.mediaAsset.delete({
        where: { id: mediaAsset.id },
      });
    } catch (cleanupError) {
      console.error(
        'Failed to clean up media asset after upload initialization failed:',
        cleanupError
      );
    }

    throw error;
  }
}


function isStorageObjectNotFound(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }

  const storageError = error as {
    name?: string;
    $metadata?: {
      httpStatusCode?: number;
    };
  };

  return (
    storageError.name === 'NotFound' ||
    storageError.name === 'NoSuchKey' ||
    storageError.$metadata?.httpStatusCode === 404
  );
}




async function processAndUploadMediaVariants(originalStorageKey: string) {
  // 1. Retrieve the original image from R2.
  const originalImage = await r2StorageService.getObject(originalStorageKey);

  // 2. Generate SMALL, MEDIUM and LARGE versions using Sharp.
  const variants = await generateImageVariants(originalImage);

  // 3. Determine the directory containing this media asset.
  const mediaDirectory = originalStorageKey.replace(/\/original$/, '');

  if (mediaDirectory === originalStorageKey) {
    throw new Error('Invalid original media storage key');
  }

  // 4. Keep track of successfully uploaded variants.
  const uploadedStorageKeys: string[] = [];

  try {
    // 5. Upload each generated variant to R2.
    for (const variant of variants) {
      const storageKey = `${mediaDirectory}/variants/${variant.variantType.toLowerCase()}.webp`;

      await r2StorageService.uploadObject(
        storageKey,
        variant.buffer,
        variant.mimeType
      );

      uploadedStorageKeys.push(storageKey);
    }

    // 6. Return the metadata needed for database records.
    return variants.map((variant) => ({
      variantType: variant.variantType,
      storageKey: `${mediaDirectory}/variants/${variant.variantType.toLowerCase()}.webp`,
      mimeType: variant.mimeType,
      width: variant.width,
      height: variant.height,
      fileSizeBytes: variant.fileSizeBytes,
    }));
  } catch (error) {
    // 7. Clean up variants that were successfully uploaded.
    const cleanupResults = await Promise.allSettled(
      uploadedStorageKeys.map((storageKey) =>
        r2StorageService.deleteObject(storageKey)
      )
    );

    cleanupResults.forEach((result) => {
      if (result.status === 'rejected') {
        console.error(
          'Failed to clean up partially uploaded image variant:',
          result.reason
        );
      }
    });

    throw error;
  }
}



export async function completeMediaUpload(
  userId: string,
  mediaAssetId: string
) {
  const organization = await db.organization.findUnique({
    where: { ownerUserId: userId },
    select: { id: true },
  });

  if (!organization) {
    throw new AppError(
      'No organization found for this account',
      404,
      'ORGANIZATION_NOT_FOUND'
    );
  }

  const mediaAsset = await db.mediaAsset.findFirst({
    where: {
      id: mediaAssetId,
      organizationId: organization.id,
      deletedAt: null,
    },
  });

  if (!mediaAsset) {
    throw new AppError('Media asset not found', 404, 'MEDIA_ASSET_NOT_FOUND');
  }

  // Handle repeated completion requests.
  if (
    mediaAsset.processingStatus === 'PROCESSING' ||
    mediaAsset.processingStatus === 'READY'
  ) {
    return {
      mediaAssetId: mediaAsset.id,
      processingStatus: mediaAsset.processingStatus,
    };
  }

  if (mediaAsset.processingStatus === 'FAILED') {
    throw new AppError(
      'This media upload has already failed',
      409,
      'MEDIA_UPLOAD_FAILED'
    );
  }

  // Verify that the original object exists in R2.
  let metadata;

  try {
    metadata = await r2StorageService.getObjectMetadata(mediaAsset.storageKey);
  } catch (error) {
    if (isStorageObjectNotFound(error)) {
      throw new AppError(
        'Uploaded image was not found in storage. Please try again.',
        409,
        'MEDIA_OBJECT_NOT_FOUND'
      );
    }

    throw error;
  }

  // Compare actual storage metadata with our database record.
  const expectedFileSize = Number(mediaAsset.fileSizeBytes);

  const fileSizeMatches = metadata.contentLength === expectedFileSize;

  const mimeTypeMatches =
    metadata.contentType?.toLowerCase() === mediaAsset.mimeType.toLowerCase();

  if (!fileSizeMatches || !mimeTypeMatches) {
    await db.mediaAsset.update({
      where: { id: mediaAsset.id },
      data: {
        processingStatus: 'FAILED',
      },
    });

    try {
      await r2StorageService.deleteObject(mediaAsset.storageKey);
    } catch (cleanupError) {
      console.error(
        'Failed to delete invalid uploaded media object:',
        cleanupError
      );
    }

    throw new AppError(
      'Uploaded image does not match the expected file information',
      422,
      'MEDIA_METADATA_MISMATCH'
    );
  }

  // Atomically claim this asset for processing.
  // Only one simultaneous request can successfully change PENDING to PROCESSING.
  const claim = await db.mediaAsset.updateMany({
    where: {
      id: mediaAsset.id,
      organizationId: organization.id,
      deletedAt: null,
      processingStatus: 'PENDING',
    },
    data: {
      processingStatus: 'PROCESSING',
    },
  });

  if (claim.count === 0) {
    // Another request may have claimed or completed this asset.
    const currentAsset = await db.mediaAsset.findFirst({
      where: {
        id: mediaAsset.id,
        organizationId: organization.id,
        deletedAt: null,
      },
      select: {
        processingStatus: true,
      },
    });

    if (
      currentAsset?.processingStatus === 'PROCESSING' ||
      currentAsset?.processingStatus === 'READY'
    ) {
      return {
        mediaAssetId: mediaAsset.id,
        processingStatus: currentAsset.processingStatus,
      };
    }

    throw new AppError(
      'Media asset could not be claimed for processing',
      409,
      'MEDIA_PROCESSING_CONFLICT'
    );
  }

  // Keep track of generated variants so we can clean them up
  // if database persistence fails.
  let generatedVariants: Awaited<
    ReturnType<typeof processAndUploadMediaVariants>
  > = [];

  try {
    // Generate and upload SMALL, MEDIUM and LARGE variants.
    generatedVariants = await processAndUploadMediaVariants(
      mediaAsset.storageKey
    );

    // Save variant metadata and mark the original asset READY.
    const updatedAsset = await db.$transaction(async (tx) => {
      await tx.mediaVariant.createMany({
        data: generatedVariants.map((variant) => ({
          mediaAssetId: mediaAsset.id,
          variantType: variant.variantType,
          storageKey: variant.storageKey,
          mimeType: variant.mimeType,
          fileSizeBytes: BigInt(variant.fileSizeBytes),
          width: variant.width,
          height: variant.height,
        })),
      });

      return tx.mediaAsset.update({
        where: { id: mediaAsset.id },
        data: {
          processingStatus: 'READY',
        },
        select: {
          id: true,
          processingStatus: true,
        },
      });
    });

    return {
      mediaAssetId: updatedAsset.id,
      processingStatus: updatedAsset.processingStatus,
    };
  } catch (error) {
    // Remove generated variants if processing or database persistence failed.
    const cleanupResults = await Promise.allSettled(
      generatedVariants.map((variant) =>
        r2StorageService.deleteObject(variant.storageKey)
      )
    );

    cleanupResults.forEach((result) => {
      if (result.status === 'rejected') {
        console.error('Failed to clean up image variant:', result.reason);
      }
    });

    // Record the failure so this asset is not treated as ready.
    try {
      await db.mediaAsset.update({
        where: { id: mediaAsset.id },
        data: {
          processingStatus: 'FAILED',
        },
      });
    } catch (statusError) {
      console.error('Failed to update media processing status:', statusError);
    }

    throw error;
  }
}


export async function getMediaDownloadUrls(
  userId: string,
  mediaAssetId: string
) {
  // 1. Find the merchant's organization.
  const organization = await db.organization.findUnique({
    where: { ownerUserId: userId },
    select: { id: true },
  });

  if (!organization) {
    throw new AppError(
      'No organization found for this account',
      404,
      'ORGANIZATION_NOT_FOUND'
    );
  }

  // 2. Verify that the media asset belongs to this organization.
  const mediaAsset = await db.mediaAsset.findFirst({
    where: {
      id: mediaAssetId,
      organizationId: organization.id,
      deletedAt: null,
    },
    select: {
      id: true,
      processingStatus: true,
    },
  });

  if (!mediaAsset) {
    throw new AppError('Media asset not found', 404, 'MEDIA_ASSET_NOT_FOUND');
  }

  // 3. Only processed media can be retrieved.
  if (mediaAsset.processingStatus !== 'READY') {
    throw new AppError(
      'Media is not ready for viewing',
      409,
      'MEDIA_NOT_READY'
    );
  }

  // 4. Retrieve the generated variants.
  const variants = await db.mediaVariant.findMany({
    where: {
      mediaAssetId: mediaAsset.id,
    },
    select: {
      variantType: true,
      mimeType: true,
      width: true,
      height: true,
      storageKey: true,
    },
  });

  if (variants.length === 0) {
    throw new AppError(
      'No processed image variants found',
      404,
      'MEDIA_VARIANTS_NOT_FOUND'
    );
  }

  // 5. Generate temporary download URLs.
  const downloadUrls = await Promise.all(
    variants.map(async (variant) => ({
      variantType: variant.variantType,
      mimeType: variant.mimeType,
      width: variant.width,
      height: variant.height,
      url: await r2StorageService.createDownloadUrl(variant.storageKey),
    }))
  );

  return {
    mediaAssetId: mediaAsset.id,
    variants: downloadUrls,
  };
}
