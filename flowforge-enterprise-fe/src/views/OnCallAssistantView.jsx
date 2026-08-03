import { useState } from 'react'
import api from '../api'
import './OnCallAssistantView.css'

export default function OnCallAssistantView() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSend = async () => {
    if (!input.trim() || loading) return

    const userMessage = { role: 'user', content: input.trim() }
    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const res = await api.post('/api/ai/on-call', {
        question: input.trim()
      })

      const assistantMessage = {
        role: 'assistant',
        content: res.data.summary || res.data.response || res.data.message || 'No response received',
        structured: {
          severity: res.data.severity,
          recommendedActions: res.data.recommendedActions || [],
        },
        evidence: res.data.evidence || [],
        confidence: res.data.confidence || null,
      }
      setMessages((prev) => [...prev, assistantMessage])
    } catch (err) {
      const errorMessage = {
        role: 'assistant',
        content: err.response?.data?.message || 'Failed to get response from AI assistant',
        isError: true,
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleClear = () => {
    setMessages([])
  }

  const renderMessage = (msg, idx) => {
    if (msg.role === 'user') {
      return (
        <div key={idx} className="oncall-message oncall-user">
          <div className="oncall-message-role">You</div>
          <div className="oncall-message-content">{msg.content}</div>
        </div>
      )
    }

    return (
      <div key={idx} className={`oncall-message oncall-assistant ${msg.isError ? 'oncall-error' : ''}`}>
        <div className="oncall-message-role">Assistant</div>
        <div className="oncall-message-content">
          {msg.content}

          {msg.structured && (
            <div className="oncall-structured">
              {msg.structured.severity && (
                <div className={`oncall-severity severity-${msg.structured.severity.toLowerCase()}`}>
                  Severity: {msg.structured.severity}
                </div>
              )}

              {msg.structured.affectedService && (
                <div className="oncall-detail">
                  <strong>Affected Service:</strong> {msg.structured.affectedService}
                </div>
              )}

              {msg.structured.timeRange && (
                <div className="oncall-detail">
                  <strong>Time Range:</strong> {msg.structured.timeRange}
                </div>
              )}

              {msg.structured.symptoms && msg.structured.symptoms.length > 0 && (
                <div className="oncall-section">
                  <strong>Observed Symptoms:</strong>
                  <ul>
                    {msg.structured.symptoms.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
              )}

              {msg.structured.likelyCause && (
                <div className="oncall-section">
                  <strong>Likely Cause:</strong>
                  <p>{msg.structured.likelyCause}</p>
                </div>
              )}

              {msg.structured.recommendedActions && msg.structured.recommendedActions.length > 0 && (
                <div className="oncall-section">
                  <strong>Recommended Actions:</strong>
                  <ol>
                    {msg.structured.recommendedActions.map((a, i) => <li key={i}>{a}</li>)}
                  </ol>
                </div>
              )}

              {msg.structured.relatedCorrelationIds && msg.structured.relatedCorrelationIds.length > 0 && (
                <div className="oncall-section">
                  <strong>Related Correlation IDs:</strong>
                  <div className="oncall-correlation-ids">
                    {msg.structured.relatedCorrelationIds.map((id, i) => (
                      <span key={i} className="correlation-id-tag">{id}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {msg.evidence && msg.evidence.length > 0 && (
            <div className="oncall-evidence">
              <strong>Evidence:</strong>
              <ul>
                {msg.evidence.map((e, i) => <li key={i}>{e}</li>)}
              </ul>
            </div>
          )}

          {msg.confidence && (
            <div className="oncall-confidence">
              Confidence: {Math.round(msg.confidence * 100)}%
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <h1>On-call Assistant</h1>
      <div className="oncall-container">
        <div className="oncall-header">
          <span className="oncall-icon">🤖</span>
          <span>Ask questions about on-call procedures, incidents, or troubleshooting</span>
          {messages.length > 0 && (
            <button className="oncall-clear-btn" onClick={handleClear}>
              Clear Chat
            </button>
          )}
        </div>

        <div className="oncall-messages">
          {messages.length === 0 && (
            <div className="oncall-empty">
              <p>Start a conversation with the AI assistant</p>
              <p className="oncall-hint">Try asking: "Why is the workflow service unhealthy?" or "What caused the notification failure?"</p>
            </div>
          )}
          {messages.map(renderMessage)}
          {loading && (
            <div className="oncall-message oncall-assistant">
              <div className="oncall-message-role">Assistant</div>
              <div className="oncall-message-content oncall-typing">Analyzing system data...</div>
            </div>
          )}
        </div>

        <div className="oncall-input-area">
          <textarea
            className="oncall-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your question here..."
            rows="3"
            disabled={loading}
          />
          <button
            className="oncall-send-btn"
            onClick={handleSend}
            disabled={loading || !input.trim()}
          >
            {loading ? 'Sending...' : 'Send'}
          </button>
        </div>
      </div>
    </div>
  )
}
