import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Response interceptor for unified error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message || 'Something went wrong. Please try again.';
    return Promise.reject({ ...error, message });
  }
);

export const employeeService = {
  // Fetch employees with filters
  getAll: (params) => api.get('/employees', { params }),

  // Get single employee
  getById: (id) => api.get(`/employees/${id}`),

  // Create
  create: (data) => api.post('/employees', data),

  // Update
  update: (id, data) => api.put(`/employees/${id}`, data),

  // Soft delete
  delete: (id) => api.delete(`/employees/${id}`),

  // Check email uniqueness
  checkEmail: (email, excludeId = null) =>
    api.get('/employees/check-email', { params: { email, excludeId } }),
};

export default api;
