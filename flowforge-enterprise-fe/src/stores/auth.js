import { create } from 'zustand'
import api from '../api'

const useAuthStore = create((set, get) => ({
  token: localStorage.getItem('token') || '',
  refreshToken: localStorage.getItem('refreshToken') || '',
  user: JSON.parse(localStorage.getItem('user') || 'null'),

  get isLoggedIn() {
    return !!get().token
  },

  get role() {
    return get().user?.role
  },

  login: async (username, password) => {
    const { data } = await api.post('/api/auth/login', { username, password })
    localStorage.setItem('token', data.token)
    localStorage.setItem('refreshToken', data.refreshToken)
    localStorage.setItem('user', JSON.stringify(data.user))
    set({ token: data.token, refreshToken: data.refreshToken, user: data.user })
    return data
  },

  logout: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('user')
    set({ token: '', refreshToken: '', user: null })
  },

  refreshAccessToken: async () => {
    const refreshToken = get().refreshToken
    if (!refreshToken) throw new Error('No refresh token')
    
    const { data } = await api.post('/api/auth/refresh', { refreshToken })
    localStorage.setItem('token', data.token)
    if (data.refreshToken) {
      localStorage.setItem('refreshToken', data.refreshToken)
      set({ token: data.token, refreshToken: data.refreshToken })
    } else {
      set({ token: data.token })
    }
    return data
  },

  changePassword: async (oldPassword, newPassword) => {
    const { data } = await api.post('/api/auth/change-password', { oldPassword, newPassword })
    return data
  },

  updateUser: (userData) => {
    set({ user: userData })
    localStorage.setItem('user', JSON.stringify(userData))
  },
}))

export default useAuthStore
