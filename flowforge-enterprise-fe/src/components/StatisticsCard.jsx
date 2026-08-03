import './StatisticsCard.css'

export default function StatisticsCard({ title, value, icon, color = '#1890ff', trend }) {
  return (
    <div className="statistics-card" style={{ '--card-color': color }}>
      <div className="statistics-icon">{icon}</div>
      <div className="statistics-content">
        <div className="statistics-value">{value}</div>
        <div className="statistics-title">{title}</div>
        {trend !== undefined && (
          <div className={`statistics-trend ${trend >= 0 ? 'positive' : 'negative'}`}>
            {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </div>
        )}
      </div>
    </div>
  )
}
