import type { RequestHandler } from 'express';
import { getOnboardingStatus } from '../services/onboarding/onboarding.service.js';

export const getOnboardingStatusController: RequestHandler = async (
  _req,
  res,
  next
) => {
  try {
    const session = res.locals.session;

    const status = await getOnboardingStatus(session.user.id);

    res.status(200).json({
      success: true,
      data: status,
    });
  } catch (error) {
    next(error);
  }
};
