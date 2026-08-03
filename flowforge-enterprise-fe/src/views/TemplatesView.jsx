import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'
import './TemplatesView.css'

export default function TemplatesView() {
  const navigate = useNavigate()
  const [templates, setTemplates] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadTemplates = async () => {
      try {
        const res = await api.get('/api/workflow-templates')
        setTemplates(res.data)
      } catch (e) {
        setError(e.response?.data?.message || 'Failed to load templates')
      } finally {
        setLoading(false)
      }
    }
    loadTemplates()
  }, [])

  const handleUseTemplate = (template) => {
    navigate('/submit', {
      state: {
        prefill: {
          title: template.title || '',
          description: template.description || '',
          requestType: template.requestType || 'General Request',
          priority: template.priority || '',
        },
      },
    })
  }

  return (
    <div className="page">
      <h1>Workflow Templates</h1>
      {loading && <div className="loading">Loading templates...</div>}
      {!loading && error && <p className="error-msg">{error}</p>}
      {!loading && templates.length === 0 && !error && (
        <div className="empty">No templates available.</div>
      )}
      {!loading && templates.length > 0 && (
        <div className="template-grid">
          {templates.map((t) => (
            <div key={t.id} className="template-card">
              <div className="template-header">
                <h3>{t.name || t.title}</h3>
                {t.requestType && (
                  <span className="template-type">{t.requestType}</span>
                )}
              </div>
              <p className="template-desc">{t.description || 'No description'}</p>
              {t.priority && (
                <span className={`priority-tag priority-${t.priority?.toLowerCase()}`}>
                  {t.priority}
                </span>
              )}
              <button
                className="btn-primary btn-use-template"
                onClick={() => handleUseTemplate(t)}
              >
                Use Template
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
