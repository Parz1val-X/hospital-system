import api from './axios'

export const registrarConsulta = (data) => api.post('/consultas/', data)
export const listarCIE10 = () => api.get('/consultas/cie10')