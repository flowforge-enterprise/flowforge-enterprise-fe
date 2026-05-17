<template>
  <div class="page">
    <h1>Notifications</h1>
    <div v-if="loading" class="loading">Loading...</div>
    <div v-else-if="notifications.length === 0" class="empty">No notifications.</div>
    <div v-else class="notification-list">
      <div
        v-for="n in notifications"
        :key="n.id"
        :class="['notification-item', 'channel-' + n.channel?.toLowerCase()]"
      >
        <div class="notif-message">{{ n.message }}</div>
        <div class="notif-meta">
          <span :class="'channel-tag channel-' + n.channel?.toLowerCase()">{{ n.channel }}</span>
          <span class="notif-time">{{ formatDate(n.createdAt) }}</span>
        </div>
      </div>
    </div>
    <p class="error-msg" v-if="error">{{ error }}</p>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../api'

const notifications = ref([])
const loading = ref(true)
const error = ref('')

onMounted(async () => {
  try {
    const { data } = await api.get('/api/notifications/my')
    notifications.value = data
  } catch (e) {
    error.value = e.response?.data?.message || 'Failed to load notifications'
  } finally {
    loading.value = false
  }
})

function formatDate(d) {
  return d ? new Date(d).toLocaleString() : '-'
}
</script>

<style scoped>
.notification-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.notification-item {
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  padding: 16px;
  border-left: 4px solid #1890ff;
}
.channel-websocket { border-left-color: #52c41a; }
.channel-email { border-left-color: #1890ff; }
.channel-sms { border-left-color: #faad14; }
.notif-message { font-size: 14px; color: #333; margin-bottom: 8px; }
.notif-meta { display: flex; align-items: center; gap: 10px; font-size: 12px; color: #999; }
.channel-tag {
  padding: 1px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
}
.channel-websocket { background: #f6ffed; color: #389e0d; }
.channel-email { background: #f0f5ff; color: #1d39c4; }
.channel-sms { background: #fffbe6; color: #d48806; }
.empty { color: #999; font-size: 15px; margin-top: 40px; text-align: center; }
.loading { color: #999; font-size: 15px; margin-top: 40px; text-align: center; }
.error-msg { color: #ff4d4f; margin-top: 16px; }
</style>
