import { z } from 'zod'
import { mongoIdSchema } from './common.schema'

/**
 * Add brand schema
 * Validates name for creating a brand
 */
export const addBrandSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Tên không được để trống').max(160, 'Tên phải ít hơn 160 kí tự'),
    logo: z.string().min(1, 'Logo không được để trống'),
    category: mongoIdSchema.optional().or(z.literal('')),
  }),
})

/**
 * Update brand schema
 * Same validation as add brand
 */
export const updateBrandSchema = addBrandSchema

/**
 * Get brands schema
 * Validates query params for listing brands
 */
export const getBrandSchema = z.object({
  query: z
    .object({
      exclude: mongoIdSchema.optional().or(z.literal('')),
      category: mongoIdSchema.optional().or(z.literal('')),
    })
    .passthrough(),
})

/**
 * Brand ID param schema
 */
export const brandIdParamSchema = z.object({
  params: z.object({
    brand_id: mongoIdSchema,
  }),
})

// Type exports
export type AddBrandInput = z.infer<typeof addBrandSchema>['body']
export type UpdateBrandInput = z.infer<typeof updateBrandSchema>['body']
export type GetBrandQuery = z.infer<typeof getBrandSchema>['query']
