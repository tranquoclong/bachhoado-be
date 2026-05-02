import { Router } from 'express'
import authMiddleware from '@middleware/auth.middleware'
import brandController from '@controllers/brand.controller'
import { asyncHandler } from '@utils/async-handler'
import {
  validate,
  addBrandSchema,
  updateBrandSchema,
  getBrandSchema,
  brandIdParamSchema,
} from '@schemas/index'

const adminBrandRouter = Router()
adminBrandRouter.get(
  '',
  authMiddleware.verifyAccessToken,
  authMiddleware.verifyAdmin,
  validate(getBrandSchema),
  asyncHandler(brandController.getBrands),
)
adminBrandRouter.get(
  '/:brand_id',
  authMiddleware.verifyAccessToken,
  authMiddleware.verifyAdmin,
  validate(brandIdParamSchema),
  asyncHandler(brandController.getBrand),
)
adminBrandRouter.post(
  '',
  authMiddleware.verifyAccessToken,
  authMiddleware.verifyAdmin,
  validate(addBrandSchema),
  asyncHandler(brandController.addBrand),
)
adminBrandRouter.put(
  '/:brand_id',
  authMiddleware.verifyAccessToken,
  authMiddleware.verifyAdmin,
  validate(brandIdParamSchema.merge(updateBrandSchema)),
  asyncHandler(brandController.updateBrand),
)
adminBrandRouter.delete(
  '/delete/:brand_id',
  authMiddleware.verifyAccessToken,
  authMiddleware.verifyAdmin,
  validate(brandIdParamSchema),
  asyncHandler(brandController.deleteBrand),
)
export default adminBrandRouter
