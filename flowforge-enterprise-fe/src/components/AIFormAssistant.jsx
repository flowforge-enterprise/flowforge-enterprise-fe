import { useState } from 'react'
import api from '../api'
import './AIFormAssistant.css'

export default function AIFormAssistant({ onApply, availableRequestTypes = [], availablePriorities = [] }) {
  const [description, setDescription] = useState('')
  const [suggestion, setSuggestion] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [acceptedFields, setAcceptedFields] = useState({})

  const handleGenerate = async () => {
    if (!description.trim()) return
    setError('')
    setSuggestion(null)
    setAcceptedFields({})
    setLoading(true)
    try {
      const res = await api.post('/api/ai/form-assistant', {
        input: description,
        availableRequestTypes,
        availablePriorities
      })
      setSuggestion(res.data)
    } catch (err) {
      setError(err.response?.data?.message || 'AI service unavailable. You can still fill the form manually.')
    } finally {
      setLoading(false)
    }
  }

  const handleApplyAll = () => {
    if (suggestion && onApply) {
      onApply(suggestion)
    }
  }

  const handleApplyField = (fieldName, value) => {
    setAcceptedFields(prev => ({ ...prev, [fieldName]: true }))
    if (onApply) {
      onApply({ [fieldName]: value })
    }
  }

  const isFieldAccepted = (fieldName) => acceptedFields[fieldName] === true

  return (
    <div className="ai-assistant">
      <div className="ai-assistant-header">
        <span className="ai-icon">✨</span>
        <span>AI Form Assistant</span>
        <span className="ai-badge">Beta</span>
      </div>
      <div className="ai-assistant-body">
        <textarea
          className="ai-input"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe your request in natural language, e.g. 'I need to travel to Shanghai next week for a client meeting. Budget: 4500 RMB.'"
          rows="3"
        />
        <button
          className="ai-generate-btn"
          onClick={handleGenerate}
          disabled={loading || !description.trim()}
        >
          {loading ? 'Generating...' : 'Get AI Suggestion'}
        </button>

        {error && <p className="ai-error">{error}</p>}

        {suggestion && (
          <div className="ai-suggestion">
            <div className="ai-suggestion-header">
              <div className="ai-suggestion-title">AI Suggestions</div>
              {suggestion.confidence && (
                <div className="ai-confidence">
                  Confidence: {Math.round(suggestion.confidence * 100)}%
                </div>
              )}
            </div>

            <div className="ai-suggestion-fields">
              {suggestion.title && (
                <div className={`ai-field ${isFieldAccepted('title') ? 'accepted' : ''}`}>
                  <div className="ai-field-header">
                    <span className="ai-field-label">Title</span>
                    <button
                      className="ai-field-apply-btn"
                      onClick={() => handleApplyField('title', suggestion.title)}
                      disabled={isFieldAccepted('title')}
                    >
                      {isFieldAccepted('title') ? '✓ Applied' : 'Apply'}
                    </button>
                  </div>
                  <div className="ai-field-value">{suggestion.title}</div>
                </div>
              )}

              {suggestion.description && (
                <div className={`ai-field ${isFieldAccepted('description') ? 'accepted' : ''}`}>
                  <div className="ai-field-header">
                    <span className="ai-field-label">Description</span>
                    <button
                      className="ai-field-apply-btn"
                      onClick={() => handleApplyField('description', suggestion.description)}
                      disabled={isFieldAccepted('description')}
                    >
                      {isFieldAccepted('description') ? '✓ Applied' : 'Apply'}
                    </button>
                  </div>
                  <div className="ai-field-value">{suggestion.description}</div>
                </div>
              )}

              {suggestion.requestType && (
                <div className={`ai-field ${isFieldAccepted('requestType') ? 'accepted' : ''}`}>
                  <div className="ai-field-header">
                    <span className="ai-field-label">Request Type</span>
                    <button
                      className="ai-field-apply-btn"
                      onClick={() => handleApplyField('requestType', suggestion.requestType)}
                      disabled={isFieldAccepted('requestType')}
                    >
                      {isFieldAccepted('requestType') ? '✓ Applied' : 'Apply'}
                    </button>
                  </div>
                  <div className="ai-field-value">{suggestion.requestType}</div>
                </div>
              )}

              {suggestion.priority && (
                <div className={`ai-field ${isFieldAccepted('priority') ? 'accepted' : ''}`}>
                  <div className="ai-field-header">
                    <span className="ai-field-label">Priority</span>
                    <button
                      className="ai-field-apply-btn"
                      onClick={() => handleApplyField('priority', suggestion.priority)}
                      disabled={isFieldAccepted('priority')}
                    >
                      {isFieldAccepted('priority') ? '✓ Applied' : 'Apply'}
                    </button>
                  </div>
                  <div className="ai-field-value">{suggestion.priority}</div>
                </div>
              )}

              {suggestion.approver && (
                <div className={`ai-field ${isFieldAccepted('approver') ? 'accepted' : ''}`}>
                  <div className="ai-field-header">
                    <span className="ai-field-label">Suggested Approver</span>
                    <button
                      className="ai-field-apply-btn"
                      onClick={() => handleApplyField('approverId', suggestion.approver)}
                      disabled={isFieldAccepted('approver')}
                    >
                      {isFieldAccepted('approver') ? '✓ Applied' : 'Apply'}
                    </button>
                  </div>
                  <div className="ai-field-value">{suggestion.approver}</div>
                </div>
              )}

              {suggestion.extractedDates && suggestion.extractedDates.length > 0 && (
                <div className="ai-field ai-info-field">
                  <span className="ai-field-label">📅 Extracted Dates:</span>
                  <div className="ai-field-value">{suggestion.extractedDates.join(', ')}</div>
                </div>
              )}

              {suggestion.extractedAmount && (
                <div className="ai-field ai-info-field">
                  <span className="ai-field-label">💰 Extracted Amount:</span>
                  <div className="ai-field-value">{suggestion.extractedAmount}</div>
                </div>
              )}
            </div>

            {suggestion.missingInformation && suggestion.missingInformation.length > 0 && (
              <div className="ai-missing-info">
                <div className="ai-missing-title">⚠️ Missing Information</div>
                <ul className="ai-missing-list">
                  {suggestion.missingInformation.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {suggestion.clarifyingQuestions && suggestion.clarifyingQuestions.length > 0 && (
              <div className="ai-questions">
                <div className="ai-questions-title">❓ Clarifying Questions</div>
                <ul className="ai-questions-list">
                  {suggestion.clarifyingQuestions.map((q, idx) => (
                    <li key={idx}>{q}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="ai-actions">
              <button className="ai-apply-all-btn" onClick={handleApplyAll}>
                Apply All Fields
              </button>
              <button
                className="ai-clear-btn"
                onClick={() => { setSuggestion(null); setAcceptedFields({}) }}
              >
                Clear
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
