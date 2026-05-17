import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const refresh = localStorage.getItem('refresh_token');
        const res = await axios.post('/api/token/refresh/', { refresh });
        localStorage.setItem('access_token', res.data.access);
        original.headers.Authorization = `Bearer ${res.data.access}`;
        return api(original);
      } catch {
        localStorage.clear();
        window.location.href = '/';
      }
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  login: (data) => api.post('/auth/login/', data),
  register: (data) => api.post('/auth/register/', data),
  profile: () => api.get('/auth/profile/'),
  updateProfile: (data) => api.patch('/auth/profile/', data),
};

// Orders
export const ordersAPI = {
  list: (params) => api.get('/orders/', { params }),
  get: (id) => api.get(`/orders/${id}/`),
  create: (data) => api.post('/orders/', data),
  update: (id, data) => api.patch(`/orders/${id}/`, data),
  delete: (id) => api.delete(`/orders/${id}/`),
  validate: (id) => api.post(`/orders/${id}/validate/`),
  assign: (id, data) => api.post(`/orders/${id}/assign/`, data),
  autoAssign: (order_id) => api.post('/orders/auto-assign/', { order_id }),
  startDelivery: (id) => api.post(`/orders/${id}/start/`),
  markDelivered: (id) => api.post(`/orders/${id}/deliver/`),
  stats: () => api.get('/orders/stats/'),
  geo: () => api.get('/orders/geo/'),
};

// Vehicles
export const vehiclesAPI = {
  list: () => api.get('/vehicles/vehicles/'),
  create: (data) => api.post('/vehicles/vehicles/', data),
  update: (id, data) => api.patch(`/vehicles/vehicles/${id}/`, data),
  delete: (id) => api.delete(`/vehicles/vehicles/${id}/`),
  drivers: () => api.get('/vehicles/drivers/'),
  createDriver: (data) => api.post('/vehicles/drivers/', data),
  updateDriver: (id, data) => api.patch(`/vehicles/drivers/${id}/`, data),
  deleteDriver: (id) => api.delete(`/vehicles/drivers/${id}/`),
};

// Tracking
export const trackingAPI = {
  history: (orderId) => api.get(`/tracking/${orderId}/history/`),
  livePositions: () => api.get('/tracking/live/'),
};

export default api;
