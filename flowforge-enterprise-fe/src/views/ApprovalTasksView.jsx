import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'
import './ApprovalTasksView.css'

export default function ApprovalTasksView() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [processing, setProcessing] = useState(null)
  const [comment, setComment] = useState('')
  const [commentTarget, setCommentTarget] = useState(null)
  const [pendingAction, setPendingAction] = useState('')
  const [resultTarget, setResultTarget] = useState(null)
  const [resultMsg, setResultMsg] = useState('')

  useEffect(() => {
    const loadTasks = async () => {
      try {
        const { data } = await api.get('/api/approvals/tasks')
        setTasks(data)
      } catch (e) {
        setError(e.response?.data?.message || 'Failed to load tasks')
      } finally {
        setLoading(false)
      }
    }
    loadTasks()
  }, [])

  const approve = (id) => {
    setCommentTarget(id)
    setPendingAction('approve')
    setComment('')
  }

  const reject = (id) => {
    setCommentTarget(id)
    setPendingAction('reject')
    setComment('')
  }

  const cancelComment = () => {
    setCommentTarget(null)
    setPendingAction('')
    setComment('')
  }

  const doAction = async (id) => {
    setProcessing(id)
    try {
      const endpoint = pendingAction === 'approve'
        ? `/api/approvals/${id}/approve`
        : `/api/approvals/${id}/reject`
      await api.post(endpoint, { comment })
      setTasks(tasks.filter(t => t.id !== id))
      setResultTarget(id)
      setResultMsg(`Request #${id} ${pendingAction === 'approve' ? 'approved' : 'rejected'}.`)
      setCommentTarget(null)
      setPendingAction('')
      setComment('')
      setTimeout(() => setResultTarget(null), 3000)
    } catch (e) {
      setError(e.response?.data?.message || 'Action failed')
    } finally {
      setProcessing(null)
    }
  }

  return (
    <div className="page">
      <h1>Approval Tasks</h1>
      {loading && <div className="loading">Loading...</div>}
      {!loading && tasks.length === 0 && <div className="empty">No pending tasks.</div>}
      {!loading && tasks.length > 0 && (
        <div className="task-list">
          {tasks.map((t) => (
            <div key={t.id} className="task-card">
              <div className="task-header">
                <h3>{t.title}</h3>
                <span className={`priority-tag priority-${t.priority?.toLowerCase()}`}>{t.priority}</span>
              </div>
              <p className="task-submitter">Submitted by <strong>{t.submitter?.username}</strong></p>
              <div className="task-actions">
                <button className="btn-approve" onClick={() => approve(t.id)} disabled={processing === t.id}>
                  {processing === t.id ? '...' : 'Approve'}
                </button>
                <button className="btn-reject" onClick={() => reject(t.id)} disabled={processing === t.id}>
                  {processing === t.id ? '...' : 'Reject'}
                </button>
                <Link to={`/requests/${t.id}`} className="view-link">View Detail</Link>
              </div>
              {commentTarget === t.id && (
                <div className="comment-box">
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Add a comment"
                    rows="2"
                  ></textarea>
                  <div className="comment-actions">
                    <button className="btn-primary btn-sm" onClick={() => doAction(t.id)}>Confirm</button>
                    <button className="btn-cancel btn-sm" onClick={cancelComment}>Cancel</button>
                  </div>
                </div>
              )}
              {resultTarget === t.id && <p className="success-msg">{resultMsg}</p>}
            </div>
          ))}
        </div>
      )}
      {error && <p className="error-msg">{error}</p>}
    </div>
  )
}
