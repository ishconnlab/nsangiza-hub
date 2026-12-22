import { describe, expect, it } from 'vitest'
import { navFor } from './navConfig'

describe('admin media navigation', () => {
  it('shows the media library to administrators only', () => {
    expect(navFor('ADMIN').some((item) => item.to === '/admin/media')).toBe(true)
    expect(navFor('SUPER_ADMIN').some((item) => item.to === '/admin/media')).toBe(true)
    expect(navFor('MODERATOR').some((item) => item.to === '/admin/media')).toBe(false)
    expect(navFor('USER').some((item) => item.to === '/admin/media')).toBe(false)
  })
})
