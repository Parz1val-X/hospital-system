import api from './axios'

export const alertasCaducidad = (dias = 30) =>
  api.get('/farmacia/alertas-caducidad', { params: { dias } })

export const crearReceta = (receta, detalle) =>
  api.post('/farmacia/recetas', receta, { params: { detalle } })

export const registrarDispensacion = (data) =>
  api.post('/farmacia/dispensaciones', data)

export const obtenerMedicamentos = () =>
  api.get('/farmacia/medicamentos')

export const crearMedicamento = (data) =>
  api.post('/farmacia/medicamentos', data)

export const crearLote = (data) =>
  api.post('/farmacia/lotes', data)