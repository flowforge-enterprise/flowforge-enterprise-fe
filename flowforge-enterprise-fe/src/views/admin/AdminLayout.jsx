import { Routes, Route, Link, useLocation, Navigate } from 'react-router-dom'
import useAuthStore from '../../stores/auth'
import AdminUsersView from './AdminUsersView'
import AdminWorkflowsView from './AdminWorkflowsView'
import AdminAuditView from './AdminAuditView'
import './AdminLayout.css'

export default function AdminLayout() {
  const user = useAuthStore((s) => s.user)
  const location = useLocation()

  if (user?.role !== 'ADMIN') {
    return <Navigate to="/" replace />
  }

  const isActive = (path) => location.pathname === path

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <h3>Admin Panel</h3>
        </div>
        <ul className="admin-nav-list">
          <li>
            <Link to="/admin/users" className={isActive('/admin/users') ? 'router-link-active' : ''}>
              用户管理
            </Link>
          </li>
          <li>
            <Link to="/admin/workflows" className={isActive('/admin/workflows') ? 'router-link-active' : ''}>
              Workflow 管理
            </Link>
          </li>
          <li>
            <Link to="/admin/audit" className={isActive('/admin/audit') ? 'router-link-active' : ''}>
              审计日志
            </Link>
          </li>
        </ul>
      </aside>
      <div className="admin-content">
        <Routes>
          <Route path="users" element={<AdminUsersView />} />
          <Route path="workflows" element={<AdminWorkflowsView />} />
          <Route path="audit" element={<AdminAuditView />} />
          <Route path="" element={<Navigate to="users" replace />} />
        </Routes>
      </div>
    </div>
  )
}
