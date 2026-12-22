import { Router } from 'express'
import { z } from 'zod'
import { env } from '../config/env'
import { ApiError, asyncHandler } from '../lib/errors'
import { decodeImageDataUrl, MAX_IMAGE_BYTES } from '../lib/imageUpload'
import { uploadImageToCloudinary } from '../lib/cloudinary'
import { ok } from '../lib/response'
import { requireAuth, requireRole, type AuthedRequest } from '../middleware/auth'
import AuditLog from '../models/AuditLog'
import MediaAsset from '../models/MediaAsset'

const router = Router()
router.use(requireAuth, requireRole('ADMIN', 'SUPER_ADMIN'))

const uploadSchema = z.object({
  fileName: z.string().trim().min(1).max(180),
  dataUrl: z.string().min(1).max(Math.ceil(MAX_IMAGE_BYTES / 3) * 4 + 64),
})

function serializeAsset(asset: {
  _id: unknown
  publicId: string
  secureUrl: string
  originalName: string
  format: string
  width: number
  height: number
  bytes: number
  createdAt: Date
}) {
  return {
    id: String(asset._id),
    publicId: asset.publicId,
    secureUrl: asset.secureUrl,
    originalName: asset.originalName,
    format: asset.format,
    width: asset.width,
    height: asset.height,
    bytes: asset.bytes,
    createdAt: asset.createdAt,
  }
}

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const assets = await MediaAsset.find().sort({ createdAt: -1 }).limit(100).lean()
    res.json(ok({ assets: assets.map(serializeAsset) }))
  }),
)

router.post(
  '/upload',
  asyncHandler(async (req: AuthedRequest, res) => {
    const body = uploadSchema.parse(req.body)
    const { cloudinaryCloudName, cloudinaryApiKey, cloudinaryApiSecret } = env
    if (!cloudinaryCloudName || !cloudinaryApiKey || !cloudinaryApiSecret) {
      throw new ApiError(503, 'Image storage is not configured. Add the Cloudinary credentials to the API environment.', 'IMAGE_STORAGE_NOT_CONFIGURED')
    }

    const { mime } = decodeImageDataUrl(body.dataUrl)
    const image = await uploadImageToCloudinary(body.dataUrl, body.fileName, {
      cloudName: cloudinaryCloudName,
      apiKey: cloudinaryApiKey,
      apiSecret: cloudinaryApiSecret,
    })
    const asset = await MediaAsset.create({
      ...image,
      originalName: body.fileName,
      uploadedBy: req.userId,
      mime,
    })
    await AuditLog.create({
      actor: String(req.userId),
      action: 'admin.media.upload',
      resource: 'MediaAsset',
      resourceId: String(asset._id),
    })

    res.status(201).json(ok({ asset: serializeAsset(asset) }, 'Image uploaded.'))
  }),
)

export default router
