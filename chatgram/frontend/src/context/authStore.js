import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import api from '../utils/api'

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,
      error: null,

      setUser: (user) => set({ user }),
      setToken: (token) => set({ token }),

      login: async (email, password) => {
        set({ isLoading: true, error: null })
        try {
          const { data } = await api.post('/auth/login', { email, password })
          set({ user: data.user, token: data.token, isLoading: false })
          localStorage.setItem('cg_token', data.token)
          return { success: true }
        } catch (err) {
          const message = err.response?.data?.message || 'Login failed'
          set({ error: message, isLoading: false })
          return { success: false, message }
        }
      },

      signup: async (formData) => {
        set({ isLoading: true, error: null })
        try {
          const { data } = await api.post('/auth/signup', formData)
          set({ user: data.user, token: data.token, isLoading: false })
          localStorage.setItem('cg_token', data.token)
          return { success: true }
        } catch (err) {
          const message = err.response?.data?.message || 'Signup failed'
          set({ error: message, isLoading: false })
          return { success: false, message }
        }
      },

      logout: () => {
        localStorage.removeItem('cg_token')
        set({ user: null, token: null })
      },

      updateUser: (updates) => {
        set({ user: { ...get().user, ...updates } })
      },

      getMe: async () => {
        try {
          const { data } = await api.get('/auth/me')
          set({ user: data.user })
        } catch (err) {
          get().logout()
        }
      },
    }),
    {
      name: 'chatgram-auth',
      partialize: (state) => ({ token: state.token, user: state.user }),
    }
  )
)

export default useAuthStore
