import { Types } from 'mongoose'
import { IBaseRepository } from './base.repository.interface'
import { IBrand } from '../../@types/models.type'

/**
 * Brand creation data transfer object
 */
export interface CreateBrandDTO {
  name: string
  logo: string
  category: string | Types.ObjectId
}

/**
 * Brand update data transfer object
 */
export interface UpdateBrandDTO {
  name?: string
  logo?: string
  category?: string | Types.ObjectId
}

/**
 * Brand repository interface extending base repository
 */
export interface IBrandRepository extends IBaseRepository<
  IBrand,
  CreateBrandDTO,
  UpdateBrandDTO
> {
  /**
   * Find Brand by name
   */
  findByName(name: string): Promise<IBrand | null>

  /**
   * Check if Brand name exists
   */
  nameExists(name: string, excludeId?: string | Types.ObjectId): Promise<boolean>

  /**
   * Get all Brands (typically small dataset, no pagination needed)
   */
  findAll(): Promise<IBrand[]>

  /**
   * Get brands with product count
   */
  findAllWithProductCount(): Promise<Array<IBrand & { productCount: number }>>

  /**
   * Search brands by name
   */
  searchByName(query: string): Promise<IBrand[]>

  /**
   * Find brands by category
   */
  // findByCategory(categoryId: string | Types.ObjectId): Promise<IBrand[]>
}
