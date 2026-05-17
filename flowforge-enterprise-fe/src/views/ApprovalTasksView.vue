<template>
  <div class="page">
    <h1>Approval Tasks</h1>
    <div v-if="loading" class="loading">Loading...</div>
    <div v-else-if="tasks.length === 0" class="empty">No pending tasks.</div>
    <div v-else class="task-list">
      <div v-for="t in tasks" :key="t.id" class="task-card">
        <div class="task-header">
          <h3>{{ t.title }}</h3>
          <span :class="'priority-tag priority-' + t.priority?.toLowerCase()">{{ t.priority }}</span>
        </div>
        <p class="task-submitter">Submitted by <strong>{{ t.submitter?.username }}</strong></p>
        <div class="task-actions">
          <button class="btn-approve" @click="approve(t.id)" :disabled="processing === t.id">
            {{ processing === t.id ? '...' : 'Approve' }}
          </button>
          <button class="btn-reject" @click="reject(t.id)" :disabled="processing === t.id">
            {{ processing === t.id ? '...' : 'Reject' }}
          </button>
          <router-link :to="'/requests/' + t.id" class="view-link">View Detail</router-link>
        </div>
        <div v-if="commentTarget === t.id" class="comment-box">
          <textarea v-model="comment" placeholder="Add a comment" rows="2"></textarea>
          <div class="comment-actions">
            <button class="btn-primary btn-sm" @click="doAction(t.id)">Confirm</button>
            <button class="btn-cancel btn-sm" @click="cancelComment">Cancel</button>
          </div>
        </div>
        <p class="success-msg" v-if="resultTarget === t.id">{{ resultMsg }}</p>
      </div>
    </div>
    <p class="error-msg" v-if="error">{{ error }}</p>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../api'

const tasks = ref([])
const loading = ref(true)
const error = ref('')
const processing = ref(null)
const comment = ref('')
const commentTarget = ref(null)
const pendingAction = ref('')
const resultTarget = ref(null)
const resultMsg = ref('')

onMounted(async () => {
  try {
    const { data } = await api.get('/api/approvals/tasks')
    tasks.value = data
  } catch (e) {
    error.value = e.response?.data?.message || 'Failed to load tasks'
  } finally {
    loading.value = false
  }
})

function approve(id) {
  commentTarget.value = id
  pendingAction.value = 'approve'
  comment.value = ''
}

function reject(id) {
  commentTarget.value = id
  pendingAction.value = 'reject'
  comment.value = ''
}

function cancelComment() {
  commentTarget.value = null
  pendingAction.value = ''
  comment.value = ''
}

async function doAction(id) {
  processing.value = id
  try {
    const endpoint = pendingAction.value === 'approve'
      ? `/api/approvals/${id}/approve`
      : `/api/approvals/${id}/reject`
    await api.post(endpoint, { comment: comment.value })
    tasks.value = tasks.value.filter(t => t.id !== id)
    resultTarget.value = id
    resultMsg.value = `Request #${id} ${pendingAction.value === 'approve' ? 'approved' : 'rejected'}.`
    commentTarget.value = null
    pendingAction.value = ''
    comment.value = ''
    setTimeout(() => { resultTarget.value = null }, 3000)
  } catch (e) {
    error.value = e.response?.data?.message || 'Action failed'
  } finally {
    processing.value = null
  }
}
</script>

<style scoped>
.task-list { display: flex; flex-direction: column; gap: 16px; }
.task-card {
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  padding: 20px;
}
.task-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}
.task-header h3 { margin: 0; font-size: 16px; }
.task-submitter { color: #888; font-size: 13px; margin-bottom: 16px; }
.task-actions { display: flex; align-items: center; gap: 12px; }
.btn-approve, .btn-reject {
  padding: 6px 20px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
}
.btn-approve { background: #52c41a; color: #fff; }
.btn-reject { background: #ff4d4f; color: #fff; }
.btn-approve:disabled, .btn-reject:disabled { opacity: 0.6; cursor: not-allowed; }
.comment-box { margin-top: 12px; }
.comment-box textarea {
  width: 100%;
  padding: 8px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  box-sizing: border-box;
  font-family: inherit;
  font-size: 14px;
}
.comment-actions { margin-top: 8px; display: flex; gap: 8px; }
.btn-sm { padding: 6px 16px; font-size: 13px; }
.btn-primary { background: #1890ff; color: #fff; border: none; border-radius: 6px; cursor: pointer; }
.btn-cancel { background: #f5f5f5; color: #666; border: 1px solid #d9d9d9; border-radius: 6px; cursor: pointer; }
.success-msg { color: #52c41a; margin-top: 8px; font-size: 13px; }
.priority-tag {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}
.priority-high { background: #fff2f0; color: #cf1322; }
.priority-medium { background: #fff7e6; color: #d48806; }
.priority-low { background: #f0f5ff; color: #1d39c4; }
.view-link { color: #1890ff; font-size: 13px; text-decoration: none; }
.view-link:hover { text-decoration: underline; }
.empty { color: #999; font-size: 15px; margin-top: 40px; text-align: center; }
.loading { color: #999; font-size: 15px; margin-top: 40px; text-align: center; }
.error-msg { color: #ff4d4f; margin-top: 16px; }
</style>
