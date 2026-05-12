import api from './axios'

export const listarCitas = () => api.get('/citas/')
export const crearCita = (data) => api.post('/citas/', data)
export const actualizarEstadoCita = (id, id_estado) =>
  api.patch(`/citas/${id}/estado`, { id_estado })