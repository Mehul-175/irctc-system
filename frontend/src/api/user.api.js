import client from './client'

export const userApi = {
  getProfile: () => client.get('/api/users/user/profile').then((response) => response.data),
  updateProfile: (data) => client.put('/api/users/user/profile', data).then((response) => response.data),
  deleteProfile: () => client.delete('/api/users/user/profile').then((response) => response.data),
}
