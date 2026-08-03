import { useState } from 'react'
import './SearchBar.css'

export default function SearchBar({ placeholder = 'Search...', value, onChange, onSearch }) {
  const [inputValue, setInputValue] = useState(value || '')

  const handleChange = (e) => {
    const val = e.target.value
    setInputValue(val)
    if (onChange) onChange(val)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && onSearch) {
      onSearch(inputValue)
    }
  }

  const handleClear = () => {
    setInputValue('')
    if (onChange) onChange('')
    if (onSearch) onSearch('')
  }

  return (
    <div className="search-bar">
      <input
        type="text"
        className="search-input"
        placeholder={placeholder}
        value={inputValue}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
      />
      {inputValue && (
        <button className="search-clear" onClick={handleClear} title="Clear">
          ×
        </button>
      )}
    </div>
  )
}
