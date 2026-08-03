import { Link } from 'react-router-dom'
import './ErrorView.css'

export default function UnauthorizedView() {
  return (
    <div className="error-page">
      <div className="error-card">
        <h1>401</h1>
        <h2>未授权</h2>
        <p>您的登录已过期或无效，请重新登录。</p>
        <Link to="/login" className="btn-primary">返回登录</Link>
      </div>
    </div>
  )
}
