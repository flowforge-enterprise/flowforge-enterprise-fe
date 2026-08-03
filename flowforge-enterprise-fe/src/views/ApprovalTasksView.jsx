import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'
import SearchBar from '../components/SearchBar'
import FilterBar from '../components/FilterBar'
import Pagination from '../components/Pagination'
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

  // 搜索和筛选状态
  const [searchKeyword, setSearchKeyword] = useState('')
  const [filters, setFilters] = useState({
    status: '',
    priority: ''
  })

  // 分页状态
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize] = useState(10)
  const [totalPages, setTotalPages] = useState(1)
  const [totalElements, setTotalElements] = useState(0)

  // 筛选配置
  const filterConfig = [
    {
      name: 'status',
      label: 'Status:',
      options: [
        { value: 'PENDING', label: 'Pending' },
        { value: 'APPROVED', label: 'Approved' },
        { value: 'REJECTED', label: 'Rejected' }
      ]
    },
    {
      name: 'priority',
      label: 'Priority:',
      options: [
        { value: 'LOW', label: 'Low' },
        { value: 'MEDIUM', label: 'Medium' },
        { value: 'HIGH', label: 'High' }
      ]
    }
  ]

  useEffect(() => {
    const loadTasks = async () => {
      setLoading(true)
      try {
        const params = {
          page: currentPage - 1,
          size: pageSize
        }

        if (searchKeyword) {
          params.title = searchKeyword
        }

        if (filters.status) {
          params.status = filters.status
        }

        if (filters.priority) {
          params.priority = filters.priority
        }

        const { data } = await api.get('/api/approvals/tasks', { params })

        // 处理分页响应
        if (data.content) {
          setTasks(data.content)
          setTotalPages(data.totalPages || 1)
          setTotalElements(data.totalElements || 0)
        } else if (Array.isArray(data)) {
          // 兼容旧的响应格式
          setTasks(data)
          setTotalPages(1)
          setTotalElements(data.length)
        }
      } catch (e) {
        setError(e.response?.data?.message || 'Failed to load tasks')
      } finally {
        setLoading(false)
      }
    }
    loadTasks()
  }, [currentPage, pageSize, searchKeyword, filters])

  const handleSearch = (keyword) => {
    setSearchKeyword(keyword)
    setCurrentPage(1)
  }

  const handleFilterChange = (name, value) => {
    setFilters(prev => ({ ...prev, [name]: value }))
    setCurrentPage(1)
  }

  const handlePageChange = (page) => {
    setCurrentPage(page)
  }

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

      {/* 搜索和筛选工具栏 */}
      <div className="toolbar">
        <SearchBar
          placeholder="Search by title..."
          value={searchKeyword}
          onChange={setSearchKeyword}
          onSearch={handleSearch}
        />
        <FilterBar
          filters={filterConfig}
          values={filters}
          onChange={handleFilterChange}
        />
      </div>

      {loading && <div className="loading">Loading...</div>}
      {!loading && tasks.length === 0 && <div className="empty">No pending tasks.</div>}
      {!loading && tasks.length > 0 && (
        <>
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
                      disabled={processing === t.id}
                    ></textarea>
                    <div className="comment-actions">
                      <button 
                        className="btn-primary btn-sm" 
                        onClick={() => doAction(t.id)}
                        disabled={processing === t.id}
                      >
                        {processing === t.id ? 'Processing...' : 'Confirm'}
                      </button>
                      <button 
                        className="btn-cancel btn-sm" 
                        onClick={cancelComment}
                        disabled={processing === t.id}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
                {resultTarget === t.id && <p className="success-msg">{resultMsg}</p>}
              </div>
            ))}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            disabled={loading}
          />

          {totalElements > 0 && (
            <div className="pagination-info">
              Showing {(currentPage - 1) * pageSize + 1} - {Math.min(currentPage * pageSize, totalElements)} of {totalElements} tasks
            </div>
          )}
        </>
      )}
      {error && <p className="error-msg">{error}</p>}
    </div>
  )
}
