import { useAuth } from '../context/AuthContext'

// Muestra children solo si el usuario tiene alguno de los roles indicados
// fallback: qué mostrar si no tiene permiso (por defecto nada)
export default function RolGuard({ roles = [], fallback = null, children }) {
  const { hasRole } = useAuth()
  return hasRole(...roles) ? children : fallback
}