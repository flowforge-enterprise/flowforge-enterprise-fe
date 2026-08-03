import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import useAuthStore from '../stores/auth'
import api from '../api'
import StatisticsCard from '../components/StatisticsCard'
import './DashboardView.css'

export default function DashboardView() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const [statistics, setStatistics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    // 只有 ADMIN 用户才能访问统计数据
    if (user?.role !== 'ADMIN') {
      setLoading(false)
      return
    }

    const loadStatistics = async () => {
      try {
        const { data } = await api.get('/api/workflows/stats')
        setStatistics(data)
      } catch (e) {
        setError(e.response?.data?.message || 'Failed to load statistics')
      } finally {
        setLoading(false)
      }
    }
    loadStatistics()
  }, [user?.role])

  return (
    <div className="page">
      <h1>Dashboard</h1>
      <p className="welcome">Welcome, <strong>{user?.username}</strong></p>

      {/* Workflow Statistics */}
      <div className="statistics-section">
        <h2 className="section-title">Workflow Statistics</h2>
        {loading && <div className="loading">Loading statistics...</div>}
        {error && <p className="error-msg">{error}</p>}
        {!loading && statistics && (
          <>
            <div className="statistics-grid">
              <StatisticsCard
                title="Total Requests"
                value={statistics.totalRequests || 0}
                icon="📊"
                color="#1890ff"
              />
              <StatisticsCard
                title="Pending Approval"
                value={statistics.pendingCount || 0}
                icon="⏳"
                color="#faad14"
              />
              <StatisticsCard
                title="Approved"
                value={statistics.approvedCount || 0}
                icon="✓"
                color="#52c41a"
              />
              <StatisticsCard
                title="Rejected"
                value={statistics.rejectedCount || 0}
                icon="✗"
                color="#ff4d4f"
              />
            </div>

            {/* 最近7天申请趋势 */}
            {statistics.recentTrend && statistics.recentTrend.length > 0 && (
              <div className="trend-section">
                <h3 className="trend-title">Recent 7 Days Trend</h3>
                <div className="trend-chart">
                  {statistics.recentTrend.map((item, index) => (
                    <div key={index} className="trend-bar-wrapper">
                      <div
                        className="trend-bar"
                        style={{
                          height: `${(item.count / Math.max(...statistics.recentTrend.map(i => i.count), 1)) * 100}%`
                        }}
                        title={`${item.date}: ${item.count} requests`}
                      >
                        <span className="trend-count">{item.count}</span>
                      </div>
                      <div className="trend-label">{item.date}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 按类型分布 */}
            {statistics.typeDistribution && Object.keys(statistics.typeDistribution).length > 0 && (
              <div className="distribution-section">
                <h3 className="distribution-title">Distribution by Type</h3>
                <div className="distribution-list">
                  {Object.entries(statistics.typeDistribution).map(([type, count]) => (
                    <div key={type} className="distribution-item">
                      <span className="distribution-type">{type}</span>
                      <div className="distribution-bar-wrapper">
                        <div
                          className="distribution-bar"
                          style={{
                            width: `${(count / Math.max(...Object.values(statistics.typeDistribution), 1)) * 100}%`
                          }}
                        ></div>
                      </div>
                      <span className="distribution-count">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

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
