import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json'
    }
});

// Add token to requests if it exists
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Category API
export const categoryAPI = {
    getAll: () => api.get('/categories'),
    getOne: (id) => api.get(`/categories/${id}`),
    create: (data) => api.post('/categories', data),
    update: (id, data) => api.put(`/categories/${id}`, data),
    delete: (id) => api.delete(`/categories/${id}`)
};

// Menu API (renamed from pizzaAPI)
export const menuAPI = {
    getAll: (categoryId, available) => {
        const params = {};
        if (categoryId) params.category = categoryId;
        if (available) params.available = available;
        return api.get('/menu', { params });
    },
    getOne: (id) => api.get(`/menu/${id}`),
    create: (data) => api.post('/menu', data),
    update: (id, data) => api.put(`/menu/${id}`, data),
    delete: (id) => api.delete(`/menu/${id}`)
};

// Order API
export const orderAPI = {
    getAll: (params) => api.get('/orders', { params }),
    getOne: (id) => api.get(`/orders/${id}`),
    create: (data) => api.post('/orders', data),
    update: (id, data) => api.put(`/orders/${id}`, data),
    delete: (id) => api.delete(`/orders/${id}`)
};

// Settings API
export const settingsAPI = {
    get: () => api.get('/settings'),
    update: (data) => api.put('/settings', data)
};

// Sales API
export const salesAPI = {
    getDaily: (date) => api.get('/sales/daily', { params: { date } }),
    getRange: (startDate, endDate) => api.get('/sales/range', { params: { startDate, endDate } }),
    getSummary: () => api.get('/sales/summary')
};

// Auth API
export const authAPI = {
    login: (username, password) => api.post('/auth/login', { username, password }),
    verify: () => api.get('/auth/verify'),
    changePassword: (currentPassword, newPassword) =>
        api.post('/auth/change-password', { currentPassword, newPassword })
};

export default api;
