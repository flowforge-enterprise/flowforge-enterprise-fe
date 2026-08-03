import { useState, useEffect } from 'react'
import api from '../api'
import './AttachmentList.css'

export default function AttachmentList({ workflowId }) {
  const [attachments, setAttachments] = useState([])
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)

  useEffect(() => {
    if (workflowId) {
      loadAttachments()
    }
  }, [workflowId])

  const loadAttachments = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.get(`/api/attachments/workflow/${workflowId}`)
      setAttachments(res.data || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load attachments')
    } finally {
      setLoading(false)
    }
  }

  const handleFileSelect = (e) => {
    setSelectedFile(e.target.files[0])
  }

  const handleUpload = async () => {
    if (!selectedFile) return

    setUploading(true)
    setError('')

    const formData = new FormData()
    formData.append('file', selectedFile)
    formData.append('workflowId', workflowId)

    try {
      await api.post('/api/attachments', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setSelectedFile(null)
      loadAttachments()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload file')
    } finally {
      setUploading(false)
    }
  }

  const handleDownload = async (attachmentId, filename) => {
    try {
      const res = await api.get(`/api/attachments/${attachmentId}/content`, {
        responseType: 'blob',
      })
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', filename)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to download file')
    }
  }

  const handleDelete = async (attachmentId) => {
    if (!window.confirm('Are you sure you want to delete this attachment?')) return

    setError('')
    try {
      await api.delete(`/api/attachments/${attachmentId}`)
      loadAttachments()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete attachment')
    }
  }

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  return (
    <div className="attachment-list">
      <div className="attachment-header">
        <h3>Attachments</h3>
        <button className="attachment-refresh-btn" onClick={loadAttachments} disabled={loading}>
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      <div className="attachment-upload">
        <input
          type="file"
          onChange={handleFileSelect}
          className="attachment-file-input"
          disabled={uploading}
        />
        <button
          className="attachment-upload-btn"
          onClick={handleUpload}
          disabled={!selectedFile || uploading}
        >
          {uploading ? 'Uploading...' : 'Upload'}
        </button>
      </div>

      {error && <p className="attachment-error">{error}</p>}

      {loading && !error && <div className="attachment-loading">Loading attachments...</div>}

      {!loading && attachments.length === 0 && (
        <div className="attachment-empty">No attachments yet</div>
      )}

      {attachments.length > 0 && (
        <div className="attachment-items">
          {attachments.map((att) => (
            <div key={att.id} className="attachment-item">
              <div className="attachment-info">
                <span className="attachment-name">{att.filename || att.name}</span>
                <span className="attachment-size">{formatFileSize(att.size)}</span>
              </div>
              <div className="attachment-actions">
                <button
                  className="attachment-action-btn download"
                  onClick={() => handleDownload(att.id, att.filename || att.name)}
                >
                  Download
                </button>
                <button
                  className="attachment-action-btn delete"
                  onClick={() => handleDelete(att.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
