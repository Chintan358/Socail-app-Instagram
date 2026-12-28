import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { extractApiError } from '../services/api'
import { authService } from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const clearSession = useCallback(() => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    setUser(null)
  }, [])

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('access_token')
      if (!token) {
        setLoading(false)
        return
      }
      try {
        const me = await authService.getMe()
        setUser(me)
      } catch {
        clearSession()
      } finally {
        setLoading(false)
      }
    }
    initAuth()

    const handleForceLogout = () => clearSession()
    window.addEventListener('auth:logout', handleForceLogout)
    return () => window.removeEventListener('auth:logout', handleForceLogout)
  }, [clearSession])

  const login = useCallback(async ({ identifier, password }) => {
    try {
      const data = await authService.login({ identifier, password })
      localStorage.setItem('access_token', data.access)
      localStorage.setItem('refresh_token', data.refresh)
      setUser(data.user)
      return data.user
    } catch (err) {
      throw new Error(extractApiError(err, 'Invalid credentials.'))
    }
  }, [])

  const register = useCallback(async (payload) => {
    try {
      const data = await authService.register(payload)
      localStorage.setItem('access_token', data.access)
      localStorage.setItem('refresh_token', data.refresh)
      setUser(data.user)
      return data.user
    } catch (err) {
      throw new Error(extractApiError(err, 'Registration failed.'))
    }
  }, [])

  const logout = useCallback(async () => {
    const refresh = localStorage.getItem('refresh_token')
    clearSession()
    if (refresh) {
      try {
        await authService.logout(refresh)
      } catch {
        // Ignore network errors on logout
      }
    }
  }, [clearSession])

  const updateUser = useCallback((updates) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : prev))
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        loading,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
