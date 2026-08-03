import { Link } from 'react-router-dom'
import './ErrorView.css'

export default function ForbiddenView() {
  return (
    <div className="error-page">
      <div className="error-card">
        <h1>403</h1>
        <h2>禁止访问</h2>
        <p>您没有权限访问此页面。</p>
        <Link to="/" className="btn-primary">返回首页</Link>
      </div>
    </div>
  )
}
