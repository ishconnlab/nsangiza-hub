import { createHash, randomUUID } from 'node:crypto'
import { z } from 'zod'
import { ApiError } from './errors'

export interface CloudinaryConfig {
  cloudName: string
  apiKey: string
  apiSecret: string
}

export interface CloudinaryImage {
  publicId: string
  secureUrl: string
  format: string
  width: number
  height: number
  bytes: number
}

const uploadResponseSchema = z.object({
  public_id: z.string().min(1),
  secure_url: z.string().url().startsWith('https://'),
  format: z.string().min(1),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  bytes: z.number().int().positive(),
})

const uploadErrorSchema = z.object({ error: z.object({ message: z.string() }) })

export function cloudinarySignature(parameters: Record<string, string | number>, apiSecret: string): string {
  const serialized = Object.entries(parameters)
    .filter(([, value]) => value !== '')
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, value]) => `${key}=${value}`)
    .join('&')
  return createHash('sha1').update(`${serialized}${apiSecret}`).digest('hex')
}

export async function uploadImageToCloudinary(
  dataUrl: string,
  fileName: string,
  config: CloudinaryConfig,
): Promise<CloudinaryImage> {
  const timestamp = Math.floor(Date.now() / 1000)
  const publicId = `${randomUUID()}-${fileName.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 60)}`
  const parameters = { folder: 'nsangiza-hub', public_id: publicId, timestamp }
  const form = new FormData()
  form.set('file', dataUrl)
  form.set('api_key', config.apiKey)
  form.set('folder', parameters.folder)
  form.set('public_id', parameters.public_id)
  form.set('timestamp', String(timestamp))
  form.set('signature', cloudinarySignature(parameters, config.apiSecret))

  let response: Response
  try {
    response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudName)}/image/upload`, {
      method: 'POST',
      body: form,
    })
  } catch {
    throw new ApiError(502, 'Could not reach image storage. Please try again.', 'IMAGE_STORAGE_UNAVAILABLE')
  }

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    throw new ApiError(502, 'Image storage returned an invalid response.', 'IMAGE_STORAGE_ERROR')
  }

  const parsed = uploadResponseSchema.safeParse(payload)
  if (!response.ok || !parsed.success) {
    const providerError = uploadErrorSchema.safeParse(payload)
    throw new ApiError(
      502,
      providerError.success ? `Image upload failed: ${providerError.data.error.message}` : 'Image upload failed.',
      'IMAGE_UPLOAD_FAILED',
    )
  }

  return {
    publicId: parsed.data.public_id,
    secureUrl: parsed.data.secure_url,
    format: parsed.data.format,
    width: parsed.data.width,
    height: parsed.data.height,
    bytes: parsed.data.bytes,
  }
}
