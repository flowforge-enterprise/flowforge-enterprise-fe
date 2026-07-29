import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'
import './MyRequestsView.css'

function formatDate(d) {
  return d ? new Date(d).toLocaleString() : '-'
}

export default function MyRequestsView() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadRequests = async () => {
      try {
        const { data } = await api.get('/api/workflows/my')
        setRequests(data)
      } catch (e) {
        setError(e.response?.data?.message || 'Failed to load requests')
      } finally {
        setLoading(false)
      }
    }
    loadRequests()
  }, [])

  return (
    <div className="page">
      <h1>My Requests</h1>
      {loading && <div className="loading">Loading...</div>}
      {!loading && requests.length === 0 && <div className="empty">No requests submitted yet.</div>}
      {!loading && requests.length > 0 && (
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Type</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Created</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {requests.map((r) => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>{r.title}</td>
                <td>{r.requestType}</td>
                <td>
                  <span className={`priority-tag priority-${r.priority?.toLowerCase()}`}>{r.priority}</span>
                </td>
                <td>
                  <span className={`status-tag status-${r.status?.toLowerCase()}`}>{r.status}</span>
                </td>
                <td>{formatDate(r.createdAt)}</td>
                <td>
                  <Link to={`/requests/${r.id}`} className="view-link">View</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {error && <p className="error-msg">{error}</p>}
    </div>
  )
}
