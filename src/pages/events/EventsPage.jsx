import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSearchParams, useNavigate } from 'react-router-dom'
import {
  Plus, Calendar, ChevronDown, ArrowLeft,
  Syringe, Stethoscope, Clock, Heart, BookOpen
} from 'lucide-react'
import api from '../../services/api'
import Header from '../../components/layout/Header'
import Navbar from '../../components/layout/Navbar'
import './EventsPage.scss'

const SPECIES_MAP = { 1: 'Chien', 2: 'Chat', 3: 'Lapin', 4: 'Oiseau', 5: 'Rongeur', 6: 'Reptile', 7: 'Poisson', 8: 'Autre' }

const TYPE_OPTIONS = [
  { value: 'vaccin',       label: 'Vaccin',        icon: <Syringe size={14} /> },
  { value: 'traitement',   label: 'Traitement',    icon: <Heart size={14} /> },
  { value: 'rendez_vous',  label: 'Rendez-vous',   icon: <Calendar size={14} /> },
  { value: 'soin',         label: 'Soin',          icon: <Stethoscope size={14} /> },
  { value: 'autre',        label: 'Autre',         icon: <BookOpen size={14} /> },
]

const STATUT_OPTIONS = [
  { value: 'a_venir',  label: 'À venir' },
  { value: 'termine',  label: 'Terminé' },
]

const fetchAnimals  = () => api.get('/animals').then(r => r.data.animals ?? [])
const fetchEvents   = (animalId) => api.get(`/events?animal_id=${animalId}`).then(r => r.data.events ?? [])

const formatDate = (d) => {
  if (!d) return ''
  return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
}

const getTypeInfo = (type) => TYPE_OPTIONS.find(t => t.value === type) ?? TYPE_OPTIONS[4]

const getTypeBg = (type) => {
  switch (type) {
    case 'vaccin':      return '#E8EEF9'
    case 'traitement':  return '#FFE5D9'
    case 'rendez_vous': return '#E8F5EE'
    case 'soin':        return '#FFF0E6'
    default:            return '#F0EDEA'
  }
}

const getTypeColor = (type) => {
  switch (type) {
    case 'vaccin':      return '#314FC5'
    case 'traitement':  return '#E97D46'
    case 'rendez_vous': return '#1A7A42'
    case 'soin':        return '#C45E1A'
    default:            return '#6B6560'
  }
}

