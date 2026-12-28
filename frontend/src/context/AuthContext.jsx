import { createContext, useCallback, useContext, useState } from 'react'
import { SAMPLE_CURRENT_USER } from '../utils/mockData'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  // Phase 3 UI shell uses sample user when logged in; Phase 5 connects real JWT auth.
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('lumina_demo_auth')
    return saved ? JSON.parse(saved) : SAMPLE_CURRENT_USER
  })
  const [loading, setLoading] = useState(false)

  const login = useCallback(async ({ identifier }) => {
    setLoading(true)
    try {
      const demoUser = {
        ...SAMPLE_CURRENT_USER,
        username: identifier?.includes('@')
          ? SAMPLE_CURRENT_USER.username
          : identifier || SAMPLE_CURRENT_USER.username,
      }
      localStorage.setItem('lumina_demo_auth', JSON.stringify(demoUser))
      setUser(demoUser)
      return demoUser
    } finally {
      setLoading(false)
    }
  }, [])

  const register = useCallback(async ({ full_name, username, email }) => {
    setLoading(true)
    try {
      const newUser = {
        ...SAMPLE_CURRENT_USER,
        full_name,
        username: username.toLowerCase(),
        email,
      }
      localStorage.setItem('lumina_demo_auth', JSON.stringify(newUser))
      setUser(newUser)
      return newUser
    } finally {
      setLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('lumina_demo_auth')
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    setUser(null)
  }, [])

  const updateUser = useCallback((updates) => {
    setUser((prev) => {
      if (!prev) return prev
      const next = { ...prev, ...updates }
      localStorage.setItem('lumina_demo_auth', JSON.stringify(next))
      return next
    })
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
