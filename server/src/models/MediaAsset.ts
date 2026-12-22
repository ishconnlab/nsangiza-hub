import { Schema, model, type InferSchemaType, type HydratedDocument } from 'mongoose'

const mediaAssetSchema = new Schema(
  {
    publicId: { type: String, required: true, unique: true, trim: true },
    secureUrl: { type: String, required: true, trim: true },
    originalName: { type: String, required: true, trim: true, maxlength: 180 },
    mime: { type: String, required: true, enum: ['image/jpeg', 'image/png', 'image/webp'] },
    format: { type: String, required: true, trim: true },
    width: { type: Number, required: true, min: 1 },
    height: { type: Number, required: true, min: 1 },
    bytes: { type: Number, required: true, min: 1 },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
)

export type MediaAssetSchema = InferSchemaType<typeof mediaAssetSchema>
export type MediaAssetDocument = HydratedDocument<MediaAssetSchema>

const MediaAsset = model('MediaAsset', mediaAssetSchema)
export default MediaAsset
