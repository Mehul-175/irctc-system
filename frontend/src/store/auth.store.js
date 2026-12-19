import { create } from 'zustand'
import { userApi } from '../api/user.api'

export const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  setUser: (user) => set({
    user,
    isAuthenticated: Boolean(user),
    isLoading: false,
  }),

  logout: () => set({
    user: null,
    isAuthenticated: false,
    isLoading: false,
  }),

  fetchProfile: async () => {
    try {
      const response = await userApi.getProfile()
      set({ user: response.user, isAuthenticated: Boolean(response.user), isLoading: false })
      return response.user
    } catch {
      set({ user: null, isAuthenticated: false, isLoading: false })
      return null
    }
  },
}))

if (typeof window !== 'undefined') {
  window.addEventListener('auth:logout', () => useAuthStore.getState().logout())
}
