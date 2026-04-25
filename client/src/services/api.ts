import axios from 'axios';

const API = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — attach JWT
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('driveease_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor — handle errors
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('driveease_token');
      localStorage.removeItem('driveease_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ===== Auth =====
export const authAPI = {
  register: (data: any) => API.post('/auth/register', data),
  login: (data: any) => API.post('/auth/login', data),
  getMe: () => API.get('/auth/me'),
  updatePassword: (data: any) => API.put('/auth/password', data),
};

// ===== Users =====
export const userAPI = {
  getUsers: (params?: any) => API.get('/users', { params }),
  getUser: (id: string) => API.get(`/users/${id}`),
  updateUser: (id: string, data: any) => API.put(`/users/${id}`, data),
  updateRole: (id: string, data: any) => API.put(`/users/${id}/role`, data),
  toggleStatus: (id: string) => API.put(`/users/${id}/status`),
  lookup: (params: any) => API.get('/users/lookup', { params }),
};

// ===== Vehicles =====
export const vehicleAPI = {
  getVehicles: (params?: any) => API.get('/vehicles', { params }),
  getVehicle: (id: string) => API.get(`/vehicles/${id}`),
  createVehicle: (data: FormData) => API.post('/vehicles', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateVehicle: (id: string, data: FormData) => API.put(`/vehicles/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteVehicle: (id: string) => API.delete(`/vehicles/${id}`),
  checkAvailability: (id: string, params: any) => API.get(`/vehicles/${id}/availability`, { params }),
  compare: (ids: string) => API.get('/vehicles/compare', { params: { ids } }),
};

// ===== Bookings =====
export const bookingAPI = {
  createBooking: (data: any) => API.post('/bookings', data),
  getBookings: (params?: any) => API.get('/bookings', { params }),
  getBooking: (id: string) => API.get(`/bookings/${id}`),
  updateStatus: (id: string, data: any) => API.put(`/bookings/${id}/status`, data),
  cancelBooking: (id: string) => API.put(`/bookings/${id}/cancel`),
  getSchedule: (params: { startDate: string, endDate: string, branchId?: string }) => API.get('/bookings', { params: { ...params, limit: 100 } }),
};

// ===== Payments =====
export const paymentAPI = {
  getStripeKey: () => API.get('/payments/stripe-key'),
  createPaymentIntent: (data: { bookingId: string }) => API.post('/payments/create-payment-intent', data),
  confirmPayment: (data: { paymentIntentId: string; paymentMethod?: string }) => API.post('/payments/confirm', data),
  confirmCashPayment: (data: { bookingId: string }) => API.post('/payments/confirm-cash', data),
  getPayments: (params?: any) => API.get('/payments', { params }),
  processRefund: (id: string, data?: any) => API.put(`/payments/${id}/refund`, data),
};

// ===== Damage Reports =====
export const damageAPI = {
  getReports: (params?: any) => API.get('/damage', { params }),
  createReport: (data: FormData) => API.post('/damage', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  resolveReport: (id: string, data?: any) => API.put(`/damage/${id}/resolve`, data),
};

// ===== Reviews =====
export const reviewAPI = {
  getVehicleReviews: (vehicleId: string, params?: any) => API.get(`/reviews/vehicle/${vehicleId}`, { params }),
  createReview: (data: any) => API.post('/reviews', data),
};

// ===== Notifications =====
export const notificationAPI = {
  getNotifications: (params?: any) => API.get('/notifications', { params }),
  markAsRead: (id: string) => API.put(`/notifications/${id}/read`),
  markAllAsRead: () => API.put('/notifications/read-all'),
  broadcast: (data: any) => API.post('/notifications/broadcast', data),
};

// ===== Admin =====
export const adminAPI = {
  getDashboard: () => API.get('/admin/dashboard'),
  getBranchDashboard: () => API.get('/admin/branch-dashboard'),
  getBranches: () => API.get('/admin/branches'),
  createBranch: (data: any) => API.post('/admin/branches', data),
  updateBranch: (id: string, data: any) => API.put(`/admin/branches/${id}`, data),
  deleteBranch: (id: string) => API.delete(`/admin/branches/${id}`),
  getPromos: () => API.get('/admin/promos'),
  createPromo: (data: any) => API.post('/admin/promos', data),
  validatePromo: (code: string) => API.get(`/admin/promos/validate/${code}`),
  togglePromo: (id: string) => API.put(`/admin/promos/${id}/toggle`),
};

// ===== Maintenance =====
export const maintenanceAPI = {
  getLogs: (params?: any) => API.get('/maintenance', { params }),
  createLog: (data: any) => API.post('/maintenance', data),
  updateLog: (id: string, data: any) => API.put(`/maintenance/${id}`, data),
  getUpcoming: () => API.get('/maintenance', { params: { upcoming: 'true', limit: 50 } }),
};

export default API;
