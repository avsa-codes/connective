import { Router } from 'express';

import { requireAuth } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.js';

import {
  initializeMediaUploadController,
  completeMediaUploadController,
  getMediaDownloadUrlsController,
} from '../../controllers/media.controller.js';

import {
  initializeMediaUploadSchema,
  completeMediaUploadSchema,
  getMediaDownloadUrlsSchema,
} from '../../validators/media.validator.js';

const router = Router();

// All media operations require authentication.
router.use(requireAuth);

// Initialize an image upload.
router.post(
  '/uploads',
  validate(initializeMediaUploadSchema),
  initializeMediaUploadController
);

// Complete an upload and process the image.
router.post(
  '/:mediaAssetId/complete',
  validate(completeMediaUploadSchema),
  completeMediaUploadController
);

// Retrieve temporary URLs for processed image variants.
router.get(
  '/:mediaAssetId/download-urls',
  validate(getMediaDownloadUrlsSchema),
  getMediaDownloadUrlsController
);

export default router;
