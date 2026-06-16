import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Bell, Check, CheckCheck, Info, AlertTriangle, PawPrint, Calendar, ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import api from '../../services/api'
import Header from '../../components/layout/Header'
import Navbar from '../../components/layout/Navbar'
import './NotificationsPage.scss'

const fetchNotifications = () => api.get('/notifications').then(r => r.data.notifications ?? [])

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  const now = new Date()
  const diff = now - date
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 60) return `Il y a ${minutes} min`
  if (hours < 24) return `Il y a ${hours}h`
  if (days === 1) return 'Hier'
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
}

const getNotifIcon = (type) => {
  switch (type) {
    case 'rappel': return <Bell size={18} color="#314FC5" />
    case 'demande_garde': return <Calendar size={18} color="#E97D46" />
    case 'acces_partage': return <PawPrint size={18} color="#2ECC71" />
    case 'invitation': return <Check size={18} color="#8B4513" />
    default: return <Info size={18} color="#A09B95" />
  }
}

const getNotifIconBg = (type) => {
  switch (type) {
    case 'rappel': return '#E8EEF9'
    case 'demande_garde': return '#FFE5D9'
    case 'acces_partage': return '#E8F5EE'
    case 'invitation': return '#F5EDE8'
    default: return '#F0EDEA'
  }
}

export default function NotificationsPage() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: fetchNotifications,
  })

  const { mutate: markAsRead } = useMutation({
    mutationFn: (id) => api.put(`/notifications/read?id=${id}`),
    onSuccess: () => queryClient.invalidateQueries(['notifications'])
  })

  const { mutate: markAllRead } = useMutation({
    mutationFn: async () => {
      const unread = notifications.filter(n => !n.lu)
      await Promise.all(unread.map(n => api.put(`/notifications/read?id=${n.id}`)))
    },
    onSuccess: () => queryClient.invalidateQueries(['notifications'])
  })

  const unread = notifications.filter(n => !n.lu)
  const read = notifications.filter(n => n.lu)

  return (
    <div className="notifs-page">
      <Header notifCount={unread.length} />

      <div className="notifs-page__body">

        {/* Heading */}
        <div className="notifs-page__heading">
          <div className="notifs-page__heading-left">
            <h1 className="notifs-page__title">Notifications</h1>
            {unread.length > 0 && (
              <span className="notifs-page__count">{unread.length}</span>
            )}
          </div>
          {unread.length > 0 && (
            <button
              className="notifs-page__mark-all"
              onClick={() => markAllRead()}
            >
              <CheckCheck size={16} />
              Tout lire
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="notifs-page__loading">
            <div className="dashboard__spinner" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="notifs-page__empty">
            <div className="notifs-page__empty-icon">
              <Bell size={36} color="#314FC5" />
            </div>
            <p className="notifs-page__empty-title">Aucune notification</p>
            <p className="notifs-page__empty-sub">Vous êtes à jour !</p>
          </div>
        ) : (
          <>
            {/* Non lues */}
            {unread.length > 0 && (
              <div className="notifs-page__section">
                <p className="notifs-page__section-label">Nouvelles</p>
                <div className="notifs-page__list">
                  {unread.map(n => (
                    <div
                      key={n.id}
                      className="notif-card notif-card--unread"
                      onClick={() => markAsRead(n.id)}
                    >
                      <div
                        className="notif-card__icon"
                        style={{ background: getNotifIconBg(n.type) }}
                      >
                        {getNotifIcon(n.type)}
                      </div>
                      <div className="notif-card__body">
                        <p className="notif-card__title">{n.titre}</p>
                        {n.corps && (
                          <p className="notif-card__text">{n.corps}</p>
                        )}
                        <p className="notif-card__time">{formatDate(n.created_at)}</p>
                      </div>
                      <div className="notif-card__dot" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Lues */}
            {read.length > 0 && (
              <div className="notifs-page__section">
                <p className="notifs-page__section-label">Précédentes</p>
                <div className="notifs-page__list">
                  {read.map(n => (
                    <div key={n.id} className="notif-card">
                      <div
                        className="notif-card__icon"
                        style={{ background: getNotifIconBg(n.type) }}
                      >
                        {getNotifIcon(n.type)}
                      </div>
                      <div className="notif-card__body">
                        <p className="notif-card__title">{n.titre}</p>
                        {n.corps && (
                          <p className="notif-card__text">{n.corps}</p>
                        )}
                        <p className="notif-card__time">{formatDate(n.created_at)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

        <button className="notifs-page__back" onClick={() => navigate(-1)}>
            <ArrowLeft size={18} />
              Retour
        </button>

      <Navbar />
    </div>
  )
}