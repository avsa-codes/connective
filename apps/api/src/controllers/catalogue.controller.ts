import type { RequestHandler } from 'express';
import {
  createSalonService,
  getSalonServices,
  updateSalonService
} from '../services/catalogue/salon.service.js';

import type { CreateSalonServiceInput, UpdateSalonServiceInput } from '../services/catalogue/salon.service.js';

import {
  createCategory,
  getCategories,
  getCategoriesWithCounts,
  renameCategory,
  deleteCategory,
  reorderCategories,
} from '../services/catalogue/category.service.js';


import {
  createProduct,
  getProducts,
  updateProduct,
  publishProduct,
  unpublishProduct,
  deleteProduct,
} from '../services/catalogue/product.service.js';

import type {
  CreateProductInput,
  UpdateProductInput,
} from '../services/catalogue/product.service.js';

import {
  getSalonPackages,
  createSalonPackage,
  renameSalonPackage,
  deleteSalonPackage,
  reorderSalonPackages,
} from '../services/catalogue/salon-packages.service.js';

// -----------------------------------------------------------------------------
// Categories
// -----------------------------------------------------------------------------

export const listCategories: RequestHandler = async (_req, res, next) => {
  try {
    const userId = res.locals.session.user.id;

    const categories = await getCategories(userId);

    res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

export const addCategory: RequestHandler = async (_req, res, next) => {
  try {
    const userId = res.locals.session.user.id;

    const validatedData = res.locals.validatedData as {
      body: {
        name: string;
      };
    };

    const category = await createCategory(userId, validatedData.body.name);

    res.status(201).json({
      success: true,
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

// -----------------------------------------------------------------------------
// Products
// -----------------------------------------------------------------------------

export const addProduct: RequestHandler = async (_req, res, next) => {
  try {
    const userId = res.locals.session.user.id;

    const validatedData = res.locals.validatedData as {
      body: CreateProductInput;
    };

    const product = await createProduct(userId, validatedData.body);

    res.status(201).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

export const listProducts: RequestHandler = async (_req, res, next) => {
  try {
    const userId = res.locals.session.user.id;

    const products = await getProducts(userId);

    res.status(200).json({
      success: true,
      data: products,
    });
  } catch (error) {
    next(error);
  }
};

export const editProduct: RequestHandler = async (_req, res, next) => {
  try {
    const userId = res.locals.session.user.id;

    const validatedData = res.locals.validatedData as {
      body: UpdateProductInput;
      params: {
        productId: string;
      };
    };

    const product = await updateProduct(
      userId,
      validatedData.params.productId,
      validatedData.body
    );

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

export const publishProductController: RequestHandler = async (
  _req,
  res,
  next
) => {
  try {
    const userId = res.locals.session.user.id;

    const validatedData = res.locals.validatedData as {
      params: {
        productId: string;
      };
    };

    const product = await publishProduct(
      userId,
      validatedData.params.productId
    );

    res.status(200).json({
      success: true,
      message: 'Product published successfully',
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

export const unpublishProductController: RequestHandler = async (
  _req,
  res,
  next
) => {
  try {
    const userId = res.locals.session.user.id;

    const validatedData = res.locals.validatedData as {
      params: {
        productId: string;
      };
    };

    const product = await unpublishProduct(
      userId,
      validatedData.params.productId
    );

    res.status(200).json({
      success: true,
      message: 'Product unpublished successfully',
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProductController: RequestHandler = async (
  _req,
  res,
  next
) => {
  try {
    const userId = res.locals.session.user.id;

    const validatedData = res.locals.validatedData as {
      params: {
        productId: string;
      };
    };

    const product = await deleteProduct(userId, validatedData.params.productId);

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully',
      data: product,
    });
  } catch (error) {
    next(error);
  }
};




export const listCollections: RequestHandler = async (_req, res, next) => {
  try {
    const userId = res.locals.session.user.id;

    const collections = await getCategoriesWithCounts(userId);

    res.status(200).json({
      success: true,
      data: collections,
    });
  } catch (error) {
    next(error);
  }
};

export const editCollection: RequestHandler = async (_req, res, next) => {
  try {
    const userId = res.locals.session.user.id;

    const validatedData = res.locals.validatedData as {
      body: { name: string };
      params: { collectionId: string };
    };

    const collection = await renameCategory(
      userId,
      validatedData.params.collectionId,
      validatedData.body.name
    );

    res.status(200).json({
      success: true,
      data: collection,
    });
  } catch (error) {
    next(error);
  }
};

export const removeCollection: RequestHandler = async (_req, res, next) => {
  try {
    const userId = res.locals.session.user.id;

    const validatedData = res.locals.validatedData as {
      params: { collectionId: string };
    };

    await deleteCategory(userId, validatedData.params.collectionId);

    res.status(200).json({
      success: true,
      message: 'Collection deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const sortCollections: RequestHandler = async (_req, res, next) => {
  try {
    const userId = res.locals.session.user.id;

    const validatedData = res.locals.validatedData as {
      body: { categoryIds: string[] };
    };

    const collections = await reorderCategories(
      userId,
      validatedData.body.categoryIds
    );

    res.status(200).json({
      success: true,
      data: collections,
    });
  } catch (error) {
    next(error);
  }
};

// -----------------------------------------------------------------------------
// Salon services
// -----------------------------------------------------------------------------

export const addSalonService: RequestHandler = async (_req, res, next) => {
  try {
    const userId = res.locals.session.user.id;

    const validatedData = res.locals.validatedData as {
      body: CreateSalonServiceInput;
    };

    const service = await createSalonService(userId, validatedData.body);

    res.status(201).json({
      success: true,
      data: service,
    });
  } catch (error) {
    next(error);
  }
};

export const listSalonServices: RequestHandler = async (_req, res, next) => {
  try {
    const userId = res.locals.session.user.id;

    const services = await getSalonServices(userId);

    res.status(200).json({
      success: true,
      data: services,
    });
  } catch (error) {
    next(error);
  }
};

export const editSalonService: RequestHandler = async (_req, res, next) => {
  try {
    const userId = res.locals.session.user.id;

    const validatedData = res.locals.validatedData as {
      body: UpdateSalonServiceInput;
      params: { serviceId: string };
    };

    const service = await updateSalonService(
      userId,
      validatedData.params.serviceId,
      validatedData.body
    );

    res.status(200).json({
      success: true,
      data: service,
    });
  } catch (error) {
    next(error);
  }
};

// -----------------------------------------------------------------------------
// Salon packages (service categories shown as "Packages" in the app)
// -----------------------------------------------------------------------------

export const listSalonPackages: RequestHandler = async (_req, res, next) => {
  try {
    const userId = res.locals.session.user.id;
    const packages = await getSalonPackages(userId);

    res.status(200).json({ success: true, data: packages });
  } catch (error) {
    next(error);
  }
};

export const addSalonPackage: RequestHandler = async (_req, res, next) => {
  try {
    const userId = res.locals.session.user.id;
    const validatedData = res.locals.validatedData as {
      body: { name: string };
    };

    const salonPackage = await createSalonPackage(
      userId,
      validatedData.body.name
    );

    res.status(201).json({ success: true, data: salonPackage });
  } catch (error) {
    next(error);
  }
};

export const editSalonPackage: RequestHandler = async (_req, res, next) => {
  try {
    const userId = res.locals.session.user.id;
    const validatedData = res.locals.validatedData as {
      body: { name: string };
      params: { packageId: string };
    };

    const salonPackage = await renameSalonPackage(
      userId,
      validatedData.params.packageId,
      validatedData.body.name
    );

    res.status(200).json({ success: true, data: salonPackage });
  } catch (error) {
    next(error);
  }
};

export const removeSalonPackage: RequestHandler = async (_req, res, next) => {
  try {
    const userId = res.locals.session.user.id;
    const validatedData = res.locals.validatedData as {
      params: { packageId: string };
    };

    await deleteSalonPackage(userId, validatedData.params.packageId);

    res.status(200).json({
      success: true,
      message: 'Package deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const sortSalonPackages: RequestHandler = async (_req, res, next) => {
  try {
    const userId = res.locals.session.user.id;
    const validatedData = res.locals.validatedData as {
      body: { categoryIds: string[] };
    };

    const packages = await reorderSalonPackages(
      userId,
      validatedData.body.categoryIds
    );

    res.status(200).json({ success: true, data: packages });
  } catch (error) {
    next(error);
  }
};