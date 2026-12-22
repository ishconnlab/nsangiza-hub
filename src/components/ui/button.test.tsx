// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Link } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { Button } from './button'

describe('Button', () => {
  it('supports a single semantic link child with asChild', () => {
    render(
      <MemoryRouter>
        <Button asChild>
          <Link to="/services">Explore services</Link>
        </Button>
      </MemoryRouter>,
    )

    const link = screen.getByRole('link', { name: 'Explore services' })
    expect(link.getAttribute('href')).toBe('/services')
    expect(link.classList.contains('bg-hub-primary')).toBe(true)
    expect(screen.queryByRole('button')).toBeNull()
  })
})
