import { createContext, useContext, useState, useCallback } from 'react'
import { login as apiLogin, logout as apiLogout } from '../api/auth'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  // Recupera sesión previa del localStorage al cargar la app
  const [token, setToken] = useState(() => localStorage.getItem('hospital_token'))
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('hospital_user')
    return raw ? JSON.parse(raw) : null
  })

  const login = useCallback(async (email, password) => {
    const { data } = await apiLogin(email, password)
    localStorage.setItem('hospital_token', data.access_token)
    localStorage.setItem('hospital_user', JSON.stringify({
      id: data.usuario_id,
      roles: data.roles,
    }))
    setToken(data.access_token)
    setUser({ id: data.usuario_id, roles: data.roles })
    return data
  }, [])

  const logout = useCallback(async () => {
    try { await apiLogout() } catch (_) {}
    localStorage.removeItem('hospital_token')
    localStorage.removeItem('hospital_user')
    setToken(null)
    setUser(null)
  }, [])

  // Utilidad: saber si el usuario tiene al menos uno de los roles requeridos
  const hasRole = useCallback((...roles) => {
    if (!user?.roles) return false
    return roles.some((r) => user.roles.includes(r))
  }, [user])

  return (
    <AuthContext.Provider value={{ token, user, login, logout, hasRole }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)