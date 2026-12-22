import { describe, expect, it } from 'vitest'
import { decodeImageDataUrl, MAX_IMAGE_BYTES } from './imageUpload'

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])

describe('image upload validation', () => {
  it('accepts a supported image with a matching file signature', () => {
    const result = decodeImageDataUrl(`data:image/png;base64,${PNG_SIGNATURE.toString('base64')}`)
    expect(result.mime).toBe('image/png')
    expect(result.buffer.equals(PNG_SIGNATURE)).toBe(true)
  })

  it('rejects unsupported or mismatched image data', () => {
    expect(() => decodeImageDataUrl('data:image/gif;base64,R0lGODlh')).toThrow('Upload a JPG, PNG or WebP image.')
    expect(() => decodeImageDataUrl(`data:image/jpeg;base64,${PNG_SIGNATURE.toString('base64')}`)).toThrow(
      'The uploaded image contents do not match the declared type.',
    )
  })

  it('rejects images larger than 5 MB', () => {
    const oversized = Buffer.alloc(MAX_IMAGE_BYTES + 1)
    PNG_SIGNATURE.copy(oversized)
    const dataUrl = `data:image/png;base64,${oversized.toString('base64')}`
    expect(() => decodeImageDataUrl(dataUrl)).toThrow('Image is too large. Maximum size is 5 MB.')
  })
})
