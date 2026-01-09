import axios from 'axios';

const API_URL = 'http://localhost:5000';
const api = axios.create({ baseURL: `${API_URL}/api` });

// Helper to get full avatar URL
export const getAvatarUrl = (avatar) => {
  if (!avatar) return '/default-avatar.png';
  if (avatar.startsWith('http')) return avatar;
  return `${API_URL}${avatar}`;
};

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const auth = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  googleAuth: (credential) => api.post('/auth/google', { credential }),
  verifyEmail: (otp) => api.post('/auth/verify-email', { otp }),
  resendOTP: () => api.post('/auth/resend-otp'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post('/auth/reset-password', { token, password }),
};

export const users = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  updateExtendedProfile: (data) => api.put('/users/extended-profile', data),
  changePassword: (data) => api.put('/users/password', data),
  searchByEmail: (email) => api.get(`/users/search?email=${encodeURIComponent(email)}`),
  uploadAvatar: (formData) => api.post('/users/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
};

export const workspaces = {
  getAll: (page = 1) => api.get(`/workspaces?page=${page}`),
  getOne: (id) => api.get(`/workspaces/${id}`),
  create: (data) => api.post('/workspaces', data),
  update: (id, data) => api.put(`/workspaces/${id}`, data),
  delete: (id) => api.delete(`/workspaces/${id}`),
  addMember: (id, userId) => api.post(`/workspaces/${id}/members`, { userId }),
  removeMember: (id, userId) => api.delete(`/workspaces/${id}/members/${userId}`),
};

export const boards = {
  getAll: (page = 1) => api.get(`/boards?page=${page}`),
  getOne: (id) => api.get(`/boards/${id}`),
  create: (data) => api.post('/boards', data),
  update: (id, data) => api.put(`/boards/${id}`, data),
  delete: (id) => api.delete(`/boards/${id}`),
};

export const lists = {
  getByBoard: (boardId) => api.get(`/lists/board/${boardId}`),
  create: (data) => api.post('/lists', data),
  update: (id, data) => api.put(`/lists/${id}`, data),
  delete: (id) => api.delete(`/lists/${id}`),
  reorder: (boardId, listIds) => api.put(`/lists/board/${boardId}/reorder`, { listIds }),
};

export const cards = {
  getByList: (listId, page = 1) => api.get(`/cards/list/${listId}?page=${page}`),
  getOne: (id) => api.get(`/cards/${id}`),
  create: (data) => api.post('/cards', data),
  update: (id, data) => api.put(`/cards/${id}`, data),
  delete: (id) => api.delete(`/cards/${id}`),
  move: (id, listId, position) => api.put(`/cards/${id}/move`, { listId, position }),
  assign: (id, userId) => api.post(`/cards/${id}/assignees`, { userId }),
  unassign: (id, userId) => api.delete(`/cards/${id}/assignees/${userId}`),
  reorder: (listId, cardIds) => api.put(`/cards/list/${listId}/reorder`, { cardIds }),
};

export const comments = {
  getByCard: (cardId) => api.get(`/comments/card/${cardId}`),
  create: (data) => api.post('/comments', data),
  update: (id, data) => api.put(`/comments/${id}`, data),
  delete: (id) => api.delete(`/comments/${id}`),
};

export const labels = {
  getByBoard: (boardId) => api.get(`/labels/board/${boardId}`),
  create: (data) => api.post('/labels', data),
  update: (id, data) => api.put(`/labels/${id}`, data),
  delete: (id) => api.delete(`/labels/${id}`),
  applyToCard: (cardId, labelId) => api.post(`/cards/${cardId}/labels/${labelId}`),
  removeFromCard: (cardId, labelId) => api.delete(`/cards/${cardId}/labels/${labelId}`),
};

export const admin = {
  getUsers: (page = 1) => api.get(`/admin/users?page=${page}`),
  updateRole: (id, role) => api.put(`/admin/users/${id}/role`, { role }),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getStats: () => api.get('/admin/stats'),
  getWorkspaces: (page = 1) => api.get(`/admin/workspaces?page=${page}`),
  deleteWorkspace: (id) => api.delete(`/admin/workspaces/${id}`),
};

export const chat = {
  streamUrl: (boardId) => `http://localhost:5000/api/chat/board/${boardId}/stream`,
};

export default api;
