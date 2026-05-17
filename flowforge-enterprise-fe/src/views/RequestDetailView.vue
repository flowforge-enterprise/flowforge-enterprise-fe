<template>
  <div class="page">
    <h1>Request Detail</h1>
    <div v-if="loading" class="loading">Loading...</div>
    <div v-else-if="!req" class="empty">Request not found.</div>
    <div v-else class="detail-content">
      <div class="detail-card">
        <div class="detail-header">
          <h2>{{ req.title }}</h2>
          <span :class="'status-tag status-' + req.status?.toLowerCase()">{{ req.status }}</span>
        </div>
        <div class="detail-grid">
          <div class="detail-item">
            <span class="detail-label">ID</span>
            <span>{{ req.id }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Type</span>
            <span>{{ req.requestType }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Priority</span>
            <span :class="'priority-tag priority-' + req.priority?.toLowerCase()">{{ req.priority }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Submitter</span>
            <span>{{ req.submitter?.username }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Approver</span>
            <span>{{ req.approver?.username || '-' }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Created</span>
            <span>{{ formatDate(req.createdAt) }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Updated</span>
            <span>{{ formatDate(req.updatedAt) }}</span>
          </div>
        </div>
        <div v-if="req.description" class="detail-section">
          <h4>Description</h4>
          <p>{{ req.description }}</p>
        </div>
      </div>

      <div class="section" v-if="approvalRecords.length">
        <h3>Approval Records</h3>
        <div v-for="r in approvalRecords" :key="r.id" class="approval-record">
          <div class="record-header">
            <span :class="'decision-tag decision-' + r.decision?.toLowerCase()">{{ r.decision }}</span>
            <span class="record-time">{{ formatDate(r.createdAt) }}</span>
          </div>
          <p v-if="r.comment" class="record-comment">{{ r.comment }}</p>
        </div>
      </div>

      <div class="section" v-if="auditLogs.length">
        <h3>Audit Logs</h3>
        <div v-for="log in auditLogs" :key="log.id" class="audit-item">
          <span :class="'audit-action action-' + log.action">{{ log.action }}</span>
          <span class="audit-actor">{{ log.actorUsername }}</span>
          <span class="audit-time">{{ formatDate(log.createdAt) }}</span>
        </div>
      </div>
    </div>
    <p class="error-msg" v-if="error">{{ error }}</p>
    <router-link to="/" class="back-link">← Back</router-link>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import api from '../api'

const route = useRoute()
const req = ref(null)
const approvalRecords = ref([])
const auditLogs = ref([])
const loading = ref(true)
const error = ref('')

onMounted(async () => {
  try {
    const [detailRes, auditRes] = await Promise.all([
      api.get(`/api/workflows/${route.params.id}`),
      api.get(`/api/audit-logs?workflowId=${route.params.id}`),
    ])
    req.value = detailRes.data
    approvalRecords.value = detailRes.data.approvalRecords || []
    auditLogs.value = auditRes.data
  } catch (e) {
    error.value = e.response?.data?.message || 'Failed to load request'
  } finally {
    loading.value = false
  }
})

function formatDate(d) {
  return d ? new Date(d).toLocaleString() : '-'
}
</script>

<style scoped>
.detail-content { display: flex; flex-direction: column; gap: 24px; }
.detail-card {
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  padding: 24px;
}
.detail-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}
.detail-header h2 { margin: 0; font-size: 20px; }
.detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.detail-item { display: flex; flex-direction: column; gap: 4px; font-size: 14px; }
.detail-label { font-size: 12px; color: #999; font-weight: 500; }
.detail-section { margin-top: 20px; padding-top: 16px; border-top: 1px solid #f0f0f0; }
.detail-section h4 { margin: 0 0 8px; color: #666; font-size: 14px; }
.detail-section p { color: #333; font-size: 14px; line-height: 1.6; margin: 0; }
.section h3 { margin: 0 0 12px; font-size: 16px; color: #333; }
.approval-record {
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 10px;
}
.record-header { display: flex; justify-content: space-between; align-items: center; }
.record-comment { color: #666; font-size: 14px; margin: 8px 0 0; }
.decision-tag {
  padding: 2px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}
.decision-approved { background: #f6ffed; color: #389e0d; }
.decision-rejected { background: #fff2f0; color: #cf1322; }
.record-time { font-size: 12px; color: #999; }
.status-tag {
  padding: 2px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}
.status-pending { background: #fff7e6; color: #d48806; }
.status-approved { background: #f6ffed; color: #389e0d; }
.status-rejected { background: #fff2f0; color: #cf1322; }
.priority-tag {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}
.priority-high { background: #fff2f0; color: #cf1322; }
.priority-medium { background: #fff7e6; color: #d48806; }
.priority-low { background: #f0f5ff; color: #1d39c4; }
.audit-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  background: #fafafa;
  border-radius: 6px;
  margin-bottom: 6px;
  font-size: 13px;
}
.audit-action {
  font-weight: 600;
  font-size: 11px;
  padding: 1px 8px;
  border-radius: 4px;
  background: #f0f5ff;
  color: #1d39c4;
}
.audit-actor { color: #666; }
.audit-time { color: #999; margin-left: auto; font-size: 12px; }
.empty { color: #999; font-size: 15px; margin-top: 40px; text-align: center; }
.loading { color: #999; font-size: 15px; margin-top: 40px; text-align: center; }
.error-msg { color: #ff4d4f; margin-top: 16px; }
.back-link { display: inline-block; margin-top: 20px; color: #1890ff; text-decoration: none; font-size: 14px; }
.back-link:hover { text-decoration: underline; }
</style>
