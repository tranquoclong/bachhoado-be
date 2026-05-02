import { Types, FilterQuery, QueryOptions, UpdateQuery } from 'mongoose'
import { BrandModel } from '@database/models/brand.model'
import { IBrand } from '../@types/models.type'
import {
  IBrandRepository,
  CreateBrandDTO,
  UpdateBrandDTO,
} from './interfaces/brand.repository.interface'
import { PaginatedResult, PaginationOptions } from './interfaces/base.repository.interface'

export class BrandRepository implements IBrandRepository {
  async findById(id: string | Types.ObjectId): Promise<IBrand | null> {
    return BrandModel.findById(id).populate('category').lean<IBrand | null>()
  }

  async findOne(filter: FilterQuery<IBrand>): Promise<IBrand | null> {
    return BrandModel.findOne(filter).populate('category').lean<IBrand | null>()
  }

  async find(filter: FilterQuery<IBrand>, options?: QueryOptions): Promise<IBrand[]> {
    return BrandModel.find(filter, null, options).populate('category').lean<IBrand[]>()
  }

  async findPaginated(
    filter: FilterQuery<IBrand>,
    options: PaginationOptions,
  ): Promise<PaginatedResult<IBrand>> {
    const { page, limit, sort } = options
    const skip = (page - 1) * limit

    const [data, total] = await Promise.all([
      BrandModel.find(filter)
        .sort(sort || { name: 1 })
        .skip(skip)
        .limit(limit)
        .populate('category')
        .lean<IBrand[]>(),
      BrandModel.countDocuments(filter),
    ])

    return {
      data,
      pagination: {
        page,
        limit,
        page_size: Math.ceil(total / limit) || 1,
        total,
      },
    }
  }

  async create(data: CreateBrandDTO): Promise<IBrand> {
    const brand = new BrandModel(data)
    const saved = await brand.save()
    return saved.toObject() as IBrand
  }

  async updateById(
    id: string | Types.ObjectId,
    data: UpdateBrandDTO,
  ): Promise<IBrand | null> {
    return BrandModel.findByIdAndUpdate(id, data, { new: true }).populate('category').lean<IBrand | null>()
  }

  async updateMany(filter: FilterQuery<IBrand>, data: UpdateQuery<IBrand>): Promise<number> {
    const result = await BrandModel.updateMany(filter, data)
    return result.modifiedCount
  }

  async deleteById(id: string | Types.ObjectId): Promise<IBrand | null> {
    return BrandModel.findByIdAndDelete(id).lean<IBrand | null>()
  }

  async deleteMany(filter: FilterQuery<IBrand>): Promise<number> {
    const result = await BrandModel.deleteMany(filter)
    return result.deletedCount
  }

  async count(filter: FilterQuery<IBrand>): Promise<number> {
    return BrandModel.countDocuments(filter)
  }

  async exists(filter: FilterQuery<IBrand>): Promise<boolean> {
    const doc = await BrandModel.exists(filter)
    return doc !== null
  }

  async findByName(name: string): Promise<IBrand | null> {
    return BrandModel.findOne({ name }).lean<IBrand | null>()
  }

  async nameExists(name: string, excludeId?: string | Types.ObjectId): Promise<boolean> {
    const filter: FilterQuery<IBrand> = { name }
    if (excludeId) {
      filter._id = { $ne: new Types.ObjectId(excludeId.toString()) }
    }
    const doc = await BrandModel.exists(filter)
    return doc !== null
  }

  async findAll(): Promise<IBrand[]> {
    return BrandModel.find({}).sort({ name: 1 }).populate('category').lean<IBrand[]>()
  }

  async findAllWithProductCount(): Promise<Array<IBrand & { productCount: number }>> {
    const brands = await BrandModel.aggregate([
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: 'brand',
          as: 'products',
        },
      },
      {
        $project: {
          _id: 1,
          name: 1,
          productCount: { $size: '$products' },
        },
      },
      { $sort: { name: 1 } },
    ])
    return brands
  }

  async searchByName(query: string): Promise<IBrand[]> {
    const regex = new RegExp(query, 'i')
    return BrandModel.find({ name: regex }).sort({ name: 1 }).lean<IBrand[]>()
  }
}
