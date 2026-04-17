import { createContext, useContext, useEffect, useMemo, useState } from 'react'

import api from '../api/axios.js'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      void fetchMe()
    } else {
      setLoading(false)
    }
  }, [])

  const fetchMe = async () => {
    try {
      const response = await api.get('/auth/me')
      setUser(response.data.data)
    } catch {
      localStorage.removeItem('token')
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  const login = async (email, password) => {
    const response = await api.post('/auth/login', { email, password })
    const { token, user: loggedInUser } = response.data.data
    localStorage.setItem('token', token)
    setUser(loggedInUser)
    return response.data
  }

  const signup = async (payload) => {
    const response = await api.post('/auth/register', payload)
    const { token, user: registeredUser } = response.data.data
    localStorage.setItem('token', token)
    setUser(registeredUser)
    return response.data
  }

  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
  }

  const updateCurrentUser = (nextUser) => {
    setUser(nextUser)
  }

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      signup,
      logout,
      fetchMe,
      updateCurrentUser,
    }),
    [user, loading]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }

  return context
}
