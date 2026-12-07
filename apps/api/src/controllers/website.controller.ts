import type { RequestHandler } from 'express';
import type { WebsiteContentDocument } from '@connective/contracts';
import {
  getOrCreateWebsite,
  updateWebsiteDraft,
} from '../services/website/website.service.js';

export const getWebsiteController: RequestHandler = async (_req, res, next) => {
  try {
    const session = res.locals.session;

    const website = await getOrCreateWebsite(session.user.id);

    res.status(200).json({
      success: true,
      data: website,
    });
  } catch (error) {
    next(error);
  }
};

export const updateWebsiteDraftController: RequestHandler = async (
  _req,
  res,
  next
) => {
  try {
    const userId = res.locals.session.user.id;

    const validatedData = res.locals.validatedData as {
      body: {
        contentDocument: WebsiteContentDocument;
      };
    };

    const draft = await updateWebsiteDraft(
      userId,
      validatedData.body.contentDocument
    );

    res.status(200).json({
      success: true,
      data: draft,
    });
  } catch (error) {
    next(error);
  }
};