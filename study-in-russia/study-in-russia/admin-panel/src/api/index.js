import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL: API_URL });

// Auto-attach token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('adminToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('adminToken');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  login: (data) => api.post('/auth/admin/login', data),
  me: () => api.get('/auth/me')
};

export const universitiesAPI = {
  getAll: (params) => api.get('/universities', { params }),
  getOne: (id) => api.get(`/universities/${id}`),
  create: (data) => api.post('/universities', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, data) => api.put(`/universities/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => api.delete(`/universities/${id}`),
  addSpecialization: (id, data) => api.post(`/universities/${id}/specializations`, data),
  updateSpecialization: (id, specId, data) => api.put(`/universities/${id}/specializations/${specId}`, data),
  deleteSpecialization: (id, specId) => api.delete(`/universities/${id}/specializations/${specId}`)
};

export const citiesAPI = {
  getAll: () => api.get('/cities'),
  getOne: (id) => api.get(`/cities/${id}`),
  create: (data) => api.post('/cities', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, data) => api.put(`/cities/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => api.delete(`/cities/${id}`)
};

export const documentsAPI = {
  getAll: (params) => api.get('/documents', { params }),
  create: (data) => api.post('/documents', data),
  update: (id, data) => api.put(`/documents/${id}`, data),
  delete: (id) => api.delete(`/documents/${id}`)
};

export const applicationsAPI = {
  getAll: (params) => api.get('/applications', { params }),
  getOne: (id) => api.get(`/applications/${id}`),
  updateStatus: (id, data) => api.put(`/applications/${id}/status`, data),
  updateDocStatus: (id, docId, data) => api.put(`/applications/${id}/documents/${docId}`, data),
  getStats: () => api.get('/applications/admin/stats')
};

export const chatAPI = {
  getAll: () => api.get('/chat'),
  getOne: (id) => api.get(`/chat/${id}`),
  reply: (id, data) => api.post(`/chat/${id}/reply`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  markRead: (id) => api.put(`/chat/${id}/read`)
};

export const currencyAPI = {
  get: () => api.get('/currency'),
  update: (data) => api.put('/currency', data)
};

export const studyInfoAPI = {
  get: () => api.get('/study-info'),
  update: (data) => api.put('/study-info', data),
  manualTranslation: (data) => api.put('/study-info/manual-translation', data)
};

export const notificationsAPI = {
  send: (data) => api.post('/notifications/send', data)
};

export const translationsAPI = {
  get: (model, id) => api.get(`/translations/${model}/${id}`),
  update: (model, id, data) => api.put(`/translations/${model}/${id}`, data),
  retranslate: (model, id, data) => api.post(`/translations/${model}/${id}/retranslate`, data),
  translate: (data) => api.post('/translations/translate', data)
};

export default api;
