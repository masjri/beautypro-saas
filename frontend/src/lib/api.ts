import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth API
export const authApi = {
  register: (data: { email: string; password: string; name: string; businessName: string }) =>
    api.post('/api/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/api/auth/login', data),
  me: () => api.get('/api/auth/me'),
};

// Services API
export const servicesApi = {
  list: (category?: string) => api.get('/api/services', { params: { category } }),
  create: (data: any) => api.post('/api/services', data),
  update: (id: string, data: any) => api.put(`/api/services/${id}`, data),
  delete: (id: string) => api.delete(`/api/services/${id}`),
};

// Bookings API
export const bookingsApi = {
  list: (params?: any) => api.get('/api/bookings', { params }),
  today: () => api.get('/api/bookings/today'),
  calendar: (month?: string) => api.get('/api/bookings/calendar', { params: { month } }),
  create: (data: any) => api.post('/api/bookings', data),
  get: (id: string) => api.get(`/api/bookings/${id}`),
  updateStatus: (id: string, status: string, reason?: string) =>
    api.post(`/api/bookings/${id}/status`, { status, cancellationReason: reason }),
  delete: (id: string) => api.delete(`/api/bookings/${id}`),
};

// Clients API
export const clientsApi = {
  list: (search?: string) => api.get('/api/clients', { params: { search } }),
  get: (id: string) => api.get(`/api/clients/${id}`),
  update: (id: string, data: any) => api.put(`/api/clients/${id}`, data),
};

// Invoices API
export const invoicesApi = {
  list: (status?: string) => api.get('/api/invoices', { params: { status } }),
  create: (data: any) => api.post('/api/invoices', data),
  get: (id: string) => api.get(`/api/invoices/${id}`),
  pay: (id: string, data: any) => api.post(`/api/invoices/${id}/pay`, data),
};

// Dashboard API
export const dashboardApi = {
  stats: () => api.get('/api/dashboard/stats'),
  analytics: (period?: string) => api.get('/api/dashboard/analytics', { params: { period } }),
};

// Settings API
export const settingsApi = {
  get: () => api.get('/api/settings'),
  update: (data: any) => api.put('/api/settings', data),
  calculateTravelFee: (lat: number, lng: number) =>
    api.post('/api/settings/calculate-travel-fee', { clientLatitude: lat, clientLongitude: lng }),
};

// Public API (no auth)
export const publicApi = {
  getBookingPage: (slug: string) => api.get(`/api/public/book/${slug}`),
  getCalendar: (slug: string, month?: string) => api.get(`/api/public/calendar/${slug}`, { params: { month } }),
  submitBooking: (slug: string, data: any) => api.post(`/api/public/book/${slug}`, data),
  getPortfolio: (slug: string) => api.get(`/api/public/portfolio/${slug}`),
  getServices: (slug: string) => api.get(`/api/public/services/${slug}`),
};
