import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Share2, Users, X, Check, ChevronDown } from 'lucide-react'
import api from '../../services/api'
import Header from '../../components/layout/Header'
import Navbar from '../../components/layout/Navbar'
import './SharingPage.scss'

const fetchAnimals = () => api.get('/animals').then(r => r.data.animals ?? [])
const fetchShares = (animalId) => api.get('/access-shares?animal_id=' + animalId).then(r => r.data.shares ?? [])

const PERMISSIONS = [
  { key: 'perm_lecture', label: 'Lecture de la fiche', default: true },
  { key: 'perm_notes', label: 'Ajout de notes', default: false },
  { key: 'perm_documents', label: 'Acces aux documents', default: false },
  { key: 'perm_rappels', label: 'Gestion des rappels', default: false },
  { key: 'perm_modification', label: 'Modification des infos', default: false },
]

export default function SharingPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const preselectedAnimalId = searchParams.get('animal_id')

  const [selectedAnimal, setSelectedAnimal] = useState(preselectedAnimalId ?? '')
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [form, setForm] = useState({
    guest_email: '',
    perm_lecture: 1,
    perm_notes: 0,
    perm_documents: 0,
    perm_rappels: 0,
    perm_modification: 0,
    duree_type: 'permanent',
    date_expiration: '',
  })

  const { data: animals = [] } = useQuery({
    queryKey: ['animals'],
    queryFn: fetchAnimals,
  })

  const { data: shares = [], isLoading } = useQuery({
    queryKey: ['shares', selectedAnimal],
    queryFn: () => fetchShares(selectedAnimal),
    enabled: !!selectedAnimal,
  })

  const { mutate: createShare, isLoading: creating } = useMutation({
    mutationFn: (data) => api.post('/access-shares', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['shares', selectedAnimal])
      setShowForm(false)
      setSuccess('Acces partage avec succes.')
      setError('')
      setForm({
        guest_email: '',
        perm_lecture: 1,
        perm_notes: 0,
        perm_documents: 0,
        perm_rappels: 0,
        perm_modification: 0,
        duree_type: 'permanent',
        date_expiration: '',
      })
      setTimeout(() => setSuccess(''), 3000)
    },
    onError: (err) => setError(err.response?.data?.message || 'Erreur lors du partage.')
  })

  const { mutate: revokeShare } = useMutation({
    mutationFn: (id) => api.put('/access-shares/revoke?id=' + id),
    onSuccess: () => queryClient.invalidateQueries(['shares', selectedAnimal])
  })

  const handleSubmit = () => {
    if (!selectedAnimal) { setError('Selectionnez un animal.'); return }
    if (!form.guest_email.trim()) { setError('Email requis.'); return }
    setError('')
    createShare({ ...form, animal_id: selectedAnimal })
  }

  const togglePerm = (key) => {
    if (key === 'perm_lecture') return
    setForm(prev => ({ ...prev, [key]: prev[key] ? 0 : 1 }))
  }

  const activeShares = shares.filter(s => s.statut === 'actif')

  return (
    <div className="sharing-page">
      <Header />

      <div className="sharing-page__body">

        <div className="sharing-page__heading">
          <div className="sharing-page__heading-top">
            <button className="sharing-page__back" onClick={() => navigate(-1)}>
              <ArrowLeft size={18} />
            </button>
            <div>
              <h1 className="sharing-page__title">Partage d'acces</h1>
              <p className="sharing-page__sub">Partagez les informations de vos animaux.</p>
            </div>
          </div>
        </div>

        {/* Sélecteur animal */}
        {!preselectedAnimalId && (
          <div className="field">
            <label className="field__label">Animal</label>
            <div className="sharing-page__select-wrap">
              <select
                className="sharing-page__select"
                value={selectedAnimal}
                onChange={e => setSelectedAnimal(e.target.value)}
              >
                <option value="">Selectionner un animal</option>
                {animals.map(a => (
                  <option key={a.id} value={a.id}>{a.nom}</option>
                ))}
              </select>
              <ChevronDown size={14} className="sharing-page__select-icon" />
            </div>
          </div>
        )}

        {success && (
          <div className="sharing-page__success">
            <Check size={16} /> {success}
          </div>
        )}

        {/* Bouton ajouter */}
        <button
          className="sharing-page__add-btn"
          onClick={() => setShowForm(!showForm)}
          disabled={!selectedAnimal}
        >
          <Share2 size={18} />
          Partager avec quelqu'un
        </button>

        {/* Formulaire */}
        {showForm && (
          <div className="sharing-page__form">
            <h2 className="sharing-page__form-title">Nouveau partage</h2>

            <div className="field">
              <label className="field__label">Email de la personne</label>
              <input
                type="email"
                className="field__input"
                placeholder="exemple@email.com"
                value={form.guest_email}
                onChange={e => setForm({ ...form, guest_email: e.target.value })}
              />
            </div>

            <div className="field">
              <label className="field__label">Permissions</label>
              <div className="sharing-page__perms">
                {PERMISSIONS.map(p => (
                  <button
                    key={p.key}
                    className={'sharing-page__perm' + (form[p.key] ? ' sharing-page__perm--active' : '') + (p.key === 'perm_lecture' ? ' sharing-page__perm--locked' : '')}
                    onClick={() => togglePerm(p.key)}
                  >
                    <div className="sharing-page__perm-check">
                      {form[p.key] ? <Check size={12} /> : null}
                    </div>
                    <span>{p.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label className="field__label">Duree</label>
              <div className="sharing-page__duree">
                <button
                  className={'sharing-page__duree-btn' + (form.duree_type === 'permanent' ? ' sharing-page__duree-btn--active' : '')}
                  onClick={() => setForm({ ...form, duree_type: 'permanent', date_expiration: '' })}
                >
                  Permanent
                </button>
                <button
                  className={'sharing-page__duree-btn' + (form.duree_type === 'temporaire' ? ' sharing-page__duree-btn--active' : '')}
                  onClick={() => setForm({ ...form, duree_type: 'temporaire' })}
                >
                  Temporaire
                </button>
              </div>
              {form.duree_type === 'temporaire' && (
                <input
                  type="date"
                  className="field__input"
                  style={{ marginTop: 8 }}
                  value={form.date_expiration}
                  onChange={e => setForm({ ...form, date_expiration: e.target.value })}
                />
              )}
            </div>

            {error && <p className="sharing-page__error">{error}</p>}

            <div className="sharing-page__form-actions">
              <button className="btn btn--primary" onClick={handleSubmit} disabled={creating}>
                {creating ? 'Envoi...' : 'Partager'}
              </button>
              <button className="btn btn--secondary" onClick={() => { setShowForm(false); setError('') }}>
                Annuler
              </button>
            </div>
          </div>
        )}

        {/* Liste des accès */}
        {selectedAnimal && (
          <div className="sharing-page__section">
            <p className="sharing-page__section-title">
              <Users size={16} /> Acces actifs ({activeShares.length})
            </p>

            {isLoading ? (
              <div className="sharing-page__loading">
                <div className="dashboard__spinner" />
              </div>
            ) : activeShares.length === 0 ? (
              <div className="sharing-page__empty">
                <p>Aucun acces partage pour le moment.</p>
              </div>
            ) : (
              <div className="sharing-page__list">
                {activeShares.map(share => (
                  <div key={share.id} className="share-card">
                    <div className="share-card__avatar">
                      {share.guest_id?.toString()?.[0]?.toUpperCase() ?? 'U'}
                    </div>
                    <div className="share-card__body">
                    <p className="share-card__name">
                        {share.guest_prenom && share.guest_nom
                        ? share.guest_prenom + ' ' + share.guest_nom
                        : share.guest_email ?? 'Utilisateur #' + share.guest_id}
                    </p>
                      <div className="share-card__perms">
                        {share.perm_lecture ? <span className="share-card__perm">Lecture</span> : null}
                        {share.perm_notes ? <span className="share-card__perm">Notes</span> : null}
                        {share.perm_documents ? <span className="share-card__perm">Documents</span> : null}
                        {share.perm_rappels ? <span className="share-card__perm">Rappels</span> : null}
                        {share.perm_modification ? <span className="share-card__perm">Modification</span> : null}
                      </div>
                      <p className="share-card__duree">
                        {share.duree_type === 'permanent' ? 'Acces permanent' : 'Expire le ' + share.date_expiration}
                      </p>
                    </div>
                    <button
                      className="share-card__revoke"
                      onClick={() => revokeShare(share.id)}
                      title="Revoquer l'acces"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>

      <Navbar />
    </div>
  )
}