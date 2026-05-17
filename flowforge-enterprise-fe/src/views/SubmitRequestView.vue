<template>
  <div class="page">
    <h1>Submit Request</h1>
    <form class="request-form" @submit.prevent="handleSubmit">
      <div class="form-group">
        <label for="title">Title <span class="required">*</span></label>
        <input id="title" v-model="form.title" placeholder="Request title" required />
      </div>
      <div class="form-group">
        <label for="description">Description <span class="required">*</span></label>
        <textarea id="description" v-model="form.description" rows="4" placeholder="Describe your request" required></textarea>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label for="requestType">Request Type</label>
          <input id="requestType" v-model="form.requestType" placeholder="General Request" />
        </div>
        <div class="form-group">
          <label for="priority">Priority <span class="required">*</span></label>
          <select id="priority" v-model="form.priority" required>
            <option value="">Select priority</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
        </div>
      </div>
      <p class="success-msg" v-if="success">Request submitted successfully!</p>
      <p class="error-msg" v-if="error">{{ error }}</p>
      <button type="submit" class="btn-primary" :disabled="loading">
        {{ loading ? 'Submitting...' : 'Submit Request' }}
      </button>
      <button v-if="success" class="btn-link" @click="$router.push('/my-requests')">
        View My Requests →
      </button>
    </form>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import api from '../api'

const form = reactive({
  title: '',
  description: '',
  requestType: 'General Request',
  priority: '',
})
const loading = ref(false)
const error = ref('')
const success = ref(false)

async function handleSubmit() {
  error.value = ''
  success.value = false
  loading.value = true
  try {
    await api.post('/api/workflows', { ...form })
    success.value = true
    form.title = ''
    form.description = ''
    form.requestType = 'General Request'
    form.priority = ''
  } catch (e) {
    error.value = e.response?.data?.message || 'Submission failed'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.request-form {
  max-width: 560px;
  background: #fff;
  padding: 24px;
  border-radius: 8px;
  border: 1px solid #e8e8e8;
}
.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
.form-group {
  margin-bottom: 18px;
}
.form-group label {
  display: block;
  margin-bottom: 6px;
  font-weight: 500;
  color: #333;
}
.required { color: #ff4d4f; }
.form-group input,
.form-group textarea,
.form-group select {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  font-size: 14px;
  box-sizing: border-box;
  font-family: inherit;
}
.form-group textarea { resize: vertical; }
.form-group input:focus,
.form-group textarea:focus,
.form-group select:focus {
  border-color: #1890ff;
  outline: none;
}
.success-msg { color: #52c41a; margin: 8px 0; font-size: 14px; }
.error-msg { color: #ff4d4f; margin: 8px 0; font-size: 14px; }
.btn-primary {
  padding: 10px 28px;
  background: #1890ff;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 15px;
  cursor: pointer;
}
.btn-primary:disabled { background: #91caff; cursor: not-allowed; }
.btn-link {
  margin-left: 12px;
  background: none;
  border: none;
  color: #1890ff;
  cursor: pointer;
  font-size: 14px;
}
</style>
