import { useState } from 'react'
import useAuthStore from '../stores/auth'
import './ChangePasswordView.css'

export default function ChangePasswordView() {
  const changePassword = useAuthStore((s) => s.changePassword)
  const [formData, setFormData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess(false)

    if (formData.newPassword !== formData.confirmPassword) {
      setError('新密码不一致')
      return
    }

    if (formData.newPassword.length < 6) {
      setError('密码长度至少 6 位')
      return
    }

    setLoading(true)
    try {
      await changePassword(formData.oldPassword, formData.newPassword)
      setSuccess(true)
      setFormData({ oldPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      setError(err.response?.data?.message || '修改密码失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      <h1>修改密码</h1>
      <form className="password-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="oldPassword">当前密码 <span className="required">*</span></label>
          <input
            id="oldPassword"
            name="oldPassword"
            type="password"
            value={formData.oldPassword}
            onChange={handleChange}
            placeholder="输入当前密码"
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="newPassword">新密码 <span className="required">*</span></label>
          <input
            id="newPassword"
            name="newPassword"
            type="password"
            value={formData.newPassword}
            onChange={handleChange}
            placeholder="输入新密码"
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="confirmPassword">确认新密码 <span className="required">*</span></label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="再次输入新密码"
            required
          />
        </div>
        {success && <p className="success-msg">密码修改成功！</p>}
        {error && <p className="error-msg">{error}</p>}
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? '提交中...' : '修改密码'}
        </button>
      </form>
    </div>
  )
}
