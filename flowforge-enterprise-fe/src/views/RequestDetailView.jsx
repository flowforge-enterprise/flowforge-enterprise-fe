import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import useAuthStore from '../stores/auth'
import api from '../api'
import Timeline from '../components/Timeline'
import AttachmentList from '../components/AttachmentList'
import './RequestDetailView.css'

function formatDate(d) {
  return d ? new Date(d).toLocaleString() : '-'
}

function getSLAStatus(dueAt) {
  if (!dueAt) return null
  const now = new Date()
  const due = new Date(dueAt)
  const diff = due - now
  if (diff < 0) return 'overdue'
  if (diff < 24 * 60 * 60 * 1000) return 'urgent'
  return 'normal'
}

export default function RequestDetailView() {
  const { id } = useParams()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const [req, setReq] = useState(null)
  const [approvalRecords, setApprovalRecords] = useState([])
  const [auditLogs, setAuditLogs] = useState([])
  const [approvalChain, setApprovalChain] = useState([])
  const [timeline, setTimeline] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    const loadDetail = async () => {
      try {
        const [detailRes, auditRes, chainRes, timelineRes] = await Promise.all([
          api.get(`/api/workflows/${id}`),
          api.get(`/api/audit-logs?workflowId=${id}`),
          api.get(`/api/workflows/${id}/approval-chain`),
          api.get(`/api/workflows/${id}/timeline`),
        ])
        setReq(detailRes.data)
        setApprovalRecords(detailRes.data.approvalRecords || [])
        setAuditLogs(auditRes.data)
        setApprovalChain(chainRes.data || [])
        setTimeline(timelineRes.data || [])
      } catch (e) {
        setError(e.response?.data?.message || 'Failed to load request')
      } finally {
        setLoading(false)
      }
    }
    loadDetail()
  }, [id])

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this request?')) return
    setCancelling(true)
    try {
      await api.post(`/api/workflows/${id}/cancel`)
      alert('Request cancelled successfully')
      navigate('/my-requests')
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to cancel request')
    } finally {
      setCancelling(false)
    }
  }

  const slaStatus = getSLAStatus(req?.dueAt)

  return (
    <div className="page">
      <h1>Request Detail</h1>
      {loading && <div className="loading">Loading...</div>}
      {!loading && !req && <div className="empty">Request not found.</div>}
      {!loading && req && (
        <div className="detail-content">
          <div className="detail-card">
            <div className="detail-header">
              <h2>{req.title}</h2>
              <span className={`status-tag status-${req.status?.toLowerCase()}`}>{req.status}</span>
              {req.status === 'PENDING' && (
                <button
                  className="btn-cancel"
                  onClick={handleCancel}
                  disabled={cancelling}
                >
                  {cancelling ? 'Cancelling...' : 'Cancel Request'}
                </button>
              )}
            </div>
            <div className="detail-grid">
              <div className="detail-item">
                <span className="detail-label">ID</span>
                <span>{req.id}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Type</span>
                <span>{req.requestType}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Priority</span>
                <span className={`priority-tag priority-${req.priority?.toLowerCase()}`}>{req.priority}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Submitter</span>
                <span>{req.submitter?.username}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Approver</span>
                <span>{req.approver?.username || '-'}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Created</span>
                <span>{formatDate(req.createdAt)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Updated</span>
                <span>{formatDate(req.updatedAt)}</span>
              </div>
              {req.dueAt && (
                <div className="detail-item">
                  <span className="detail-label">Due At</span>
                  <span>{formatDate(req.dueAt)}</span>
                </div>
              )}
              {req.escalatedAt && (
                <div className="detail-item">
                  <span className="detail-label">Escalated At</span>
                  <span>{formatDate(req.escalatedAt)}</span>
                </div>
              )}
              {slaStatus && (
                <div className="detail-item">
                  <span className="detail-label">SLA Status</span>
                  <span className={`sla-tag sla-${slaStatus}`}>
                    {slaStatus === 'overdue' ? 'Overdue' : slaStatus === 'urgent' ? 'Urgent' : 'On Track'}
                  </span>
                </div>
              )}
              {req.correlationId && (
                <div className="detail-item">
                  <span className="detail-label">Correlation ID</span>
                  <span className="correlation-id">{req.correlationId}</span>
                </div>
              )}
            </div>
            {req.description && (
              <div className="detail-section">
                <h4>Description</h4>
                <p>{req.description}</p>
              </div>
            )}
          </div>

          {approvalChain.length > 0 && (
            <div className="section">
              <h3>Approval Chain</h3>
              <div className="approval-chain-list">
                {approvalChain.map((step, idx) => (
                  <div key={step.id || idx} className={`approval-chain-step step-${step.status?.toLowerCase() || 'pending'}`}>
                    <div className="step-number">{idx + 1}</div>
                    <div className="step-content">
                      <div className="step-header">
                        <span className="step-approver">{step.approver?.username || step.approverName || 'Pending'}</span>
                        <span className={`step-status status-${step.status?.toLowerCase() || 'pending'}`}>
                          {step.status || 'PENDING'}
                        </span>
                      </div>
                      {step.comment && <p className="step-comment">{step.comment}</p>}
                      {step.decidedAt && <span className="step-time">{formatDate(step.decidedAt)}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {approvalRecords.length > 0 && (
            <div className="section">
              <h3>Approval Records</h3>
              {approvalRecords.map((r) => (
                <div key={r.id} className="approval-record">
                  <div className="record-header">
                    <span className={`decision-tag decision-${r.decision?.toLowerCase()}`}>{r.decision}</span>
                    <span className="record-time">{formatDate(r.createdAt)}</span>
                  </div>
                  {r.comment && <p className="record-comment">{r.comment}</p>}
                </div>
              ))}
            </div>
          )}

          {timeline.length > 0 && (
            <div className="section">
              <h3>Timeline</h3>
              <Timeline events={timeline} />
            </div>
          )}

          {auditLogs.length > 0 && (
            <div className="section">
              <h3>Audit Logs</h3>
              {auditLogs.map((log) => (
                <div key={log.id} className="audit-item">
                  <span className={`audit-action action-${log.action}`}>{log.action}</span>
                  <span className="audit-actor">{log.actorUsername}</span>
                  <span className="audit-time">{formatDate(log.createdAt)}</span>
                </div>
              ))}
            </div>
          )}

          <AttachmentList workflowId={id} />
        </div>
      )}
      {error && <p className="error-msg">{error}</p>}
      <Link to="/" className="back-link">← Back</Link>
    </div>
  )
}
