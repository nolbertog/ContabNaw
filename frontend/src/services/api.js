import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token JWT
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor para manejar errores de autenticación
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  profile: () => api.get('/auth/profile'),
};

// Clientes
export const clientesAPI = {
  list: (params) => api.get('/clientes', { params }),
  getById: (id) => api.get(`/clientes/${id}`),
  create: (data) => api.post('/clientes', data),
  update: (id, data) => api.put(`/clientes/${id}`, data),
  remove: (id) => api.delete(`/clientes/${id}`),
  assignServices: (id, serviciosIds) => api.post(`/clientes/${id}/servicios`, { serviciosIds }),
  getNotas: (idCliente) => api.get(`/clientes/${idCliente}/notas`),
  createNota: (idCliente, data) => api.post(`/clientes/${idCliente}/notas`, data),
  getPagos: (idCliente) => api.get(`/clientes/${idCliente}/pagos`),
  getCredenciales: (idCliente) => api.get(`/clientes/${idCliente}/credenciales`),
  createCredencial: (idCliente, data, masterKey) => api.post(`/clientes/${idCliente}/credenciales`, { ...data, masterKey }),
};

// Pagos
export const pagosAPI = {
  list: (params) => api.get('/pagos', { params }),
  getById: (id) => api.get(`/pagos/${id}`),
  create: (data) => api.post('/pagos', data),
  update: (id, data) => api.put(`/pagos/${id}`, data),
  remove: (id) => api.delete(`/pagos/${id}`),
};

// Dashboard
export const dashboardAPI = {
  getKPIs: () => api.get('/dashboard/kpis'),
  getIngresosMensuales: () => api.get('/dashboard/ingresos-mensuales'),
  getEstadoClientes: () => api.get('/dashboard/estado-clientes'),
  getPagosPorMes: () => api.get('/dashboard/pagos-por-mes'),
  getServiciosMasContratados: () => api.get('/dashboard/servicios-mas-contratados'),
  getAlertas: () => api.get('/dashboard/alertas'),
  getUltimosPagos: () => api.get('/dashboard/ultimos-pagos'),
  getClientesMorosos: () => api.get('/dashboard/clientes-morosos'),
};

// Servicios
export const serviciosAPI = {
  list: () => api.get('/servicios'),
  create: (data) => api.post('/servicios', data),
  update: (id, data) => api.put(`/servicios/${id}`, data),
  remove: (id) => api.delete(`/servicios/${id}`),
};

// Credenciales
export const credencialesAPI = {
  update: (id, data, masterKey) => api.put(`/credenciales/${id}`, { ...data, masterKey }),
  remove: (id) => api.delete(`/credenciales/${id}`),
  reveal: (id, masterKey) => api.post(`/credenciales/${id}/reveal`, { masterKey }),
};

// Notas
export const notasAPI = {
  update: (id, data) => api.put(`/notas/${id}`, data),
  remove: (id) => api.delete(`/notas/${id}`),
};

export default api;
