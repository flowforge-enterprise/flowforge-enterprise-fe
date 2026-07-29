import { useNavigate } from 'react-router-dom'
import useAuthStore from '../stores/auth'
import './DashboardView.css'

export default function DashboardView() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)

  return (
    <div className="page">
      <h1>Dashboard</h1>
      <p className="welcome">Welcome, <strong>{user?.username}</strong></p>

      <div className="quick-actions">
        {user?.role === 'REQUESTER' && (
          <div className="action-card" onClick={() => navigate('/submit')}>
            <div className="card-icon">+</div>
            <div className="card-label">Submit Request</div>
            <div className="card-desc">Create a new workflow request</div>
          </div>
        )}
        {user?.role === 'REQUESTER' && (
          <div className="action-card" onClick={() => navigate('/my-requests')}>
            <div className="card-icon">📋</div>
            <div className="card-label">My Requests</div>
            <div className="card-desc">View your submitted requests</div>
          </div>
        )}
        {user?.role === 'APPROVER' && (
          <div className="action-card" onClick={() => navigate('/approvals')}>
            <div className="card-icon">✓</div>
            <div className="card-label">Approval Tasks</div>
            <div className="card-desc">Review pending requests</div>
          </div>
        )}
        <div className="action-card" onClick={() => navigate('/notifications')}>
          <div className="card-icon">🔔</div>
          <div className="card-label">Notifications</div>
          <div className="card-desc">Check your notifications</div>
        </div>
      </div>
    </div>
  )
}
