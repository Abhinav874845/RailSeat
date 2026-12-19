import { createContext, useContext, useEffect, useState } from 'react'
import { authApi } from '../api/authApi'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('railseat_token'))
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('railseat_user')
    try {
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  })
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('railseat_token')))

  useEffect(() => {
    if (!token) {
      setLoading(false)
      return
    }
    let active = true
    authApi
      .me()
      .then((me) => {
        if (!active) return
        setUser(me)
        localStorage.setItem('railseat_user', JSON.stringify(me))
      })
      .catch(() => {
        if (!active) return
        localStorage.removeItem('railseat_token')
        localStorage.removeItem('railseat_user')
        setToken(null)
        setUser(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [token])

  const persistSession = (authResponse) => {
    localStorage.setItem('railseat_token', authResponse.token)
    localStorage.setItem('railseat_user', JSON.stringify(authResponse.user))
    setToken(authResponse.token)
    setUser(authResponse.user)
  }

  const login = async (credentials) => {
    const res = await authApi.login(credentials)
    persistSession(res)
    return res
  }

  const register = async (payload) => {
    const res = await authApi.register(payload)
    persistSession(res)
    return res
  }

  const logout = () => {
    localStorage.removeItem('railseat_token')
    localStorage.removeItem('railseat_user')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        isAuthenticated: Boolean(token && user),
        isAdmin: user?.role === 'ADMIN',
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
