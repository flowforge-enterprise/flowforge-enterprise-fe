import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'
import './SubmitRequestView.css'

export default function SubmitRequestView() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '',
    description: '',
    requestType: 'General Request',
    priority: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess(false)
    setLoading(true)
    try {
      await api.post('/api/workflows', { ...form })
      setSuccess(true)
      setForm({
        title: '',
        description: '',
        requestType: 'General Request',
        priority: '',
      })
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      <h1>Submit Request</h1>
      <form className="request-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="title">Title <span className="required">*</span></label>
          <input
            id="title"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Request title"
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="description">Description <span className="required">*</span></label>
          <textarea
            id="description"
            name="description"
            value={form.description}
            onChange={handleChange}
            rows="4"
            placeholder="Describe your request"
            required
          ></textarea>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="requestType">Request Type</label>
            <input
              id="requestType"
              name="requestType"
              value={form.requestType}
              onChange={handleChange}
              placeholder="General Request"
            />
          </div>
          <div className="form-group">
            <label htmlFor="priority">Priority <span className="required">*</span></label>
            <select
              id="priority"
              name="priority"
              value={form.priority}
              onChange={handleChange}
              required
            >
              <option value="">Select priority</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
          </div>
        </div>
        {success && <p className="success-msg">Request submitted successfully!</p>}
        {error && <p className="error-msg">{error}</p>}
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Submitting...' : 'Submit Request'}
        </button>
        {success && (
          <button type="button" className="btn-link" onClick={() => navigate('/my-requests')}>
            View My Requests →
          </button>
        )}
      </form>
    </div>
  )
}
