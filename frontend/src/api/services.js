import client from './client';

export const authApi = {
  register: (data) => client.post('/auth/register', data).then((r) => r.data),
  login: (data) => client.post('/auth/login', data).then((r) => r.data),
  me: () => client.get('/auth/me').then((r) => r.data),
};

export const taskApi = {
  list: (params) => client.get('/tasks', { params }).then((r) => r.data),
  get: (id) => client.get(`/tasks/${id}`).then((r) => r.data.task),
  create: (data) => client.post('/tasks', data).then((r) => r.data.task),
  update: (id, data) => client.put(`/tasks/${id}`, data).then((r) => r.data.task),
  setStatus: (id, status) => client.patch(`/tasks/${id}/status`, { status }).then((r) => r.data.task),
  remove: (id) => client.delete(`/tasks/${id}`).then((r) => r.data),
  stats: () => client.get('/tasks/stats').then((r) => r.data),
  categories: () => client.get('/tasks/categories').then((r) => r.data.categories),
};

export const userApi = {
  updateProfile: (data) => client.put('/users/profile', data).then((r) => r.data.user),
  changePassword: (data) => client.put('/users/password', data).then((r) => r.data),
  deleteAccount: (password) => client.delete('/users/me', { data: { password } }).then((r) => r.data),
};
