import { Router } from 'express';

import { requireAuth } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.js';

import { onboardingSchema } from '../../validators/onboarding.validator.js';
import { createOnboarding } from '../../controllers/onboarding.controller.js';
import { getOnboardingStatusController } from '../../controllers/onboarding-status.controller.js';

const router = Router();

router.get('/onboarding/status', requireAuth, getOnboardingStatusController);

router.post(
  '/onboarding',
  requireAuth,
  validate(onboardingSchema),
  createOnboarding
);

export default router;