export default function EventsPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const preselectedAnimalId = searchParams.get('animal_id')

  const [showForm, setShowForm] = useState(false)
  const [filterAnimal, setFilterAnimal] = useState(preselectedAnimalId ?? 'all')
  const [filterStatut, setFilterStatut] = useState('all')
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    animal_id: preselectedAnimalId ?? '',
    titre: '',
    description: '',
    date_evenement: '',
    type: 'autre',
    statut: 'a_venir',
  })

  const { data: animals = [] } = useQuery({
    queryKey: ['animals'],
    queryFn: fetchAnimals,
  })

  const allEventsQuery = useQuery({
    queryKey: ['all-events', animals.map(a => a.id)],
    queryFn: async () => {
      if (animals.length === 0) return []
      const results = await Promise.all(
        animals.map(a => fetchEvents(a.id).then(events =>
          events.map(e => ({
            ...e,
            animal_nom: a.nom,
            animal_species: SPECIES_MAP[a.species_id] ?? 'Animal'
          }))
        ))
      )
      return results.flat()
    },
    enabled: animals.length > 0,
  })

  const allEvents = allEventsQuery.data ?? []

  const filtered = allEvents
    .filter(e => filterAnimal === 'all' || e.animal_id === parseInt(filterAnimal))
    .filter(e => filterStatut === 'all' || e.statut === filterStatut)
    .sort((a, b) => new Date(b.date_evenement) - new Date(a.date_evenement))

  const { mutate: createEvent, isLoading: creating } = useMutation({
    mutationFn: (data) => api.post('/events', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['all-events'])
      setShowForm(false)
      setForm({ animal_id: preselectedAnimalId ?? '', titre: '', description: '', date_evenement: '', type: 'autre', statut: 'a_venir' })
      setError('')
    },
    onError: (err) => setError(err.response?.data?.message || 'Erreur lors de la création.')
  })

  const { mutate: deleteEvent } = useMutation({
    mutationFn: (id) => api.delete(`/events?id=${id}`),
    onSuccess: () => queryClient.invalidateQueries(['all-events'])
  })

  const { mutate: markDone } = useMutation({
    mutationFn: (id) => api.put(`/events?id=${id}`, { statut: 'termine' }),
    onSuccess: () => queryClient.invalidateQueries(['all-events'])
  })

  const handleSubmit = () => {
    if (!form.animal_id) { setError('Sélectionnez un animal.'); return }
    if (!form.titre.trim()) { setError('Le titre est requis.'); return }
    if (!form.date_evenement) { setError('La date est requise.'); return }
    setError('')
    createEvent(form)
  }

  return (
    <div className="events-page">
      <Header />

      <div className="events-page__body">

        {/* Heading */}
        <div className="events-page__heading">
          <div className="events-page__heading-top">
            {preselectedAnimalId && (
              <button className="events-page__back" onClick={() => navigate(-1)}>
                <ArrowLeft size={18} />
              </button>
            )}
            <div>
              <h1 className="events-page__title">Journal de suivi</h1>
              <p className="events-page__sub">Historique des événements de vos animaux.</p>
            </div>
          </div>
        </div>

        {/* Filtres */}
        <div className="events-page__filters">
          <div className="events-page__filter-group">
            {['all', 'a_venir', 'termine'].map(s => (
              <button
                key={s}
                className={`events-page__filter-btn ${filterStatut === s ? 'events-page__filter-btn--active' : ''}`}
                onClick={() => setFilterStatut(s)}
              >
                {s === 'all' ? 'Tous' : s === 'a_venir' ? 'À venir' : 'Terminés'}
              </button>
            ))}
          </div>

          {animals.length > 1 && (
            <div className="events-page__select-wrap">
              <select
                className="events-page__select"
                value={filterAnimal}
                onChange={e => setFilterAnimal(e.target.value)}
              >
                <option value="all">Tous les animaux</option>
                {animals.map(a => (
                  <option key={a.id} value={a.id}>{a.nom}</option>
                ))}
              </select>
              <ChevronDown size={14} className="events-page__select-icon" />
            </div>
          )}
        </div>

        {/* Bouton ajouter */}
        <button
          className="events-page__add-btn"
          onClick={() => setShowForm(!showForm)}
        >
          <Plus size={18} />
          Ajouter un événement
        </button>

        {/* Formulaire */}
        {showForm && (
          <div className="events-page__form">
            <h2 className="events-page__form-title">Nouvel événement</h2>

            <div className="field">
              <label className="field__label">Animal concerné</label>
              <div className="events-page__select-wrap">
                <select
                  className="events-page__select events-page__select--full"
                  value={form.animal_id}
                  onChange={e => setForm({ ...form, animal_id: e.target.value })}
                >
                  <option value="">Sélectionner un animal</option>
                  {animals.map(a => (
                    <option key={a.id} value={a.id}>{a.nom}</option>
                  ))}
                </select>
                <ChevronDown size={14} className="events-page__select-icon" />
              </div>
            </div>

            <div className="field">
              <label className="field__label">Titre</label>
              <input
                type="text"
                className="field__input"
                placeholder="Ex : Vaccin annuel"
                value={form.titre}
                onChange={e => setForm({ ...form, titre: e.target.value })}
              />
            </div>

            <div className="field">
              <label className="field__label">Date</label>
              <div className="field__wrap">
                <Calendar size={16} className="field__icon" />
                <input
                  type="date"
                  className="field__input field__input--with-icon"
                  value={form.date_evenement}
                  onChange={e => setForm({ ...form, date_evenement: e.target.value })}
                />
              </div>
            </div>

            <div className="field">
              <label className="field__label">Type</label>
              <div className="events-page__pills">
                {TYPE_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    className={`events-page__pill ${form.type === opt.value ? 'events-page__pill--active' : ''}`}
                    onClick={() => setForm({ ...form, type: opt.value })}
                  >
                    {opt.icon} {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label className="field__label">Statut</label>
              <div className="events-page__pills">
                {STATUT_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    className={`events-page__pill ${form.statut === opt.value ? 'events-page__pill--active' : ''}`}
                    onClick={() => setForm({ ...form, statut: opt.value })}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label className="field__label">
                Description <span style={{ color: '#A09B95', fontWeight: 400 }}>(optionnelle)</span>
              </label>
              <textarea
                className="field__textarea"
                placeholder="Détails supplémentaires..."
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                rows={3}
              />
            </div>

            {error && <p className="events-page__error">{error}</p>}

            <div className="events-page__form-actions">
              <button className="btn btn--primary" onClick={handleSubmit} disabled={creating}>
                {creating ? 'Enregistrement...' : 'Créer l\'événement'}
              </button>
              <button className="btn btn--secondary" onClick={() => { setShowForm(false); setError('') }}>
                Annuler
              </button>
            </div>
          </div>
        )}

        {/* Liste */}
        {allEventsQuery.isLoading ? (
          <div className="events-page__loading">
            <div className="dashboard__spinner" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="events-page__empty">
            <div className="events-page__empty-icon">
              <BookOpen size={36} color="#314FC5" />
            </div>
            <p className="events-page__empty-title">Aucun événement</p>
            <p className="events-page__empty-sub">Commencez à enregistrer le suivi de vos animaux.</p>
          </div>
        ) : (
          <div className="events-page__list">
            {filtered.map(e => {
              const typeInfo = getTypeInfo(e.type)
              return (
                <div key={e.id} className={`event-card ${e.statut === 'termine' ? 'event-card--done' : ''}`}>
                  <div
                    className="event-card__icon"
                    style={{ background: getTypeBg(e.type), color: getTypeColor(e.type) }}
                  >
                    {typeInfo.icon}
                  </div>
                  <div className="event-card__body">
                    <div className="event-card__top">
                      <p className="event-card__title">{e.titre}</p>
                      {e.statut === 'termine' && (
                        <span className="event-card__done-badge">Terminé</span>
                      )}
                    </div>
                    <p className="event-card__animal">{e.animal_nom}</p>
                    <p className="event-card__date">
                      <Clock size={11} /> {formatDate(e.date_evenement)}
                    </p>
                    {e.description && (
                      <p className="event-card__desc">{e.description}</p>
                    )}
                    <span
                      className="event-card__type-badge"
                      style={{ background: getTypeBg(e.type), color: getTypeColor(e.type) }}
                    >
                      {typeInfo.label}
                    </span>
                  </div>
                  <div className="event-card__actions">
                    {e.statut === 'a_venir' && (
                      <button
                        className="event-card__action-btn event-card__action-btn--done"
                        onClick={() => markDone(e.id)}
                        title="Marquer terminé"
                      >
                        <Clock size={14} />
                      </button>
                    )}
                    <button
                      className="event-card__action-btn event-card__action-btn--delete"
                      onClick={() => deleteEvent(e.id)}
                      title="Supprimer"
                    >
                      ×
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

      </div>

      <Navbar />
    </div>
  )
}