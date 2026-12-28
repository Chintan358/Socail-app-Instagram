import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import ProtectedRoute from '../components/common/ProtectedRoute'
import { AuthProvider } from '../context/AuthContext'
import { ToastProvider } from '../context/ToastContext'
import LoginPage from '../pages/auth/LoginPage'
import RegisterPage from '../pages/auth/RegisterPage'

vi.mock('../services/authService', () => ({
  authService: {
    getMe: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
  },
}))

function renderWithProviders(ui, initialEntries = ['/']) {
  return render(
    <ToastProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
      </AuthProvider>
    </ToastProvider>
  )
}

describe('Auth UI & ProtectedRoute', () => {
  it('shows validation error on empty login submit', () => {
    renderWithProviders(<LoginPage />, ['/login'])
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))
    expect(
      screen.getByText(/please enter your email\/username and password/i)
    ).toBeInTheDocument()
  })

  it('shows error when registration passwords do not match', () => {
    renderWithProviders(<RegisterPage />, ['/register'])
    fireEvent.change(screen.getByLabelText(/full name/i), {
      target: { value: 'Alex' },
    })
    fireEvent.change(screen.getByLabelText(/username/i), {
      target: { value: 'alex' },
    })
    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'alex@example.com' },
    })
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: 'Password123!' },
    })
    fireEvent.change(screen.getByLabelText(/confirm password/i), {
      target: { value: 'Mismatch123!' },
    })
    fireEvent.click(screen.getByRole('button', { name: /create account/i }))
    expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument()
  })

  it('redirects unauthenticated users from ProtectedRoute to /login', async () => {
    localStorage.clear()
    renderWithProviders(
      <Routes>
        <Route path="/login" element={<div>Login Screen</div>} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <div>Private Feed</div>
            </ProtectedRoute>
          }
        />
      </Routes>,
      ['/']
    )
    expect(await screen.findByText('Login Screen')).toBeInTheDocument()
  })
})
