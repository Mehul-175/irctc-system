import { create } from 'zustand'

export const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,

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
}))

if (typeof window !== 'undefined') {
  window.addEventListener('auth:logout', () => useAuthStore.getState().logout())
}
