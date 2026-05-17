<template>
  <div class="page">
    <h1>My Requests</h1>
    <div v-if="loading" class="loading">Loading...</div>
    <div v-else-if="requests.length === 0" class="empty">No requests submitted yet.</div>
    <table v-else class="data-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Title</th>
          <th>Type</th>
          <th>Priority</th>
          <th>Status</th>
          <th>Created</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="r in requests" :key="r.id">
          <td>{{ r.id }}</td>
          <td>{{ r.title }}</td>
          <td>{{ r.requestType }}</td>
          <td>
            <span :class="'priority-tag priority-' + r.priority?.toLowerCase()">{{ r.priority }}</span>
          </td>
          <td>
            <span :class="'status-tag status-' + r.status?.toLowerCase()">{{ r.status }}</span>
          </td>
          <td>{{ formatDate(r.createdAt) }}</td>
          <td>
            <router-link :to="'/requests/' + r.id" class="view-link">View</router-link>
          </td>
        </tr>
      </tbody>
    </table>
    <p class="error-msg" v-if="error">{{ error }}</p>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../api'

const requests = ref([])
const loading = ref(true)
const error = ref('')

onMounted(async () => {
  try {
    const { data } = await api.get('/api/workflows/my')
    requests.value = data
  } catch (e) {
    error.value = e.response?.data?.message || 'Failed to load requests'
  } finally {
    loading.value = false
  }
})

function formatDate(d) {
  return d ? new Date(d).toLocaleString() : '-'
}
</script>

<style scoped>
.data-table {
  width: 100%;
  border-collapse: collapse;
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #e8e8e8;
}
.data-table th,
.data-table td {
  padding: 12px 16px;
  text-align: left;
  border-bottom: 1px solid #f0f0f0;
  font-size: 14px;
}
.data-table th {
  background: #fafafa;
  font-weight: 600;
  color: #555;
}
.view-link {
  color: #1890ff;
  text-decoration: none;
}
.view-link:hover { text-decoration: underline; }
.status-tag {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}
.status-pending { background: #fff7e6; color: #d48806; }
.status-approved { background: #f6ffed; color: #389e0d; }
.status-rejected { background: #fff2f0; color: #cf1322; }
.priority-tag {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}
.priority-high { background: #fff2f0; color: #cf1322; }
.priority-medium { background: #fff7e6; color: #d48806; }
.priority-low { background: #f0f5ff; color: #1d39c4; }
.empty { color: #999; font-size: 15px; margin-top: 40px; text-align: center; }
.loading { color: #999; font-size: 15px; margin-top: 40px; text-align: center; }
.error-msg { color: #ff4d4f; margin-top: 16px; }
</style>
