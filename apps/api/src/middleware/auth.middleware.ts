import type { RequestHandler } from 'express';
import { fromNodeHeaders } from 'better-auth/node';
import { auth } from '../lib/auth.js';
import { AppError } from '../utils/app-error.js';

export const requireAuth: RequestHandler = async (req, res, next) => {
  try {
    
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    // Reject requests without a valid session.
    if (!session) {
      return next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
    }

    // Make the session available to downstream handlers.
    res.locals.session = session;

    next();
  } catch (error) {
    next(error);
  }
};
