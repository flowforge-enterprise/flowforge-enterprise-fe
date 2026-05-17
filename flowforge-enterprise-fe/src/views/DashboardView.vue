<template>
  <div class="page">
    <h1>Dashboard</h1>
    <p class="welcome">Welcome, <strong>{{ auth.user?.username }}</strong></p>

    <div class="quick-actions">
      <div class="action-card" v-if="auth.role === 'REQUESTER'" @click="$router.push('/submit')">
        <div class="card-icon">+</div>
        <div class="card-label">Submit Request</div>
        <div class="card-desc">Create a new workflow request</div>
      </div>
      <div class="action-card" v-if="auth.role === 'REQUESTER'" @click="$router.push('/my-requests')">
        <div class="card-icon">📋</div>
        <div class="card-label">My Requests</div>
        <div class="card-desc">View your submitted requests</div>
      </div>
      <div class="action-card" v-if="auth.role === 'APPROVER'" @click="$router.push('/approvals')">
        <div class="card-icon">✓</div>
        <div class="card-label">Approval Tasks</div>
        <div class="card-desc">Review pending requests</div>
      </div>
      <div class="action-card" @click="$router.push('/notifications')">
        <div class="card-icon">🔔</div>
        <div class="card-label">Notifications</div>
        <div class="card-desc">Check your notifications</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useAuthStore } from '../stores/auth'
const auth = useAuthStore()
</script>

<style scoped>
.welcome {
  color: #666;
  margin-bottom: 32px;
  font-size: 15px;
}
.quick-actions {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 20px;
}
.action-card {
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  padding: 24px;
  cursor: pointer;
  transition: box-shadow 0.2s, transform 0.2s;
}
.action-card:hover {
  box-shadow: 0 4px 16px rgba(0,0,0,0.12);
  transform: translateY(-2px);
}
.card-icon {
  font-size: 32px;
  margin-bottom: 12px;
}
.card-label {
  font-weight: 600;
  font-size: 16px;
  color: #333;
  margin-bottom: 6px;
}
.card-desc {
  color: #999;
  font-size: 13px;
}
</style>
