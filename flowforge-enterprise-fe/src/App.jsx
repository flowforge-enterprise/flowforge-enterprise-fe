import { Routes, Route, Navigate, Link, useLocation, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import useAuthStore from './stores/auth'
import useNotificationStore from './stores/notification'
import websocketService from './services/websocket'
import LoginView from './views/LoginView'
import DashboardView from './views/DashboardView'
import SubmitRequestView from './views/SubmitRequestView'
import MyRequestsView from './views/MyRequestsView'
import RequestDetailView from './views/RequestDetailView'
import ApprovalTasksView from './views/ApprovalTasksView'
import NotificationsView from './views/NotificationsView'
import OnCallAssistantView from './views/OnCallAssistantView'
import TemplatesView from './views/TemplatesView'
import ChangePasswordView from './views/ChangePasswordView'
import UnauthorizedView from './views/UnauthorizedView'
import ForbiddenView from './views/ForbiddenView'
import AdminLayout from './views/admin/AdminLayout'

function ProtectedRoute({ children, roles }) {
  const token = useAuthStore((s) => s.token)
  const user = useAuthStore((s) => s.user)
  const location = useLocation()

  if (!token) return <Navigate to="/login" state={{ from: location }} replace />
  if (roles && !roles.includes(user?.role)) return <Navigate to="/forbidden" replace />
  return children
}

function GuestRoute({ children }) {
  const token = useAuthStore((s) => s.token)
  if (token) return <Navigate to="/" replace />
  return children
}

function Layout() {
  const user = useAuthStore((s) => s.user)
  const token = useAuthStore((s) => s.token)
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()
  const location = useLocation()
  const unreadCount = useNotificationStore((s) => s.unreadCount)
  const fetchUnreadCount = useNotificationStore((s) => s.fetchUnreadCount)

  useEffect(() => {
    if (token) {
      websocketService.connect(token)
      fetchUnreadCount()
    }
    return () => {
      websocketService.disconnect()
    }
  }, [token])

  const handleLogout = () => {
    websocketService.disconnect()
    logout()
    navigate('/login')
  }

  const isActive = (path) => location.pathname === path

  return (
    <div id="app-layout">
      <nav className="sidebar">
        <div className="sidebar-header">
          <h2>FlowForge</h2>
          <span className="role-badge">{user?.role}</span>
        </div>
        <ul className="nav-list">
          <li>
            <Link to="/" className={isActive('/') ? 'router-link-active' : ''}>Dashboard</Link>
          </li>
          {user?.role === 'REQUESTER' && (
            <li>
              <Link to="/submit" className={isActive('/submit') ? 'router-link-active' : ''}>Submit Request</Link>
            </li>
          )}
          <li>
            <Link to="/templates" className={isActive('/templates') ? 'router-link-active' : ''}>Templates</Link>
          </li>
          {user?.role === 'REQUESTER' && (
            <li>
              <Link to="/my-requests" className={isActive('/my-requests') ? 'router-link-active' : ''}>My Requests</Link>
            </li>
          )}
          {user?.role === 'APPROVER' && (
            <li>
              <Link to="/approvals" className={isActive('/approvals') ? 'router-link-active' : ''}>Approval Tasks</Link>
            </li>
          )}
          <li>
            <Link to="/notifications" className={isActive('/notifications') ? 'router-link-active' : ''}>
              Notifications
              {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
            </Link>
          </li>
          <li>
            <Link to="/on-call" className={isActive('/on-call') ? 'router-link-active' : ''}>On-call Assistant</Link>
          </li>
          {user?.role === 'ADMIN' && (
            <li>
              <Link to="/admin" className={location.pathname.startsWith('/admin') ? 'router-link-active' : ''}>Admin</Link>
            </li>
          )}
        </ul>
        <div className="sidebar-footer">
          <span className="username">{user?.username}</span>
          <button className="btn-password" onClick={() => navigate('/change-password')}>Change Password</button>
          <button className="btn-logout" onClick={handleLogout}>Logout</button>
        </div>
      </nav>
      <main className="main-content">
        <Routes>
          <Route path="/" element={<DashboardView />} />
          <Route path="/submit" element={<ProtectedRoute roles={['REQUESTER', 'ADMIN']}><SubmitRequestView /></ProtectedRoute>} />
          <Route path="/templates" element={<ProtectedRoute><TemplatesView /></ProtectedRoute>} />
          <Route path="/my-requests" element={<ProtectedRoute roles={['REQUESTER', 'ADMIN']}><MyRequestsView /></ProtectedRoute>} />
          <Route path="/requests/:id" element={<ProtectedRoute><RequestDetailView /></ProtectedRoute>} />
          <Route path="/approvals" element={<ProtectedRoute roles={['APPROVER', 'ADMIN']}><ApprovalTasksView /></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute><NotificationsView /></ProtectedRoute>} />
          <Route path="/on-call" element={<ProtectedRoute><OnCallAssistantView /></ProtectedRoute>} />
          <Route path="/change-password" element={<ProtectedRoute><ChangePasswordView /></ProtectedRoute>} />
          <Route path="/admin/*" element={<ProtectedRoute roles={['ADMIN']}><AdminLayout /></ProtectedRoute>} />
        </Routes>
      </main>
    </div>
  )
}

export default function App() {
  const token = useAuthStore((s) => s.token)

  return (
    <Routes>
      <Route path="/login" element={<GuestRoute><LoginView /></GuestRoute>} />
      <Route path="/unauthorized" element={<UnauthorizedView />} />
      <Route path="/forbidden" element={<ForbiddenView />} />
      <Route path="/*" element={token ? <Layout /> : <Navigate to="/login" replace />} />
    </Routes>
  )
}
