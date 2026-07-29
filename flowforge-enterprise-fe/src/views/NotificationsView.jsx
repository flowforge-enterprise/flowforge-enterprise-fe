import { useState, useEffect } from 'react'
import api from '../api'
import './NotificationsView.css'

function formatDate(d) {
  return d ? new Date(d).toLocaleString() : '-'
}

export default function NotificationsView() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadNotifications = async () => {
      try {
        const { data } = await api.get('/api/notifications/my')
        setNotifications(data)
      } catch (e) {
        setError(e.response?.data?.message || 'Failed to load notifications')
      } finally {
        setLoading(false)
      }
    }
    loadNotifications()
  }, [])

  return (
    <div className="page">
      <h1>Notifications</h1>
      {loading && <div className="loading">Loading...</div>}
      {!loading && notifications.length === 0 && <div className="empty">No notifications.</div>}
      {!loading && notifications.length > 0 && (
        <div className="notification-list">
          {notifications.map((n) => (
            <div key={n.id} className={`notification-item channel-${n.channel?.toLowerCase()}`}>
              <div className="notif-message">{n.message}</div>
              <div className="notif-meta">
                <span className={`channel-tag channel-${n.channel?.toLowerCase()}`}>{n.channel}</span>
                <span className="notif-time">{formatDate(n.createdAt)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
      {error && <p className="error-msg">{error}</p>}
    </div>
  )
}
