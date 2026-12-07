import type { RequestHandler } from 'express';

import {
  initializeMediaUpload,
  completeMediaUpload,
  getMediaDownloadUrls,
} from '../services/media/media.service.js';

// -----------------------------------------------------------------------------
// Initialize media upload
// -----------------------------------------------------------------------------

export const initializeMediaUploadController: RequestHandler = async (
  _req,
  res,
  next
) => {
  try {
    const userId = res.locals.session.user.id;

    const validatedData = res.locals.validatedData as {
      body: {
        fileName: string;
        mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
        fileSizeBytes: number;
      };
    };

    const upload = await initializeMediaUpload(userId, validatedData.body);

    res.status(201).json({
      success: true,
      data: upload,
    });
  } catch (error) {
    next(error);
  }
};

// -----------------------------------------------------------------------------
// Complete media upload
// -----------------------------------------------------------------------------

export const completeMediaUploadController: RequestHandler = async (
  _req,
  res,
  next
) => {
  try {
    const userId = res.locals.session.user.id;

    const validatedData = res.locals.validatedData as {
      params: {
        mediaAssetId: string;
      };
    };

    const result = await completeMediaUpload(
      userId,
      validatedData.params.mediaAssetId
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// -----------------------------------------------------------------------------
// Get media download URLs
// -----------------------------------------------------------------------------

export const getMediaDownloadUrlsController: RequestHandler = async (
  _req,
  res,
  next
) => {
  try {
    const userId = res.locals.session.user.id;

    const validatedData = res.locals.validatedData as {
      params: {
        mediaAssetId: string;
      };
    };

    const result = await getMediaDownloadUrls(
      userId,
      validatedData.params.mediaAssetId
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
