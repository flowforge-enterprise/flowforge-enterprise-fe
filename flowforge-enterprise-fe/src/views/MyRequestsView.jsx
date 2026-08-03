import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'
import SearchBar from '../components/SearchBar'
import FilterBar from '../components/FilterBar'
import Pagination from '../components/Pagination'
import './MyRequestsView.css'

function formatDate(d) {
  return d ? new Date(d).toLocaleString() : '-'
}

export default function MyRequestsView() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  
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
    const loadRequests = async () => {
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

        const { data } = await api.get('/api/workflows/my', { params })
        
        // 处理分页响应
        if (data.content) {
          setRequests(data.content)
          setTotalPages(data.totalPages || 1)
          setTotalElements(data.totalElements || 0)
        } else if (Array.isArray(data)) {
          // 兼容旧的响应格式
          setRequests(data)
          setTotalPages(1)
          setTotalElements(data.length)
        }
      } catch (e) {
        setError(e.response?.data?.message || 'Failed to load requests')
      } finally {
        setLoading(false)
      }
    }
    loadRequests()
  }, [currentPage, pageSize, searchKeyword, filters])

  const handleSearch = (keyword) => {
    setSearchKeyword(keyword)
    setCurrentPage(1) // 重置到第一页
  }

  const handleFilterChange = (name, value) => {
    setFilters(prev => ({ ...prev, [name]: value }))
    setCurrentPage(1) // 重置到第一页
  }

  const handlePageChange = (page) => {
    setCurrentPage(page)
  }

  return (
    <div className="page">
      <h1>My Requests</h1>
      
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
      {!loading && requests.length === 0 && <div className="empty">No requests submitted yet.</div>}
      {!loading && requests.length > 0 && (
        <>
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
          
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            disabled={loading}
          />
          
          {totalElements > 0 && (
            <div className="pagination-info">
              Showing {(currentPage - 1) * pageSize + 1} - {Math.min(currentPage * pageSize, totalElements)} of {totalElements} requests
            </div>
          )}
        </>
      )}
      {error && <p className="error-msg">{error}</p>}
    </div>
  )
}
