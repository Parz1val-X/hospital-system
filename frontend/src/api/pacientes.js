import api from './axios'

export const listarPacientes = () => api.get('/pacientes/')
export const obtenerPaciente = (id) => api.get(`/pacientes/${id}`)
export const crearPaciente = (data) => api.post('/pacientes/', data)