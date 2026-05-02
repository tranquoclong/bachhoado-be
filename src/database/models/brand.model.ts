import mongoose, { Schema } from 'mongoose'

const BrandSchema = new Schema({
  name: String,
  logo: String,
  category: { type: mongoose.SchemaTypes.ObjectId, ref: 'categories' },
})

BrandSchema.index({ name: 1, category: 1 })

export const BrandModel = mongoose.model('brands', BrandSchema)
