import client from './client'

export const authApi = {
  sendOtp: (data) => client.post('/api/v1/auth/send-otp', data).then((response) => response.data),
  verifyOtp: (otp) => client.post('/api/v1/auth/verify-otp', { otp }).then((response) => response.data),
  login: (email, password) => client.post('/api/v1/auth/login', { email, password }).then((response) => response.data),
  googleAuth: (idToken) => client.post('/api/v1/auth/google-auth', { idToken }).then((response) => response.data),
  rotateRefreshToken: () => client.post('/api/v1/auth/rotate-refresh', {}).then((response) => response.data),
}
