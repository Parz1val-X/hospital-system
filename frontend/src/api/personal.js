import api from './axios'

export const listarPersonal = () => api.get('/personal/')