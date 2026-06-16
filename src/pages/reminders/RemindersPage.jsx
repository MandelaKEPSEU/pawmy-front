import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Bell, Check, X, ChevronDown, Calendar, RefreshCw } from 'lucide-react'
import api from '../../services/api'
import Header from '../../components/layout/Header'
import Navbar from '../../components/layout/Navbar'
import './RemindersPage.scss'

const SPECIES_MAP = { 1: 'Chien', 2: 'Chat', 3: 'Lapin', 4: 'Oiseau', 5: 'Rongeur', 6: 'Reptile', 7: 'Poisson', 8: 'Autre' }

const TYPE_OPTIONS = [
  { value: 'vaccin', label: 'Vaccin' },
  { value: 'traitement', label: 'Traitement' },
  { value: 'rendez_vous', label: 'Rendez-vous' },
  { value: 'soin', label: 'Soin' },
  { value: 'autre', label: 'Autre' },
]

const RECURRENCE_OPTIONS = [
  { value: 'aucune', label: 'Aucune' },
  { value: 'quotidienne', label: 'Quotidienne' },
  { value: 'mensuelle', label: 'Mensuelle' },
  { value: 'annuelle', label: 'Annuelle' },
]

const fetchAnimals = () => api.get('/animals').then(r => r.data.animals ?? [])
const fetchRemindersByAnimal = (animalId) =>
  api.get(`/reminders?animal_id=${animalId}`).then(r => r.data.reminders ?? [])

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('fr-FR', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}

const getStatusStyle = (statut) => {
  switch (statut) {
    case 'done': return 'reminder-card--done'
    case 'cancelled': return 'reminder-card--cancelled'
    default: return ''
  }
}

const getTypeIcon = (type) => {
  switch (type) {
    case 'vaccin': return '💉'
    case 'traitement': return '💊'
    case 'rendez_vous': return '📅'
    case 'soin': return '🩺'
    default: return '🔔'
  }
}

