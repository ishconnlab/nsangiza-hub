import { afterEach, describe, expect, it, vi } from 'vitest'
import { cloudinarySignature, uploadImageToCloudinary } from './cloudinary'

describe('Cloudinary image uploads', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('signs sorted upload parameters with SHA-1', () => {
    expect(cloudinarySignature(
      { timestamp: 123, public_id: 'test-image', folder: 'nsangiza-hub' },
      'secret',
    )).toBe('cdd794b3172a8dcbeeed8d56be314c17a2b72f62')
  })

  it('sends a signed data URL without sending the API secret', async () => {
    const submittedForms: FormData[] = []
    const mockFetch = vi.fn(async (_input: string | URL | Request, init?: RequestInit) => {
      if (init?.body instanceof FormData) submittedForms.push(init.body)
      return new Response(JSON.stringify({
        public_id: 'nsangiza-hub/test-image',
        secure_url: 'https://res.cloudinary.com/example/image/upload/test-image.webp',
        format: 'webp',
        width: 320,
        height: 240,
        bytes: 4096,
      }), { status: 200, headers: { 'Content-Type': 'application/json' } })
    })
    vi.stubGlobal('fetch', mockFetch)

    const dataUrl = 'data:image/png;base64,iVBORw0KGgo='
    const image = await uploadImageToCloudinary(dataUrl, 'team-photo.png', {
      cloudName: 'example',
      apiKey: 'test-key',
      apiSecret: 'test-secret',
    })

    const submittedForm = submittedForms[0]
    if (!submittedForm) throw new Error('Cloudinary request was not sent.')
    expect(image.secureUrl).toBe('https://res.cloudinary.com/example/image/upload/test-image.webp')
    expect(submittedForm.get('file')).toBe(dataUrl)
    expect(submittedForm.get('api_key')).toBe('test-key')
    expect(submittedForm.get('api_secret')).toBeNull()
    const timestamp = Number(submittedForm.get('timestamp'))
    const publicId = submittedForm.get('public_id')
    expect(typeof publicId).toBe('string')
    expect(submittedForm.get('signature')).toBe(cloudinarySignature({
      folder: 'nsangiza-hub',
      public_id: typeof publicId === 'string' ? publicId : '',
      timestamp,
    }, 'test-secret'))
  })
})
