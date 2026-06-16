import { useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowLeft,
  Pencil,
  PawPrint,
  Bell,
  FileText,
  CalendarPlus,
  ChevronRight,
  Syringe,
  BookOpen,
  FolderOpen,
  Weight,
  Venus,
  Mars,
  Cake,
  Share2
} from 'lucide-react'
import api from '../../services/api'
import Navbar from '../../components/layout/Navbar'
import './AnimalDetailPage.scss'

const SPECIES_MAP = {
  1: 'Chien', 2: 'Chat', 3: 'Lapin',
  4: 'Oiseau', 5: 'Rongeur', 6: 'Reptile',
  7: 'Poisson', 8: 'Autre',
}

const fetchAnimal = (id) => api.get(`/animal?id=${id}`).then(r => r.data.animal)
const fetchReminders = (id) => api.get(`/reminders?animal_id=${id}`).then(r => r.data.reminders ?? [])
const fetchEvents = (id) => api.get(`/events?animal_id=${id}`).then(r => r.data.events ?? [])
const fetchDocuments = (id) => api.get(`/documents?animal_id=${id}`).then(r => r.data.documents ?? [])

const getAge = (dateNaissance) => {
  if (!dateNaissance) return null
  const diff = Date.now() - new Date(dateNaissance).getTime()
  const years = Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25))
  return years > 0 ? `${years} an${years > 1 ? 's' : ''}` : 'Moins d\'1 an'
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('fr-FR', {
    day: 'numeric', month: 'short', year: 'numeric'
  })
}

