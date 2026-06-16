import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  PawPrint,
  Bell,
  CheckSquare,
  AlertTriangle,
  Plus,
  Bell as BellIcon,
  FileText,
  CalendarPlus,
  ChevronRight,
  Syringe,
  Activity
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import Header from '../../components/layout/Header'
import Navbar from '../../components/layout/Navbar'
import './DashboardPage.scss'

// Récupère les animaux
const fetchAnimals = () => api.get('/animals').then(r => r.data.animals ?? [])
const fetchAllReminders = async (animals) => {
    if (!animals || animals.length === 0) return []
    const results = await Promise.all(
      animals.map(a => api.get(`/reminders?animal_id=${a.id}`).then(r => r.data.reminders ?? []))
    )
    return results.flat()
  }
const fetchNotifications = () => api.get('/notifications').then(r => r.data.notifications ?? [])

export default function DashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const { data: animals = [], isLoading: loadingAnimals } = useQuery({
    queryKey: ['animals'],
    queryFn: fetchAnimals,
  })

  const { data: reminders = [] } = useQuery({
    queryKey: ['reminders-all', animals.map(a => a.id)],
    queryFn: () => fetchAllReminders(animals),
    enabled: animals.length > 0,
  })

  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications'],
    queryFn: fetchNotifications,
  })

  const pendingReminders = reminders.filter(r => r.statut === 'pending')
  const unreadNotifs = notifications.filter(n => !n.lu).length
  const alerts = notifications.filter(n => !n.lu && n.type !== 'system')

  const quickActions = [
    { icon: <BellIcon size={20} />, label: 'Ajouter un rappel', path: '/reminders' },
    { icon: <FileText size={20} />, label: 'Ajouter un document', path: '/animals' },
    { icon: <CalendarPlus size={20} />, label: 'Ajouter un événement', path: '/animals' },
    { icon: <Plus size={20} />, label: 'Ajouter un animal', path: '/animals/add' },
  ]

  if (loadingAnimals) {
    return (
      <div className="dashboard">
        <Header notifCount={unreadNotifs} />
        <div className="dashboard__loading">
          <div className="dashboard__spinner" />
        </div>
        <Navbar />
      </div>
    )
  }

  // ── ÉTAT VIDE : aucun animal ──
  if (animals.length === 0) {
    return (
      <div className="dashboard">
        <Header notifCount={unreadNotifs} />
        <div className="dashboard__empty">
          <div className="dashboard__empty-icon">
            <PawPrint size={48} color="#314FC5" />
          </div>
          <h2 className="dashboard__empty-title">Bienvenue sur PawMy !</h2>
          <p className="dashboard__empty-sub">
            Commencez par ajouter votre premier compagnon pour profiter de toutes les fonctionnalités.
          </p>
          <button
            className="btn btn--primary"
            onClick={() => navigate('/animals/add')}
          >
            <Plus size={18} /> Ajouter mon premier animal
          </button>
        </div>
        <Navbar />
      </div>
    )
  }

  // ── DASHBOARD COMPLET ──
  return (
    <div className="dashboard">
      <Header notifCount={unreadNotifs} />

      <div className="dashboard__body">

        {/* Greeting */}
        <div className="dashboard__greeting">
          <h1 className="dashboard__greeting-title">
            Bonjour {user?.prenom}
          </h1>
          <p className="dashboard__greeting-sub">
            Voici ce qui concerne vos animaux aujourd'hui.
          </p>
        </div>

        {/* Stats cards */}
        <div className="dashboard__stats">
          <div className="dashboard__stat-card">
            <span className="dashboard__stat-number">{animals.length}</span>
            <span className="dashboard__stat-label">Animaux</span>
          </div>
          <div className="dashboard__stat-card">
            <span className="dashboard__stat-number">{pendingReminders.length}</span>
            <span className="dashboard__stat-label">Rappels</span>
          </div>
          <div className="dashboard__stat-card">
            <span className="dashboard__stat-number">0</span>
            <span className="dashboard__stat-label">Tâches</span>
          </div>
          <div className={`dashboard__stat-card ${alerts.length > 0 ? 'dashboard__stat-card--alert' : ''}`}>
            <span className="dashboard__stat-number">{alerts.length}</span>
            <span className="dashboard__stat-label">Alertes</span>
          </div>
        </div>

        {/* Actions rapides */}
        <div className="dashboard__section">
          <p className="dashboard__section-title">Actions rapides</p>
          <div className="dashboard__quick-actions">
            {quickActions.map((a, i) => (
              <button
                key={i}
                className="dashboard__quick-action"
                onClick={() => navigate(a.path)}
              >
                <div className="dashboard__quick-icon">{a.icon}</div>
                <span className="dashboard__quick-label">{a.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Vos animaux */}
        <div className="dashboard__section">
          <div className="section-header">
            <span className="section-header__title">
              <PawPrint size={18} /> Vos animaux
            </span>
            <span
              className="section-header__link"
              onClick={() => navigate('/animals')}
            >
              Tout voir
            </span>
          </div>
          <div className="dashboard__animals">
            {animals.slice(0, 3).map((animal) => (
              <div
                key={animal.id}
                className="dashboard__animal-card"
                onClick={() => navigate(`/animals/${animal.id}`)}
              >
                <div className="dashboard__animal-avatar">
                  <PawPrint size={20} color="#314FC5" />
                </div>
                <div className="dashboard__animal-info">
                  <p className="dashboard__animal-name">{animal.nom}</p>
                  <p className="dashboard__animal-breed">
                    {animal.species_id === 1 ? 'Chien' : animal.species_id === 2 ? 'Chat' : 'Animal'}
                  </p>
                </div>
                <ChevronRight size={18} color="#A09B95" />
              </div>
            ))}
          </div>
        </div>

        {/* Rappels à venir */}
        {pendingReminders.length > 0 && (
          <div className="dashboard__section">
            <div className="section-header">
              <span className="section-header__title">
                <Bell size={18} /> Rappels à venir
              </span>
              <span
                className="section-header__link"
                onClick={() => navigate('/reminders')}
              >
                Tout voir
              </span>
            </div>
            <div className="dashboard__reminders">
              {pendingReminders.slice(0, 3).map((r) => (
                <div key={r.id} className="list-item">
                  <div className="list-item__left">
                    <div className="list-item__icon">
                      <Syringe size={16} />
                    </div>
                    <div>
                      <p className="list-item__title">{r.titre}</p>
                      <p className="list-item__sub">{r.date_rappel?.slice(0, 10)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Activités récentes */}
        {notifications.length > 0 && (
          <div className="dashboard__section">
            <p className="dashboard__section-title">Activités récentes</p>
            <div className="dashboard__activities">
              {notifications.slice(0, 3).map((n) => (
                <div key={n.id} className="dashboard__activity">
                  <div className="dashboard__activity-dot" />
                  <div>
                    <p className="dashboard__activity-title">{n.titre}</p>
                    <p className="dashboard__activity-time">{n.created_at?.slice(0, 10)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      <Navbar />
    </div>
  )
}