<template>
  <div id="app-layout" v-if="auth.isLoggedIn">
    <nav class="sidebar">
      <div class="sidebar-header">
        <h2>FlowForge</h2>
        <span class="role-badge">{{ auth.role }}</span>
      </div>
      <ul class="nav-list">
        <li><router-link to="/">Dashboard</router-link></li>
        <li v-if="auth.role === 'REQUESTER'">
          <router-link to="/submit">Submit Request</router-link>
        </li>
        <li v-if="auth.role === 'REQUESTER'">
          <router-link to="/my-requests">My Requests</router-link>
        </li>
        <li v-if="auth.role === 'APPROVER'">
          <router-link to="/approvals">Approval Tasks</router-link>
        </li>
        <li>
          <router-link to="/notifications">Notifications</router-link>
        </li>
      </ul>
      <div class="sidebar-footer">
        <span class="username">{{ auth.user?.username }}</span>
        <button class="btn-logout" @click="handleLogout">Logout</button>
      </div>
    </nav>
    <main class="main-content">
      <router-view />
    </main>
  </div>
  <router-view v-else />
</template>

<script setup>
import { useAuthStore } from './stores/auth'
import { useRouter } from 'vue-router'

const auth = useAuthStore()
const router = useRouter()

function handleLogout() {
  auth.logout()
  router.push('/login')
}
</script>
