import { Router } from 'express';

import healthRoutes from './health.routes.js';
import onboardingRoutes from './onboarding.routes.js';
import websiteRoutes from './website.routes.js';
import catalogueRoutes from './catalogue.routes.js';
import mediaRoutes from './media.routes.js';

const router = Router();

router.use(healthRoutes);
router.use(onboardingRoutes);
router.use(websiteRoutes);
router.use('/catalogue', catalogueRoutes);
router.use('/media', mediaRoutes);

export default router;
