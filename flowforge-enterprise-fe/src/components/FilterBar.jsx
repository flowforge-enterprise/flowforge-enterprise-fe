import './FilterBar.css'

export default function FilterBar({ filters, values, onChange }) {
  return (
    <div className="filter-bar">
      {filters.map((filter) => (
        <div key={filter.name} className="filter-item">
          <label className="filter-label">{filter.label}</label>
          <select
            className="filter-select"
            value={values[filter.name] || ''}
            onChange={(e) => onChange(filter.name, e.target.value)}
          >
            <option value="">All</option>
            {filter.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      ))}
    </div>
  )
}
