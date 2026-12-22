import { describe, expect, it } from 'vitest'
import { hasAllowedDocumentSignature } from './fileValidation'

describe('verification document validation', () => {
  it('accepts a PDF signature', () => {
    expect(hasAllowedDocumentSignature(Buffer.from('%PDF-1.7\ntest'), 'application/pdf')).toBe(true)
  })

  it('accepts common image signatures', () => {
    expect(hasAllowedDocumentSignature(Buffer.from([0xff, 0xd8, 0xff, 0xe0]), 'image/jpeg')).toBe(true)
    expect(hasAllowedDocumentSignature(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), 'image/png')).toBe(true)
  })

  it('rejects mismatched or disallowed contents', () => {
    expect(hasAllowedDocumentSignature(Buffer.from('not a pdf'), 'application/pdf')).toBe(false)
    expect(hasAllowedDocumentSignature(Buffer.from('plain text'), 'text/plain')).toBe(false)
  })
})
