import { Types } from 'mongoose'
import { IBrand } from '../@types/models.type'
import {
  IBrandRepository,
  CreateBrandDTO,
  UpdateBrandDTO,
} from '@repositories/interfaces/brand.repository.interface'
import {
  PaginatedResult,
  PaginationOptions,
} from '@repositories/interfaces/base.repository.interface'
import { BaseService, NotFoundError, ValidationError, ConflictError } from './base.service'
import { cacheService, CacheKeys, CacheTTL } from '@utils/cache.service'

export class BrandService extends BaseService {
  constructor(private readonly brandRepository: IBrandRepository) {
    super()
  }

  async createBrand(data: CreateBrandDTO): Promise<IBrand> {
    if (data.name) {
      const nameExists = await this.brandRepository.nameExists(data.name)
      if (nameExists) {
        throw new ConflictError('Brand name already exists')
      }
    }

    const brand = await this.brandRepository.create(data)
    cacheService.del(CacheKeys.brandsPattern())
    return brand
  }

  async getBrands(excludeId?: string, categoryId?: string): Promise<IBrand[]> {
    const cacheKey = CacheKeys.brandsList(excludeId, categoryId)
    const cached = cacheService.get<IBrand[]>(cacheKey)
    if (cached) return cached

    let brands: IBrand[]
    if (excludeId && categoryId) {
      brands = await this.brandRepository.find({
        _id: { $ne: this.toObjectId(excludeId) },
        category: this.toObjectId(categoryId),
      })
    } else if (excludeId) {
      brands = await this.brandRepository.find({
        _id: { $ne: this.toObjectId(excludeId) },
      })
    } else if (categoryId) {
      brands = await this.brandRepository.find({
        category: this.toObjectId(categoryId),
      })
    } else {
      brands = await this.brandRepository.findAll()
    }

    cacheService.set(cacheKey, brands, CacheTTL.BRANDS_LIST)
    return brands
  }

  async getBrandsPaginated(pagination: PaginationOptions): Promise<PaginatedResult<IBrand>> {
    return this.brandRepository.findPaginated({}, this.normalizePagination(pagination))
  }

  async getBrandById(brandId: string): Promise<IBrand> {
    if (!this.isValidObjectId(brandId)) {
      throw new ValidationError('Invalid brand ID format')
    }

    const brand = await this.brandRepository.findById(brandId)
    if (!brand) {
      throw new NotFoundError('Brand', brandId)
    }
    return brand
  }

  async updateBrand(brandId: string, data: UpdateBrandDTO): Promise<IBrand> {
    if (!this.isValidObjectId(brandId)) {
      throw new ValidationError('Invalid brand ID format')
    }

    if (data.name) {
      const nameExists = await this.brandRepository.nameExists(data.name, brandId)
      if (nameExists) {
        throw new ConflictError('Brand name already exists')
      }
    }

    const brand = await this.brandRepository.updateById(brandId, data)
    if (!brand) {
      throw new NotFoundError('Brand', brandId)
    }

    cacheService.del(CacheKeys.brandsPattern())
    cacheService.del(CacheKeys.productsPattern())
    return brand
  }

  async deleteBrand(brandId: string): Promise<void> {
    if (!this.isValidObjectId(brandId)) {
      throw new ValidationError('Invalid brand ID format')
    }

    const brand = await this.brandRepository.deleteById(brandId)
    if (!brand) {
      throw new NotFoundError('Brand', brandId)
    }

    cacheService.del(CacheKeys.brandsPattern())
    cacheService.del(CacheKeys.productsPattern())
  }

  async getBrandsWithProductCount(): Promise<Array<IBrand & { productCount: number }>> {
    return this.brandRepository.findAllWithProductCount()
  }

  async searchBrands(query: string): Promise<IBrand[]> {
    return this.brandRepository.searchByName(query)
  }
}
