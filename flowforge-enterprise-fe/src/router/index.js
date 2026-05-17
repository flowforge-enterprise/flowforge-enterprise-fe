import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/LoginView.vue'),
    meta: { guest: true },
  },
  {
    path: '/',
    name: 'Dashboard',
    component: () => import('../views/DashboardView.vue'),
  },
  {
    path: '/submit',
    name: 'SubmitRequest',
    component: () => import('../views/SubmitRequestView.vue'),
    meta: { roles: ['REQUESTER'] },
  },
  {
    path: '/my-requests',
    name: 'MyRequests',
    component: () => import('../views/MyRequestsView.vue'),
    meta: { roles: ['REQUESTER'] },
  },
  {
    path: '/requests/:id',
    name: 'RequestDetail',
    component: () => import('../views/RequestDetailView.vue'),
  },
  {
    path: '/approvals',
    name: 'ApprovalTasks',
    component: () => import('../views/ApprovalTasksView.vue'),
    meta: { roles: ['APPROVER'] },
  },
  {
    path: '/notifications',
    name: 'Notifications',
    component: () => import('../views/NotificationsView.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.meta.guest) return true
  if (!auth.isLoggedIn) return '/login'
  if (to.meta.roles && !to.meta.roles.includes(auth.role)) return '/'
  return true
})

export default router
