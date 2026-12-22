// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AuthContext, type AuthContextValue } from '../hooks/auth-context'
import { LandingRoute } from './guards'

const loadingAuth: AuthContextValue = {
  user: null,
  isLoading: true,
  isAuthenticated: false,
  onboardingComplete: false,
  login: async () => { throw new Error('Not used in this test') },
  register: async () => { throw new Error('Not used in this test') },
  logout: async () => {},
  setMe: () => {},
}

describe('LandingRoute', () => {
  it('renders public content while session validation is pending', () => {
    render(
      <MemoryRouter>
        <AuthContext.Provider value={loadingAuth}>
          <LandingRoute><main>Public landing content</main></LandingRoute>
        </AuthContext.Provider>
      </MemoryRouter>,
    )

    expect(screen.getByText('Public landing content')).toBeTruthy()
    expect(screen.queryByText('Checking your session…')).toBeNull()
  })
})
