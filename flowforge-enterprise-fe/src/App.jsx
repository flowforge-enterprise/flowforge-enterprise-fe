import { Routes, Route, Navigate, Link, useLocation, useNavigate } from 'react-router-dom'
import useAuthStore from './stores/auth'
import LoginView from './views/LoginView'
import DashboardView from './views/DashboardView'
import SubmitRequestView from './views/SubmitRequestView'
import MyRequestsView from './views/MyRequestsView'
import RequestDetailView from './views/RequestDetailView'
import ApprovalTasksView from './views/ApprovalTasksView'
import NotificationsView from './views/NotificationsView'

function ProtectedRoute({ children, roles }) {
  const token = useAuthStore((s) => s.token)
  const user = useAuthStore((s) => s.user)
  const location = useLocation()

  if (!token) return <Navigate to="/login" state={{ from: location }} replace />
  if (roles && !roles.includes(user?.role)) return <Navigate to="/" replace />
  return children
}

function GuestRoute({ children }) {
  const token = useAuthStore((s) => s.token)
  if (token) return <Navigate to="/" replace />
  return children
}

function Layout() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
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
            <Link to="/notifications" className={isActive('/notifications') ? 'router-link-active' : ''}>Notifications</Link>
          </li>
        </ul>
        <div className="sidebar-footer">
          <span className="username">{user?.username}</span>
          <button className="btn-logout" onClick={handleLogout}>Logout</button>
        </div>
      </nav>
      <main className="main-content">
        <Routes>
          <Route path="/" element={<DashboardView />} />
          <Route path="/submit" element={<ProtectedRoute roles={['REQUESTER']}><SubmitRequestView /></ProtectedRoute>} />
          <Route path="/my-requests" element={<ProtectedRoute roles={['REQUESTER']}><MyRequestsView /></ProtectedRoute>} />
          <Route path="/requests/:id" element={<ProtectedRoute><RequestDetailView /></ProtectedRoute>} />
          <Route path="/approvals" element={<ProtectedRoute roles={['APPROVER']}><ApprovalTasksView /></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute><NotificationsView /></ProtectedRoute>} />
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
      <Route path="/*" element={token ? <Layout /> : <Navigate to="/login" replace />} />
    </Routes>
  )
}
