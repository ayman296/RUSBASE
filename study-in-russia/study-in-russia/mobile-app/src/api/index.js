import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const API_URL = 'http://localhost:5000/api'; // Change to your server IP for device testing

const api = axios.create({ baseURL: API_URL, timeout: 15000 });

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('userToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  async (err) => {
    if (err.response?.status === 401) {
      await AsyncStorage.removeItem('userToken');
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  register: (d) => api.post('/auth/register', d),
  login: (d) => api.post('/auth/login', d),
  me: () => api.get('/auth/me'),
  updateProfile: (d) => api.put('/auth/profile', d),
  updatePassword: (d) => api.put('/auth/password', d),
  updateFcmToken: (d) => api.put('/auth/fcm-token', d),
};

export const universitiesAPI = {
  getAll: (p) => api.get('/universities', { params: p }),
  getOne: (id) => api.get(`/universities/${id}`),
  searchSpecialization: (p) => api.get('/universities/search-specialization', { params: p }),
};

export const citiesAPI = {
  getAll: () => api.get('/cities'),
  getOne: (id) => api.get(`/cities/${id}`),
};

export const documentsAPI = {
  getAll: (p) => api.get('/documents', { params: p }),
};

export const applicationsAPI = {
  getMy: () => api.get('/applications/my'),
  getOne: (id) => api.get(`/applications/${id}`),
  submit: (fd) => api.post('/applications', fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
};

export const chatAPI = {
  getMy: () => api.get('/chat/my'),
  sendMessage: (fd) => api.post('/chat/my/message', fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
  markRead: () => api.put('/chat/my/read'),
};

export const currencyAPI = {
  get: () => api.get('/currency'),
};

export const studyInfoAPI = {
  get: () => api.get('/study-info'),
};

export default api;
