import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'

export default function Header() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <header className="header">
      <div className="header-content">
        <h1 className="logo">Task Tracker</h1>
        {user && (
          <div className="header-right">
            <span className="user-email">{user.email}</span>
            <button onClick={handleSignOut} className="btn btn-secondary">
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
