import { useState, useEffect } from 'react'
import api from '../../api'
import './AdminAuditView.css'

export default function AdminAuditView() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionFilter, setActionFilter] = useState('')
  const [userFilter, setUserFilter] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const pageSize = 20

  useEffect(() => {
    loadLogs()
  }, [currentPage, actionFilter, userFilter, startDate, endDate])

  const loadLogs = async () => {
    try {
      setLoading(true)
      const params = {
        page: currentPage,
        pageSize
      }
      if (actionFilter) params.action = actionFilter
      if (userFilter) params.userId = userFilter
      if (startDate) params.startDate = startDate
      if (endDate) params.endDate = endDate

      const { data } = await api.get('/api/audit-logs', { params })
      setLogs(data.logs || data)
      setTotalPages(data.totalPages || 1)
    } catch (e) {
      setError(e.response?.data?.message || '加载审计日志失败')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleString('zh-CN')
  }

  const getActionLabel = (action) => {
    const labels = {
      'CREATE': '创建',
      'UPDATE': '更新',
      'DELETE': '删除',
      'LOGIN': '登录',
      'LOGOUT': '登出',
      'APPROVE': '审批通过',
      'REJECT': '审批拒绝'
    }
    return labels[action] || action
  }

  return (
    <div className="admin-page">
      <h1>审计日志</h1>

      <div className="admin-toolbar audit-toolbar">
        <select
          className="filter-select"
          value={actionFilter}
          onChange={(e) => {
            setActionFilter(e.target.value)
            setCurrentPage(1)
          }}
        >
          <option value="">全部操作</option>
          <option value="CREATE">创建</option>
          <option value="UPDATE">更新</option>
          <option value="DELETE">删除</option>
          <option value="LOGIN">登录</option>
          <option value="LOGOUT">登出</option>
          <option value="APPROVE">审批通过</option>
          <option value="REJECT">审批拒绝</option>
        </select>

        <input
          type="text"
          className="search-input"
          placeholder="用户 ID..."
          value={userFilter}
          onChange={(e) => {
            setUserFilter(e.target.value)
            setCurrentPage(1)
          }}
        />

        <div className="date-range">
          <label>开始日期:</label>
          <input
            type="date"
            className="date-input"
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value)
              setCurrentPage(1)
            }}
          />
        </div>

        <div className="date-range">
          <label>结束日期:</label>
          <input
            type="date"
            className="date-input"
            value={endDate}
            onChange={(e) => {
              setEndDate(e.target.value)
              setCurrentPage(1)
            }}
          />
        </div>
      </div>

      {loading && <div className="loading">加载中...</div>}
      {error && <div className="error-message">{error}</div>}

      {!loading && (
        <>
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>操作</th>
                  <th>用户</th>
                  <th>资源类型</th>
                  <th>资源 ID</th>
                  <th>详情</th>
                  <th>IP 地址</th>
                  <th>时间</th>
                </tr>
              </thead>
              <tbody>
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="empty-message">
                      暂无审计日志
                    </td>
                  </tr>
                ) : (
                  logs.map(log => (
                    <tr key={log.id}>
                      <td>{log.id}</td>
                      <td>
                        <span className={`action-tag action-${log.action?.toLowerCase()}`}>
                          {getActionLabel(log.action)}
                        </span>
                      </td>
                      <td>{log.user?.username || log.userId || '-'}</td>
                      <td>{log.resourceType || '-'}</td>
                      <td>{log.resourceId || '-'}</td>
                      <td className="details-cell">{log.details || '-'}</td>
                      <td>{log.ipAddress || '-'}</td>
                      <td>{formatDate(log.createdAt)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button
                className="page-btn"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                上一页
              </button>
              <span className="page-info">
                第 {currentPage} / {totalPages} 页
              </span>
              <button
                className="page-btn"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                下一页
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
