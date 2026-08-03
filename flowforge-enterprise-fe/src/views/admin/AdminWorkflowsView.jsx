import { useState, useEffect } from 'react'
import api from '../../api'
import './AdminWorkflowsView.css'

export default function AdminWorkflowsView() {
  const [workflows, setWorkflows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const pageSize = 10

  useEffect(() => {
    loadWorkflows()
  }, [currentPage, statusFilter])

  const loadWorkflows = async () => {
    try {
      setLoading(true)
      const params = {
        page: currentPage - 1, // Spring Data 从 0 开始
        size: pageSize
      }
      if (statusFilter) params.status = statusFilter

      const { data } = await api.get('/api/workflows', { params })
      setWorkflows(data.content || [])
      setTotalPages(data.totalPages || 1)
    } catch (e) {
      setError(e.response?.data?.message || '加载工作流列表失败')
    } finally {
      setLoading(false)
    }
  }

  const filteredWorkflows = workflows.filter(wf =>
    wf.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    wf.description?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const formatDate = (dateStr) => {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleString('zh-CN')
  }

  const getStatusLabel = (status) => {
    const labels = {
      'PENDING': '待审批',
      'APPROVED': '已批准',
      'REJECTED': '已拒绝',
      'CANCELLED': '已取消'
    }
    return labels[status] || status
  }

  return (
    <div className="admin-page">
      <h1>Workflow 管理</h1>

      <div className="admin-toolbar">
        <input
          type="text"
          className="search-input"
          placeholder="搜索名称或描述..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select
          className="filter-select"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value)
            setCurrentPage(1)
          }}
        >
          <option value="">全部状态</option>
          <option value="DRAFT">草稿</option>
          <option value="ACTIVE">启用</option>
          <option value="INACTIVE">禁用</option>
          <option value="ARCHIVED">归档</option>
        </select>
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
                  <th>名称</th>
                  <th>描述</th>
                  <th>状态</th>
                  <th>创建者</th>
                  <th>创建时间</th>
                  <th>更新时间</th>
                </tr>
              </thead>
              <tbody>
                {filteredWorkflows.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="empty-message">
                      {searchTerm || statusFilter ? '未找到匹配的工作流' : '暂无工作流数据'}
                    </td>
                  </tr>
                ) : (
                  filteredWorkflows.map(wf => (
                    <tr key={wf.id}>
                      <td>{wf.id}</td>
                      <td>{wf.title}</td>
                      <td className="description-cell">{wf.description || '-'}</td>
                      <td>
                        <span className={`status-tag status-${wf.status?.toLowerCase()}`}>
                          {getStatusLabel(wf.status)}
                        </span>
                      </td>
                      <td>{wf.submitter?.username || '-'}</td>
                      <td>{formatDate(wf.createdAt)}</td>
                      <td>{formatDate(wf.updatedAt)}</td>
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
