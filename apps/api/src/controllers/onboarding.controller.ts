import type { RequestHandler } from 'express';
import { createOrganization } from '../services/onboarding/onboarding.service.js';
import { AppError } from '../utils/app-error.js';

export const createOnboarding: RequestHandler = async (_req, res, next) => {
  try {
    // Get the authenticated user from the session.
    const session = res.locals.session;

    if (!session?.user?.id) {
      return next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
    }

    // Get the data that has already passed Zod validation.
    const data = res.locals.validatedData.body;

    // Create the merchant's organization.
    const organization = await createOrganization(session.user.id, data);

    // Send the response.
    res.status(201).json({
      success: true,
      message: 'Business onboarding completed successfully',
      data: organization,
    });
  } catch (error) {
    next(error);
  }
};