export default function RemindersPage() {
  const queryClient = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [filterAnimal, setFilterAnimal] = useState('all')
  const [filterStatus, setFilterStatus] = useState('pending')
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    animal_id: '',
    titre: '',
    description: '',
    date_rappel: '',
    type: 'autre',
    recurrence: 'aucune',
  })

  const { data: animals = [] } = useQuery({
    queryKey: ['animals'],
    queryFn: fetchAnimals,
  })

  // Récupère les rappels de tous les animaux
  const remindersQueries = useQuery({
    queryKey: ['all-reminders', animals.map(a => a.id)],
    queryFn: async () => {
      if (animals.length === 0) return []
      const results = await Promise.all(
        animals.map(a => fetchRemindersByAnimal(a.id)
          .then(reminders => reminders.map(r => ({
            ...r,
            animal_nom: a.nom,
            animal_species: SPECIES_MAP[a.species_id] ?? 'Animal'
          })))
        )
      )
      return results.flat()
    },
    enabled: animals.length > 0,
  })

  const allReminders = remindersQueries.data ?? []

  const filtered = allReminders
    .filter(r => filterAnimal === 'all' || r.animal_id === parseInt(filterAnimal))
    .filter(r => filterStatus === 'all' || r.statut === filterStatus)
    .sort((a, b) => new Date(a.date_rappel) - new Date(b.date_rappel))

  const { mutate: createReminder, isLoading: creating } = useMutation({
    mutationFn: (data) => api.post('/reminders', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['all-reminders'])
      setShowForm(false)
      setForm({ animal_id: '', titre: '', description: '', date_rappel: '', type: 'autre', recurrence: 'aucune' })
      setError('')
    },
    onError: (err) => setError(err.response?.data?.message || 'Erreur lors de la création.')
  })

  const { mutate: markDone } = useMutation({
    mutationFn: (id) => api.put(`/reminders?id=${id}`, { statut: 'done' }),
    onSuccess: () => queryClient.invalidateQueries(['all-reminders'])
  })

  const { mutate: deleteReminder } = useMutation({
    mutationFn: (id) => api.delete(`/reminders?id=${id}`),
    onSuccess: () => queryClient.invalidateQueries(['all-reminders'])
  })

  const handleSubmit = () => {
    if (!form.animal_id) { setError('Sélectionnez un animal.'); return }
    if (!form.titre.trim()) { setError('Le titre est requis.'); return }
    if (!form.date_rappel) { setError('La date est requise.'); return }
    setError('')
    createReminder(form)
  }

  return (
    <div className="reminders-page">
      <Header />

      <div className="reminders-page__body">

        {/* Titre */}
        <div className="reminders-page__heading">
          <h1 className="reminders-page__title">Rappels</h1>
          <p className="reminders-page__sub">Gérez les rappels de vos animaux.</p>
        </div>

        {/* Filtres */}
        <div className="reminders-page__filters">
          <div className="reminders-page__filter-group">
            <button
              className={`reminders-page__filter-btn ${filterStatus === 'pending' ? 'reminders-page__filter-btn--active' : ''}`}
              onClick={() => setFilterStatus('pending')}
            >
              À faire
            </button>
            <button
              className={`reminders-page__filter-btn ${filterStatus === 'done' ? 'reminders-page__filter-btn--active' : ''}`}
              onClick={() => setFilterStatus('done')}
            >
              Terminés
            </button>
            <button
              className={`reminders-page__filter-btn ${filterStatus === 'all' ? 'reminders-page__filter-btn--active' : ''}`}
              onClick={() => setFilterStatus('all')}
            >
              Tous
            </button>
          </div>

          {animals.length > 1 && (
            <div className="reminders-page__select-wrap">
              <select
                className="reminders-page__select"
                value={filterAnimal}
                onChange={e => setFilterAnimal(e.target.value)}
              >
                <option value="all">Tous les animaux</option>
                {animals.map(a => (
                  <option key={a.id} value={a.id}>{a.nom}</option>
                ))}
              </select>
              <ChevronDown size={14} className="reminders-page__select-icon" />
            </div>
          )}
        </div>

        {/* Bouton ajouter */}
        <button
          className="reminders-page__add-btn"
          onClick={() => setShowForm(!showForm)}
        >
          <Plus size={18} />
          Ajouter un rappel
        </button>

        {/* Formulaire */}
        {showForm && (
          <div className="reminders-page__form">
            <h2 className="reminders-page__form-title">Nouveau rappel</h2>

            {/* Animal */}
            <div className="field">
              <label className="field__label">Animal concerné</label>
              <div className="reminders-page__select-wrap">
                <select
                  className="reminders-page__select reminders-page__select--full"
                  value={form.animal_id}
                  onChange={e => setForm({ ...form, animal_id: e.target.value })}
                >
                  <option value="">Sélectionner un animal</option>
                  {animals.map(a => (
                    <option key={a.id} value={a.id}>{a.nom}</option>
                  ))}
                </select>
                <ChevronDown size={14} className="reminders-page__select-icon" />
              </div>
            </div>

            {/* Titre */}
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

            {/* Date */}
            <div className="field">
              <label className="field__label">Date et heure</label>
              <div className="field__wrap">
                <Calendar size={16} className="field__icon" />
                <input
                  type="datetime-local"
                  className="field__input field__input--with-icon"
                  value={form.date_rappel}
                  onChange={e => setForm({ ...form, date_rappel: e.target.value })}
                />
              </div>
            </div>

            {/* Type */}
            <div className="field">
              <label className="field__label">Type</label>
              <div className="reminders-page__pills">
                {TYPE_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    className={`reminders-page__pill ${form.type === opt.value ? 'reminders-page__pill--active' : ''}`}
                    onClick={() => setForm({ ...form, type: opt.value })}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Récurrence */}
            <div className="field">
              <label className="field__label">Récurrence</label>
              <div className="reminders-page__pills">
                {RECURRENCE_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    className={`reminders-page__pill ${form.recurrence === opt.value ? 'reminders-page__pill--active' : ''}`}
                    onClick={() => setForm({ ...form, recurrence: opt.value })}
                  >
                    {opt.value === 'aucune' ? <X size={12} /> : <RefreshCw size={12} />}
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Description */}
            <div className="field">
              <label className="field__label">Description <span style={{ color: '#A09B95', fontWeight: 400 }}>(optionnelle)</span></label>
              <textarea
                className="field__textarea"
                placeholder="Détails supplémentaires..."
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                rows={3}
              />
            </div>

            {error && <p className="reminders-page__error">{error}</p>}

            <div className="reminders-page__form-actions">
              <button
                className="btn btn--primary"
                onClick={handleSubmit}
                disabled={creating}
              >
                {creating ? 'Enregistrement...' : 'Créer le rappel'}
              </button>
              <button
                className="btn btn--secondary"
                onClick={() => { setShowForm(false); setError('') }}
              >
                Annuler
              </button>
            </div>
          </div>
        )}

        {/* Liste */}
        {remindersQueries.isLoading ? (
          <div className="reminders-page__loading">
            <div className="dashboard__spinner" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="reminders-page__empty">
            <div className="reminders-page__empty-icon">
              <Bell size={36} color="#314FC5" />
            </div>
            <p className="reminders-page__empty-title">Aucun rappel</p>
            <p className="reminders-page__empty-sub">
              {filterStatus === 'pending'
                ? 'Aucun rappel en attente.'
                : 'Aucun rappel dans cette catégorie.'}
            </p>
          </div>
        ) : (
          <div className="reminders-page__list">
            {filtered.map(r => (
              <div key={r.id} className={`reminder-card ${getStatusStyle(r.statut)}`}>
                <div className="reminder-card__left">
                  <div className="reminder-card__icon">
                    <Bell size={18} color={r.statut === 'done' ? '#2ECC71' : '#314FC5'} />
                  </div>
                  <div className="reminder-card__body">
                    <p className="reminder-card__title">{r.titre}</p>
                    <p className="reminder-card__animal">{r.animal_nom}</p>
                    <p className="reminder-card__date">
                      <Calendar size={11} /> {formatDate(r.date_rappel)}
                    </p>
                    {r.recurrence !== 'aucune' && (
                      <span className="reminder-card__recurrence">
                        <RefreshCw size={10} /> {r.recurrence}
                      </span>
                    )}
                  </div>
                </div>

                {r.statut === 'pending' && (
                  <div className="reminder-card__actions">
                    <button
                      className="reminder-card__action-btn reminder-card__action-btn--done"
                      onClick={() => markDone(r.id)}
                      title="Marquer comme fait"
                    >
                      <Check size={16} />
                    </button>
                    <button
                      className="reminder-card__action-btn reminder-card__action-btn--delete"
                      onClick={() => deleteReminder(r.id)}
                      title="Supprimer"
                    >
                      <X size={16} />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

      </div>

      <Navbar />
    </div>
  )
}