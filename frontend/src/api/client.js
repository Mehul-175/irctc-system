import axios from 'axios'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL

const client = axios.create({
  baseURL: apiBaseUrl || 'http://localhost:4001',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
})

let isRefreshing = false
let waitingRequests = []

const settleWaitingRequests = (error) => {
  waitingRequests.forEach(({ resolve, reject }) => (error ? reject(error) : resolve()))
  waitingRequests = []
}

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config
    const isAuthRequest = request?.url?.includes('/api/v1/auth/')

    if (error.response?.status === 401 && request && !request._retry && !isAuthRequest) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => waitingRequests.push({ resolve, reject }))
          .then(() => client(request))
      }

      request._retry = true
      isRefreshing = true

      try {
        await axios.post(`${apiBaseUrl || 'http://localhost:4001'}/api/v1/auth/rotate-refresh`, {}, { withCredentials: true })
        settleWaitingRequests()
        return client(request)
      } catch (refreshError) {
        settleWaitingRequests(refreshError)
        if (typeof window !== 'undefined') window.dispatchEvent(new Event('auth:logout'))
      } finally {
        isRefreshing = false
      }
    }

    const backendError = error.response?.data
    const message = backendError?.message || backendError?.error || error.message || 'Something went wrong'
    const normalizedError = new Error(message)

    normalizedError.status = error.response?.status
    normalizedError.code = backendError?.code
    normalizedError.data = backendError

    return Promise.reject(normalizedError)
  },
)

export default client
