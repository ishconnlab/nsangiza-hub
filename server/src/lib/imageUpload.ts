import { ApiError } from './errors'
import { hasAllowedDocumentSignature } from './fileValidation'

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024

const DATA_URL_PATTERN = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/

export function decodeImageDataUrl(dataUrl: string): { mime: string; buffer: Buffer } {
  const match = DATA_URL_PATTERN.exec(dataUrl)
  if (!match) throw ApiError.badRequest('Upload a JPG, PNG or WebP image.')

  const mime = match[1]
  const encoded = match[2]
  const buffer = Buffer.from(encoded, 'base64')
  if (buffer.length === 0 || buffer.toString('base64') !== encoded) {
    throw ApiError.badRequest('That image appears to be empty or invalid.')
  }
  if (buffer.length > MAX_IMAGE_BYTES) {
    throw ApiError.badRequest('Image is too large. Maximum size is 5 MB.')
  }
  if (!hasAllowedDocumentSignature(buffer, mime)) {
    throw ApiError.badRequest('The uploaded image contents do not match the declared type.')
  }

  return { mime, buffer }
}
