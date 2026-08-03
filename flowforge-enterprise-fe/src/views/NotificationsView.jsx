import { useState, useEffect } from 'react'
import useNotificationStore from '../stores/notification'
import Pagination from '../components/Pagination'
import './NotificationsView.css'

function formatDate(d) {
  return d ? new Date(d).toLocaleString() : '-'
}

export default function NotificationsView() {
  const {
    notifications,
    loading,
    error,
    pagination,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
  } = useNotificationStore()

  const [currentPage, setCurrentPage] = useState(0)

  useEffect(() => {
    fetchNotifications(currentPage)
  }, [currentPage])

  const handlePageChange = (page) => {
    setCurrentPage(page)
  }

  const handleMarkAsRead = (id) => {
    markAsRead(id)
  }

  const handleMarkAllAsRead = () => {
    markAllAsRead()
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Notifications</h1>
        <button className="btn-mark-all" onClick={handleMarkAllAsRead}>
          Mark All as Read
        </button>
      </div>
      {loading && <div className="loading">Loading...</div>}
      {!loading && notifications.length === 0 && <div className="empty">No notifications.</div>}
      {!loading && notifications.length > 0 && (
        <>
          <div className="notification-list">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={`notification-item channel-${n.channel?.toLowerCase()} ${!n.read ? 'unread' : ''}`}
                onClick={() => !n.read && handleMarkAsRead(n.id)}
              >
                <div className="notif-header">
                  {!n.read && <span className="unread-dot"></span>}
                  <div className="notif-message">{n.message}</div>
                </div>
                <div className="notif-meta">
                  <span className={`channel-tag channel-${n.channel?.toLowerCase()}`}>{n.channel}</span>
                  <span className="notif-time">{formatDate(n.createdAt)}</span>
                </div>
              </div>
            ))}
          </div>
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={handlePageChange}
          />
        </>
      )}
      {error && <p className="error-msg">{error}</p>}
    </div>
  )
}
