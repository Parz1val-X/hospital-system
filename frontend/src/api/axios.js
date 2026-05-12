import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8000',
  timeout: 10000,
})

// Interceptor de request: adjunta el JWT en cada llamada automáticamente
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('hospital_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Interceptor de response: si el backend responde 401, borra la sesión
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('hospital_token')
      localStorage.removeItem('hospital_user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api