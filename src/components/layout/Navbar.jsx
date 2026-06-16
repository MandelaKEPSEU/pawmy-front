import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  Home, PawPrint, Bell, User, Plus, X,
  Syringe, CalendarPlus, BellPlus, Calendar
} from 'lucide-react'
import './Navbar.scss'

const navItems = [
  { icon: <Home size={22} />, label: 'Accueil', path: '/dashboard' },
  { icon: <PawPrint size={22} />, label: 'Animaux', path: '/animals' },
  null,
  { icon: <Bell size={22} />, label: 'Rappels', path: '/reminders' },
  { icon: <User size={22} />, label: 'Profil', path: '/profile' },
]

const quickActions = [
  {
    icon: <PawPrint size={20} />,
    label: 'Ajouter un animal',
    path: '/animals/add',
    bg: '#E8EEF9',
    color: '#314FC5',
  },
  {
    icon: <BellPlus size={20} />,
    label: 'Ajouter un rappel',
    path: '/reminders',
    bg: '#FFE5D9',
    color: '#E97D46',
  },
  {
    icon: <Syringe size={20} />,
    label: 'Ajouter un soin',
    path: '/events',
    bg: '#E8F5EE',
    color: '#1A7A42',
  },
  {
    icon: <Calendar size={20} />,
    label: 'Demande de garde',
    path: '/care',
    bg: '#FFF0E6',
    color: '#C45E1A',
  },
]

export default function Navbar() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleAction = (path) => {
    setMenuOpen(false)
    navigate(path)
  }

  return (
    <>
      {menuOpen && (
        <div className="navbar__overlay" onClick={() => setMenuOpen(false)} />
      )}

      {menuOpen && (
        <div className="navbar__menu">
          <p className="navbar__menu-title">Ajouter</p>
          <div className="navbar__menu-items">
            {quickActions.map((action, i) => (
              <button
                key={i}
                className="navbar__menu-item"
                onClick={() => handleAction(action.path)}
              >
                <div
                  className="navbar__menu-icon"
                  style={{ background: action.bg, color: action.color }}
                >
                  {action.icon}
                </div>
                <span className="navbar__menu-label">{action.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <nav className="navbar">
        {navItems.map((item, i) => {
          if (!item) {
            return (
              <button
                key="fab"
                className={'navbar__fab' + (menuOpen ? ' navbar__fab--open' : '')}
                onClick={() => setMenuOpen(!menuOpen)}
              >
                {menuOpen ? <X size={24} color="#fff" /> : <Plus size={24} color="#fff" />}
              </button>
            )
          }
          const isActive = pathname === item.path
          return (
            <button
              key={item.path}
              className={'navbar__item' + (isActive ? ' navbar__item--active' : '')}
              onClick={() => navigate(item.path)}
            >
              {item.icon}
              <span className="navbar__label">{item.label}</span>
            </button>
          )
        })}
      </nav>
    </>
  )
}