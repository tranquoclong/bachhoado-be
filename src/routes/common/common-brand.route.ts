import { Router } from 'express'
import brandController from '@controllers/brand.controller'
import { asyncHandler } from '@utils/async-handler'
import { validate, getBrandSchema, brandIdParamSchema } from '@schemas/index'

const commonBrandRouter = Router()
commonBrandRouter.get(
  '/',
  validate(getBrandSchema),
  asyncHandler(brandController.getBrands),
)
commonBrandRouter.get(
  '/:brand_id',
  validate(brandIdParamSchema),
  asyncHandler(brandController.getBrand),
)
export default commonBrandRouter
