import { useNavigate } from 'react-router-dom'
import { User, Mail, Phone, LogOut, ChevronRight, Shield, Bell, PawPrint, Calendar, Star } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import Header from '../../components/layout/Header'
import Navbar from '../../components/layout/Navbar'
import './ProfilePage.scss'

export default function ProfilePage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/', { replace: true })
  }

  const initials = user
    ? `${user.prenom?.[0] ?? ''}${user.nom?.[0] ?? ''}`.toUpperCase()
    : '?'

  const menuItems = [
    {
      icon: <PawPrint size={18} />,
      label: 'Mes animaux',
      action: () => navigate('/animals'),
    },
    {
      icon: <Bell size={18} />,
      label: 'Mes rappels',
      action: () => navigate('/reminders'),
    },
    {
      icon: <Shield size={18} />,
      label: 'Sécurité du compte',
      action: () => {},
    },
    {
        icon: <Calendar size={18} />,
        label: 'Demandes de garde',
        action: () => navigate('/care'),
    },
    {
        icon: <Star size={18} />,
        label: 'Mon profil Pet Sitter',
        action: () => navigate('/petsitter'),
    },
  ]

  return (
    <div className="profile">
      <Header />

      <div className="profile__body">

        {/* Carte utilisateur */}
        <div className="profile__card">
          <div className="profile__avatar">
            <span>{initials}</span>
          </div>
          <div className="profile__user-info">
            <p className="profile__name">{user?.prenom} {user?.nom}</p>
            <p className="profile__email">{user?.email}</p>
          </div>
        </div>

        {/* Infos */}
        <div className="profile__section">
          <p className="profile__section-title">Informations</p>
          <div className="profile__menu">
            <div className="profile__menu-item">
              <div className="profile__menu-icon">
                <User size={18} />
              </div>
              <div className="profile__menu-text">
                <p className="profile__menu-label">Nom complet</p>
                <p className="profile__menu-value">{user?.prenom} {user?.nom}</p>
              </div>
            </div>
            <div className="profile__menu-item">
              <div className="profile__menu-icon">
                <Mail size={18} />
              </div>
              <div className="profile__menu-text">
                <p className="profile__menu-label">Email</p>
                <p className="profile__menu-value">{user?.email}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="profile__section">
          <p className="profile__section-title">Navigation</p>
          <div className="profile__menu">
            {menuItems.map((item, i) => (
              <button key={i} className="profile__menu-item profile__menu-item--btn" onClick={item.action}>
                <div className="profile__menu-icon">{item.icon}</div>
                <div className="profile__menu-text">
                  <p className="profile__menu-label">{item.label}</p>
                </div>
                <ChevronRight size={16} color="#A09B95" />
              </button>
            ))}
          </div>
        </div>

        {/* Déconnexion */}
        <button className="profile__logout" onClick={handleLogout}>
          <LogOut size={18} />
          Se déconnecter
        </button>

      </div>

      <Navbar />
    </div>
  )
}