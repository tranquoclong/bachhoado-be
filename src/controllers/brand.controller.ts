import { Request, Response } from 'express'
import { responseSuccess, ErrorHandler } from '@utils/response'
import { STATUS } from '@constants/status'
import { brandService } from '../container'
import { NotFoundError, ValidationError, ConflictError } from '@services/base.service'

const addBrand = async (req: Request, res: Response) => {
  try {
    const name: string = req.body.name
    const logo: string = req.body.logo
    const category: string = req.body.category
    const brand = await brandService.createBrand({ name, logo, category })
    const response = {
      message: 'Tạo Brand thành công',
      data: brand,
    }
    return responseSuccess(res, response)
  } catch (error) {
    if (error instanceof ConflictError) {
      throw new ErrorHandler(STATUS.BAD_REQUEST, error.message)
    }
    throw error
  }
}

const getBrands = async (req: Request, res: Response) => {
  const { exclude, category } = req.query
  const brands = await brandService.getBrands(exclude as string | undefined, category as string | undefined)
  const response = {
    message: 'Lấy brands thành công',
    data: brands,
  }
  return responseSuccess(res, response)
}

const getBrand = async (req: Request, res: Response) => {
  try {
    const brand = await brandService.getBrandById(req.params.brand_id as string)
    const response = {
      message: 'Lấy brand thành công',
      data: brand,
    }
    return responseSuccess(res, response)
  } catch (error) {
    if (error instanceof NotFoundError || error instanceof ValidationError) {
      throw new ErrorHandler(STATUS.BAD_REQUEST, 'Không tìm thấy Brand')
    }
    throw error
  }
}

const updateBrand = async (req: Request, res: Response) => {
  try {
    const { name, logo, category } = req.body
    const brand = await brandService.updateBrand(req.params.brand_id as string, { name, logo, category })
    const response = {
      message: 'Cập nhật brand thành công',
      data: brand,
    }
    return responseSuccess(res, response)
  } catch (error) {
    if (error instanceof NotFoundError || error instanceof ValidationError) {
      throw new ErrorHandler(STATUS.BAD_REQUEST, 'Không tìm thấy Brand')
    }
    if (error instanceof ConflictError) {
      throw new ErrorHandler(STATUS.BAD_REQUEST, error.message)
    }
    throw error
  }
}

const deleteBrand = async (req: Request, res: Response) => {
  try {
    await brandService.deleteBrand(req.params.brand_id as string)
    return responseSuccess(res, { message: 'Xóa thành công' })
  } catch (error) {
    if (error instanceof NotFoundError || error instanceof ValidationError) {
      throw new ErrorHandler(STATUS.BAD_REQUEST, 'Không tìm thấy Brand')
    }
    throw error
  }
}

const brandController = {
  addBrand,
  getBrand,
  getBrands,
  updateBrand,
  deleteBrand,
}

export default brandController
