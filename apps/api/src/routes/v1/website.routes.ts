import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.js';
import {
  getWebsiteController,
  updateWebsiteDraftController,
} from '../../controllers/website.controller.js';
import { updateWebsiteDraftSchema } from '../../validators/website.validator.js';

const router = Router();

router.get('/website', requireAuth, getWebsiteController);

router.put(
  '/website/draft',
  requireAuth,
  validate(updateWebsiteDraftSchema),
  updateWebsiteDraftController
);

export default router;
