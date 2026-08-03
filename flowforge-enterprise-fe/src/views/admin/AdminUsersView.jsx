import { useState, useEffect } from 'react'
import api from '../../api'
import './AdminUsersView.css'

export default function AdminUsersView() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [togglingId, setTogglingId] = useState(null)

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    try {
      setLoading(true)
      const { data } = await api.get('/api/users')
      setUsers(data)
    } catch (e) {
      setError(e.response?.data?.message || '加载用户列表失败')
    } finally {
      setLoading(false)
    }
  }

  const toggleUserStatus = async (userId, currentStatus) => {
    setTogglingId(userId)
    try {
      await api.patch(`/api/users/${userId}/status`, { status: currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' })
      setUsers(users.map(u =>
        u.id === userId ? { ...u, status: currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' } : u
      ))
    } catch (e) {
      setError(e.response?.data?.message || '切换状态失败')
    } finally {
      setTogglingId(null)
    }
  }

  const filteredUsers = users.filter(user =>
    user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const formatDate = (dateStr) => {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleString('zh-CN')
  }

  return (
    <div className="admin-page">
      <h1>用户管理</h1>

      <div className="admin-toolbar">
        <input
          type="text"
          className="search-input"
          placeholder="搜索用户名或邮箱..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading && <div className="loading">加载中...</div>}
      {error && <div className="error-message">{error}</div>}

      {!loading && (
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>用户名</th>
                <th>邮箱</th>
                <th>角色</th>
                <th>状态</th>
                <th>创建时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="7" className="empty-message">
                    {searchTerm ? '未找到匹配的用户' : '暂无用户数据'}
                  </td>
                </tr>
              ) : (
                filteredUsers.map(user => (
                  <tr key={user.id}>
                    <td>{user.id}</td>
                    <td>{user.username}</td>
                    <td>{user.email || '-'}</td>
                    <td>
                      <span className={`role-badge role-${user.role?.toLowerCase()}`}>
                        {user.role}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge status-${user.status?.toLowerCase()}`}>
                        {user.status === 'ACTIVE' ? '启用' : '禁用'}
                      </span>
                    </td>
                    <td>{formatDate(user.createdAt)}</td>
                    <td>
                      <button
                        className={`btn-toggle ${user.status === 'ACTIVE' ? 'btn-disable' : 'btn-enable'}`}
                        onClick={() => toggleUserStatus(user.id, user.status)}
                        disabled={togglingId === user.id}
                      >
                        {togglingId === user.id ? '处理中...' : (user.status === 'ACTIVE' ? '禁用' : '启用')}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
