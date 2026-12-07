import { Router } from 'express';

import { requireAuth } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.js';

import {
  addCategory,
  addProduct,
  editProduct,
  listCategories,
  listProducts,
  publishProductController,
  unpublishProductController,
  deleteProductController,
  editCollection,
  listCollections,
  removeCollection,
  sortCollections,
  addSalonService,
  listSalonServices,
  editSalonService,
  listSalonPackages,
  addSalonPackage,
  editSalonPackage,
  removeSalonPackage,
  sortSalonPackages
} from '../../controllers/catalogue.controller.js';

import {
  createCategorySchema,
  createProductSchema,
  updateProductSchema,
  publishProductSchema,
  unpublishProductSchema,
  deleteProductSchema,
  updateCollectionSchema,
  deleteCollectionSchema,
  reorderCollectionsSchema,
  createSalonServiceSchema,
  updateSalonServiceSchema
} from '../../validators/catalogue.validator.js';

const router = Router();

// All catalogue routes require authentication.
router.use(requireAuth);

// Category endpoints
router.get('/categories', listCategories);

router.post('/categories', validate(createCategorySchema), addCategory);

// Product endpoints
router.post(
  '/products',
  validate(createProductSchema),
  addProduct
);

// Product endpoints
router.get('/products', listProducts);


router.patch(
  '/products/:productId',
  validate(updateProductSchema),
  editProduct
);

router.post(
  '/products/:productId/publish',
  validate(publishProductSchema),
  publishProductController
);

router.patch(
  '/products/:productId/unpublish',
  validate(unpublishProductSchema),
  unpublishProductController
);

router.delete(
  '/products/:productId',
  validate(deleteProductSchema),
  deleteProductController
);

// Collection endpoints
router.get('/collections', listCollections);

router.patch(
  '/collections/:collectionId',
  validate(updateCollectionSchema),
  editCollection
);

router.delete(
  '/collections/:collectionId',
  validate(deleteCollectionSchema),
  removeCollection
);

router.patch(
  '/collections/reorder',
  validate(reorderCollectionsSchema),
  sortCollections
);

router.post('/collections', validate(createCategorySchema), addCategory);

//Salon Routes 

router.get('/salon-services', listSalonServices);

router.post(
  '/salon-services',
  validate(createSalonServiceSchema),
  addSalonService
);

router.patch(
  '/salon-services/:serviceId',
  validate(updateSalonServiceSchema),
  editSalonService
);

// Salon package routes
router.get('/salon-packages', listSalonPackages);

router.post(
  '/salon-packages',
  validate(createCategorySchema),
  addSalonPackage
);

router.patch(
  '/salon-packages/:packageId',
  validate(updateCollectionSchema),
  editSalonPackage
);

router.delete(
  '/salon-packages/:packageId',
  validate(deleteCollectionSchema),
  removeSalonPackage
);

router.patch(
  '/salon-packages/reorder',
  validate(reorderCollectionsSchema),
  sortSalonPackages
);

export default router;
