import client from './client'

export const authApi = {
  sendOtp: (data) => client.post('/api/users/auth/send-otp', data).then((response) => response.data),
  verifyOtp: (otp) => client.post('/api/users/auth/verify-otp', { otp }).then((response) => response.data),
  login: (email, password) => client.post('/api/users/auth/login', { email, password }).then((response) => response.data),
  googleAuth: (idToken) => client.post('/api/users/auth/google-auth', { idToken }).then((response) => response.data),
  rotateRefreshToken: () => client.post('/api/users/auth/rotate-refresh', {}).then((response) => response.data),
  logout: () => client.post('/api/users/auth/logout', {}).then((response) => response.data),
}
