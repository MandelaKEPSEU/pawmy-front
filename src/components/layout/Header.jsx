import { useNavigate } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import './Header.scss'
import logo from '../../assets/images/logo-text.png'

export default function Header({ notifCount = 0 }) {
  const navigate = useNavigate()
  const { user } = useAuth()

  const initials = user
    ? `${user.prenom?.[0] ?? ''}${user.nom?.[0] ?? ''}`.toUpperCase()
    : '?'

  return (
    <header className="app-header">

      <button className="app-header__avatar" onClick={() => navigate('/profile')}>
        <span>{initials}</span>
      </button>

      <img src={logo} alt="PawMy" className="app-header__logo" />

     
      <button className="app-header__notif" onClick={() => navigate('/notifications')}>
        <Bell size={22} />
        {notifCount > 0 && (
          <span className="app-header__badge">{notifCount > 9 ? '9+' : notifCount}</span>
        )}
      </button>
    </header>
  )
}