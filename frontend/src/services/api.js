import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  registerDoctor: (data) => api.post('/auth/register/doctor', data),
};

// Doctor API
export const doctorAPI = {
  getAll: () => api.get('/doctors'),
  getById: (id) => api.get(`/doctors/${id}`),
  search: (params) => api.get('/doctors/search', { params }),
  getSpecializations: () => api.get('/doctors/specializations'),
  getTimeSlots: (id) => api.get(`/doctors/${id}/timeslots`),
  getByDepartment: (deptId) => api.get(`/doctors/department/${deptId}`),
};

// Appointment API
export const appointmentAPI = {
  book: (data) => api.post('/appointments/book', data),
  reschedule: (data) => api.put('/appointments/reschedule', data),
  cancel: (data) => api.delete('/appointments/cancel', { data }),
  getHistory: () => api.get('/appointments/history'),
  getById: (id) => api.get(`/appointments/${id}`),
  updateStatus: (data) => api.put('/appointments/status', data),
};

// Admin API
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getReports: () => api.get('/admin/reports'),
};

// AI API
export const aiAPI = {
  checkSymptoms: (data) => api.post('/ai/symptom-checker', data),
  recommendDoctors: (data) => api.post('/ai/doctor-recommendation', data),
};

// Doctor Dashboard API
export const doctorDashboardAPI = {
  getAppointments: () => api.get('/doctor/appointments'),
  getTodayAppointments: () => api.get('/doctor/appointments/today'),
};

// Queue API
export const queueAPI = {
  getDoctorQueue: (doctorId) => api.get(`/queue/doctor/${doctorId}`),
};

export default api;
