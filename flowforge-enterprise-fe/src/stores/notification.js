import { create } from 'zustand'
import api from '../api'

const useNotificationStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,
  loading: false,
  error: '',
  pagination: {
    page: 0,
    size: 20,
    totalElements: 0,
    totalPages: 0,
  },

  fetchNotifications: async (page = 0, size = 20) => {
    set({ loading: true, error: '' })
    try {
      const { data } = await api.get(`/api/notifications/my?page=${page}&size=${size}`)
      set({
        notifications: data.content || data,
        pagination: {
          page: data.number || page,
          size: data.size || size,
          totalElements: data.totalElements || 0,
          totalPages: data.totalPages || 0,
        },
        loading: false,
      })
    } catch (e) {
      set({ error: e.response?.data?.message || 'Failed to load notifications', loading: false })
    }
  },

  fetchUnreadCount: async () => {
    try {
      const { data } = await api.get('/api/notifications/unread-count')
      set({ unreadCount: data })
    } catch (e) {
      console.error('Failed to fetch unread count:', e)
    }
  },

  markAsRead: async (id) => {
    try {
      await api.patch(`/api/notifications/${id}/read`)
      set((state) => ({
        notifications: state.notifications.map((n) =>
          n.id === id ? { ...n, read: true } : n
        ),
        unreadCount: Math.max(0, state.unreadCount - 1),
      }))
    } catch (e) {
      console.error('Failed to mark as read:', e)
    }
  },

  markAllAsRead: async () => {
    try {
      await api.patch('/api/notifications/read-all')
      set((state) => ({
        notifications: state.notifications.map((n) => ({ ...n, read: true })),
        unreadCount: 0,
      }))
    } catch (e) {
      console.error('Failed to mark all as read:', e)
    }
  },

  addNotification: (notification) => {
    set((state) => ({
      notifications: [notification, ...state.notifications],
    }))
  },

  incrementUnread: () => {
    set((state) => ({ unreadCount: state.unreadCount + 1 }))
  },

  clearError: () => set({ error: '' }),
}))

export default useNotificationStore
