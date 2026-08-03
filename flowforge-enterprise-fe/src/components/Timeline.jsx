import './Timeline.css'

function formatDate(d) {
  return d ? new Date(d).toLocaleString() : '-'
}

export default function Timeline({ events }) {
  if (!events || events.length === 0) {
    return <div className="timeline-empty">No timeline events</div>
  }

  return (
    <div className="timeline">
      {events.map((event, idx) => (
        <div key={event.id || idx} className="timeline-item">
          <div className="timeline-marker"></div>
          <div className="timeline-content">
            <div className="timeline-header">
              <span className="timeline-action">{event.action || event.type}</span>
              <span className="timeline-time">{formatDate(event.timestamp || event.createdAt)}</span>
            </div>
            {event.actor && (
              <div className="timeline-actor">{event.actor}</div>
            )}
            {event.description && (
              <p className="timeline-description">{event.description}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
