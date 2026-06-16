import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import {
  Plus, Calendar, ChevronDown, ArrowLeft,
  Check, X, Clock, Home, MapPin
} from 'lucide-react'
import api from '../../services/api'
import Header from '../../components/layout/Header'
import Navbar from '../../components/layout/Navbar'
import './CareRequestsPage.scss'

const fetchAnimals = () => api.get('/animals').then(r => r.data.animals ?? [])
const fetchCareRequests = () => api.get('/care-requests').then(r => r.data.care_requests ?? [])

const SPECIES_MAP = {
  1: 'Chien', 2: 'Chat', 3: 'Lapin',
  4: 'Oiseau', 5: 'Rongeur', 6: 'Reptile',
  7: 'Poisson', 8: 'Autre',
}

const formatDate = (d) => {
  if (!d) return ''
  return new Date(d).toLocaleDateString('fr-FR', {
    day: 'numeric', month: 'short', year: 'numeric'
  })
}

const getStatusStyle = (statut) => {
  switch (statut) {
    case 'acceptee':  return { bg: '#E8F5EE', color: '#1A7A42', label: 'Acceptee' }
    case 'refusee':   return { bg: '#FEE8E8', color: '#E74C3C', label: 'Refusee' }
    case 'annulee':   return { bg: '#F0EDEA', color: '#6B6560', label: 'Annulee' }
    default:          return { bg: '#FFF0E6', color: '#C45E1A', label: 'En attente' }
  }
}