export default function AnimalDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { data: animal, isLoading } = useQuery({
    queryKey: ['animal', id],
    queryFn: () => fetchAnimal(id),
  })

  const { data: reminders = [] } = useQuery({
    queryKey: ['reminders', id],
    queryFn: () => fetchReminders(id),
    enabled: !!id,
  })

  const { data: events = [] } = useQuery({
    queryKey: ['events', id],
    queryFn: () => fetchEvents(id),
    enabled: !!id,
  })

  const { data: documents = [] } = useQuery({
    queryKey: ['documents', id],
    queryFn: () => fetchDocuments(id),
    enabled: !!id,
  })

  const pendingReminders = reminders.filter(r => r.statut === 'pending')
  const recentEvents = events.slice(0, 3)
  const recentDocs = documents.slice(0, 2)

  const quickActions = [
    {
      icon: <Syringe size={20} />,
      label: 'Ajouter un soin',
      action: () => navigate(`/events?animal_id=${id}`)
    },
    {
      icon: <Bell size={20} />,
      label: 'Rappel',
      action: () => navigate(`/reminders?animal_id=${id}`)
    },
    {
      icon: <BookOpen size={20} />,
      label: 'Note',
      action: () => navigate(`/events?animal_id=${id}`)
    },
    {
        icon: <Share2 size={20} />,
        label: 'Partager',
        action: () => navigate('/sharing?animal_id=' + id)
    },
  ]

  if (isLoading) {
    return (
      <div className="animal-detail">
        <div className="animal-detail__loading">
          <div className="dashboard__spinner" />
        </div>
        <Navbar />
      </div>
    )
  }

  if (!animal) {
    return (
      <div className="animal-detail">
        <div className="animal-detail__loading">
          <p>Animal introuvable.</p>
        </div>
        <Navbar />
      </div>
    )
  }

  const age = getAge(animal.date_naissance)
  const species = SPECIES_MAP[animal.species_id] ?? 'Animal'

  return (
    <div className="animal-detail">

      {/* ── HERO ── */}
      <div className="animal-detail__hero">
        <div className="animal-detail__hero-actions">
          <button
            className="animal-detail__hero-btn"
            onClick={() => navigate('/animals')}
          >
            <ArrowLeft size={20} />
          </button>
          <button
            className="animal-detail__hero-btn"
            onClick={() => navigate(`/animals/${id}/edit`)}
          >
            <Pencil size={18} />
          </button>
        </div>

        {/* Photo ou placeholder */}
        <div className="animal-detail__hero-img-wrap">
          <div className="animal-detail__hero-placeholder">
            <PawPrint size={48} color="#314FC5" />
          </div>
          <div className="animal-detail__status-badge">
            <span className="animal-detail__status-dot" />
            En pleine forme
          </div>
        </div>
      </div>

      {/* ── CONTENU ── */}
      <div className="animal-detail__content">

        {/* Nom + tags */}
        <div className="animal-detail__identity">
          <h1 className="animal-detail__name">{animal.nom}</h1>
          <div className="animal-detail__tags">
            <span className="animal-detail__tag">
              <PawPrint size={12} /> {species}
            </span>
            {animal.breed_id && (
              <span className="animal-detail__tag">
                {animal.breed_id}
              </span>
            )}
            {age && (
              <span className="animal-detail__tag">
                <Cake size={12} /> {age}
              </span>
            )}
            {animal.sexe && animal.sexe !== 'inconnu' && (
              <span className="animal-detail__tag">
                {animal.sexe === 'male'
                  ? <Mars size={12} />
                  : <Venus size={12} />}
                {animal.sexe === 'male' ? 'Mâle' : 'Femelle'}
              </span>
            )}
            {animal.poids && (
              <span className="animal-detail__tag">
                <Weight size={12} /> {animal.poids} kg
              </span>
            )}
          </div>
        </div>

        {/* Actions rapides */}
        <div className="animal-detail__quick-actions">
          {quickActions.map((a, i) => (
            <button
              key={i}
              className="animal-detail__quick-btn"
              onClick={a.action}
            >
              <div className="animal-detail__quick-icon">{a.icon}</div>
              <span className="animal-detail__quick-label">{a.label}</span>
            </button>
          ))}
        </div>

        {/* À venir — rappels */}
        <div className="animal-detail__section">
          <div className="section-header">
            <span className="section-header__title">
              <Bell size={16} /> À venir
            </span>
            <span
              className="section-header__link"
              onClick={() => navigate(`/reminders?animal_id=${id}`)}
            >
              Tout voir
            </span>
          </div>

          {pendingReminders.length === 0 ? (
            <div className="animal-detail__empty-section">
              <p>Aucun rappel à venir.</p>
              <button
                className="animal-detail__empty-btn"
                onClick={() => navigate(`/reminders?animal_id=${id}`)}
              >
                Ajouter un rappel
              </button>
            </div>
          ) : (
            <div className="animal-detail__list">
              {pendingReminders.slice(0, 2).map(r => (
                <div key={r.id} className="list-item">
                  <div className="list-item__left">
                    <div className="list-item__icon">
                      <Bell size={16} />
                    </div>
                    <div>
                      <p className="list-item__title">{r.titre}</p>
                      <p className="list-item__sub">{formatDate(r.date_rappel)}</p>
                    </div>
                  </div>
                  <ChevronRight size={16} className="list-item__right" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Journal — événements */}
        <div className="animal-detail__section">
          <div className="section-header">
            <span className="section-header__title">
              <BookOpen size={16} /> Journal
            </span>
            <span
              className="section-header__link"
              onClick={() => navigate(`/events?animal_id=${id}`)}
            >
              Tout voir
            </span>
          </div>

          {recentEvents.length === 0 ? (
            <div className="animal-detail__empty-section">
              <p>Aucun événement enregistré.</p>
              <button
                className="animal-detail__empty-btn"
                onClick={() => navigate(`/events?animal_id=${id}`)}
              >
                Ajouter un événement
              </button>
            </div>
          ) : (
            <div className="animal-detail__journal">
              {recentEvents.map(e => (
                <div key={e.id} className="animal-detail__journal-entry">
                  <p className="animal-detail__journal-date">{formatDate(e.date_evenement)}</p>
                  <p className="animal-detail__journal-text">{e.description || e.titre}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Documents récents */}
        <div className="animal-detail__section">
          <div className="section-header">
            <span className="section-header__title">
              <FolderOpen size={16} /> Documents récents
            </span>
            <button
              className="animal-detail__add-doc"
              onClick={() => navigate(`/documents?animal_id=${id}`)}
            >
              <CalendarPlus size={16} />
            </button>
          </div>

          {recentDocs.length === 0 ? (
            <div className="animal-detail__empty-section">
              <p>Aucun document ajouté.</p>
              <button
                className="animal-detail__empty-btn"
                onClick={() => navigate(`/documents?animal_id=${id}`)}
              >
                Ajouter un document
              </button>
            </div>
          ) : (
            <div className="animal-detail__docs">
              {recentDocs.map(d => (
                <div key={d.id} className="animal-detail__doc-card">
                  <div className="animal-detail__doc-icon">
                    <FileText size={18} color="#314FC5" />
                  </div>
                  <div>
                    <p className="animal-detail__doc-name">{d.titre}</p>
                    <p className="animal-detail__doc-type">{d.type}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      <Navbar />
    </div>
  )
}