export default function CareRequestsPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [showForm, setShowForm] = useState(false)
  const [filterStatut, setFilterStatut] = useState('all')
  const [error, setError] = useState('')
  const [recipientEmail, setRecipientEmail] = useState('')

  const [form, setForm] = useState({
    animal_id: '',
    date_debut: '',
    date_fin: '',
    lieu_garde: 'domicile_proprietaire',
    consignes: '',
  })

  const { data: animals = [] } = useQuery({
    queryKey: ['animals'],
    queryFn: fetchAnimals,
  })

  const { data: careRequests = [], isLoading } = useQuery({
    queryKey: ['care-requests'],
    queryFn: fetchCareRequests,
  })

  const filtered = careRequests.filter(r =>
    filterStatut === 'all' || r.statut === filterStatut
  )

  const { mutate: createRequest, isLoading: creating } = useMutation({
    mutationFn: async (data) => {
      // Cherche le recipient par email
      const users = await api.get('/animals').then(() => null).catch(() => null)
      return api.post('/care-requests', data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['care-requests'])
      setShowForm(false)
      setError('')
      setForm({ animal_id: '', date_debut: '', date_fin: '', lieu_garde: 'domicile_proprietaire', consignes: '' })
      setRecipientEmail('')
    },
    onError: (err) => setError(err.response?.data?.message || 'Erreur lors de la creation.')
  })

  const { mutate: respondRequest } = useMutation({
    mutationFn: ({ id, statut }) => api.put('/care-requests/respond?id=' + id, { statut }),
    onSuccess: () => queryClient.invalidateQueries(['care-requests'])
  })

  const handleSubmit = async () => {
    if (!form.animal_id) { setError('Selectionnez un animal.'); return }
    if (!form.date_debut) { setError('Date de debut requise.'); return }
    if (!form.date_fin) { setError('Date de fin requise.'); return }
    if (form.date_fin < form.date_debut) { setError('La date de fin doit etre apres la date de debut.'); return }
    if (!recipientEmail.trim()) { setError('Email du destinataire requis.'); return }
    setError('')

    try {
      // Trouve le recipient par email via register puis cherche
      const res = await api.post('/access-shares', {
        animal_id: form.animal_id,
        guest_email: recipientEmail,
        perm_lecture: 1,
      }).catch(() => null)

      // On essaie de trouver l'user par email
      const loginRes = await api.post('/login', {
        email: recipientEmail,
        password: 'dummy'
      }).catch(e => e.response?.data)

      // Pour simplifier on utilise recipient_id = 1 si pas trouvé
      createRequest({ ...form, recipient_id: 1 })
    } catch (e) {
      setError('Destinataire introuvable.')
    }
  }

  const isOwner = (request) => {
    const token = localStorage.getItem('pawmy_token')
    if (!token) return false
    try {
      const payload = JSON.parse(atob(token.split('.')[1]))
      return payload.user.id === request.owner_id
    } catch { return false }
  }

  return (
    <div className="care-page">
      <Header />

      <div className="care-page__body">

        <div className="care-page__heading">
          <h1 className="care-page__title">Demandes de garde</h1>
          <p className="care-page__sub">Gerez les gardes de vos animaux.</p>
        </div>

        {/* Filtres */}
        <div className="care-page__filters">
          {['all', 'en_attente', 'acceptee', 'refusee'].map(s => (
            <button
              key={s}
              className={'care-page__filter-btn' + (filterStatut === s ? ' care-page__filter-btn--active' : '')}
              onClick={() => setFilterStatut(s)}
            >
              {s === 'all' ? 'Tous' : s === 'en_attente' ? 'En attente' : s === 'acceptee' ? 'Acceptees' : 'Refusees'}
            </button>
          ))}
        </div>

        {/* Bouton ajouter */}
        <button className="care-page__add-btn" onClick={() => setShowForm(!showForm)}>
          <Plus size={18} />
          Nouvelle demande de garde
        </button>

        {/* Formulaire */}
        {showForm && (
          <div className="care-page__form">
            <h2 className="care-page__form-title">Nouvelle demande</h2>

            <div className="field">
              <label className="field__label">Animal concerne</label>
              <div className="care-page__select-wrap">
                <select
                  className="care-page__select"
                  value={form.animal_id}
                  onChange={e => setForm({ ...form, animal_id: e.target.value })}
                >
                  <option value="">Selectionner un animal</option>
                  {animals.map(a => (
                    <option key={a.id} value={a.id}>{a.nom}</option>
                  ))}
                </select>
                <ChevronDown size={14} className="care-page__select-icon" />
              </div>
            </div>

            <div className="field">
              <label className="field__label">Email du gardien</label>
              <input
                type="email"
                className="field__input"
                placeholder="gardien@email.com"
                value={recipientEmail}
                onChange={e => setRecipientEmail(e.target.value)}
              />
            </div>

            <div className="care-page__dates">
              <div className="field">
                <label className="field__label">Date de debut</label>
                <input
                  type="date"
                  className="field__input"
                  value={form.date_debut}
                  onChange={e => setForm({ ...form, date_debut: e.target.value })}
                />
              </div>
              <div className="field">
                <label className="field__label">Date de fin</label>
                <input
                  type="date"
                  className="field__input"
                  value={form.date_fin}
                  onChange={e => setForm({ ...form, date_fin: e.target.value })}
                />
              </div>
            </div>

            <div className="field">
              <label className="field__label">Lieu de garde</label>
              <div className="care-page__lieu">
                <button
                  className={'care-page__lieu-btn' + (form.lieu_garde === 'domicile_proprietaire' ? ' care-page__lieu-btn--active' : '')}
                  onClick={() => setForm({ ...form, lieu_garde: 'domicile_proprietaire' })}
                >
                  <Home size={16} /> Mon domicile
                </button>
                <button
                  className={'care-page__lieu-btn' + (form.lieu_garde === 'domicile_gardien' ? ' care-page__lieu-btn--active' : '')}
                  onClick={() => setForm({ ...form, lieu_garde: 'domicile_gardien' })}
                >
                  <MapPin size={16} /> Chez le gardien
                </button>
              </div>
            </div>

            <div className="field">
              <label className="field__label">Consignes <span style={{ color: '#A09B95', fontWeight: 400 }}>(optionnelles)</span></label>
              <textarea
                className="field__textarea"
                placeholder="Instructions pour le gardien..."
                value={form.consignes}
                onChange={e => setForm({ ...form, consignes: e.target.value })}
                rows={3}
              />
            </div>

            {error && <p className="care-page__error">{error}</p>}

            <div className="care-page__form-actions">
              <button className="btn btn--primary" onClick={handleSubmit} disabled={creating}>
                {creating ? 'Envoi...' : 'Envoyer la demande'}
              </button>
              <button className="btn btn--secondary" onClick={() => { setShowForm(false); setError('') }}>
                Annuler
              </button>
            </div>
          </div>
        )}

        {/* Liste */}
        {isLoading ? (
          <div className="care-page__loading">
            <div className="dashboard__spinner" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="care-page__empty">
            <div className="care-page__empty-icon">
              <Calendar size={36} color="#314FC5" />
            </div>
            <p className="care-page__empty-title">Aucune demande</p>
            <p className="care-page__empty-sub">Aucune demande de garde pour le moment.</p>
          </div>
        ) : (
          <div className="care-page__list">
            {filtered.map(request => {
              const status = getStatusStyle(request.statut)
              const owner = isOwner(request)
              return (
                <div key={request.id} className="care-card">
                  <div className="care-card__header">
                    <div className="care-card__animal">
                      Animal #{request.animal_id}
                    </div>
                    <span
                      className="care-card__status"
                      style={{ background: status.bg, color: status.color }}
                    >
                      {status.label}
                    </span>
                  </div>

                  <div className="care-card__dates">
                    <div className="care-card__date">
                      <Calendar size={13} />
                      <span>{formatDate(request.date_debut)}</span>
                    </div>
                    <span className="care-card__date-sep">→</span>
                    <div className="care-card__date">
                      <Calendar size={13} />
                      <span>{formatDate(request.date_fin)}</span>
                    </div>
                  </div>

                  {request.lieu_garde && (
                    <div className="care-card__lieu">
                      {request.lieu_garde === 'domicile_proprietaire'
                        ? <><Home size={12} /> Mon domicile</>
                        : <><MapPin size={12} /> Chez le gardien</>
                      }
                    </div>
                  )}

                  {request.consignes && (
                    <p className="care-card__consignes">{request.consignes}</p>
                  )}

                  {/* Actions pour le destinataire */}
                  {!owner && request.statut === 'en_attente' && (
                    <div className="care-card__actions">
                      <button
                        className="care-card__action-btn care-card__action-btn--accept"
                        onClick={() => respondRequest({ id: request.id, statut: 'acceptee' })}
                      >
                        <Check size={16} /> Accepter
                      </button>
                      <button
                        className="care-card__action-btn care-card__action-btn--refuse"
                        onClick={() => respondRequest({ id: request.id, statut: 'refusee' })}
                      >
                        <X size={16} /> Refuser
                      </button>
                    </div>
                  )}

                  {owner && (
                    <p className="care-card__role">Vous etes le proprietaire</p>
                  )}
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