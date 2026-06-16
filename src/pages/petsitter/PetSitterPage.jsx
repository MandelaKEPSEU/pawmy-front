import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Star, MapPin, Clock,
  PawPrint, Home, Navigation, Eye
} from 'lucide-react'
import api from '../../services/api'
import Header from '../../components/layout/Header'
import Navbar from '../../components/layout/Navbar'
import './PetSitterPage.scss'

const fetchProfile = () => api.get('/pet-sitter-profile').then(r => r.data.profile)

const SERVICES = [
  { key: 'service_home_boarding', label: 'Hebergement', icon: <Home size={18} /> },
  { key: 'service_promenade', label: 'Promenade', icon: <Navigation size={18} /> },
  { key: 'service_visite', label: 'Visite a domicile', icon: <Eye size={18} /> },
]

const SPECIES = [
  'Chien', 'Chat', 'Lapin', 'Oiseau', 'Rongeur', 'Reptile', 'Autre'
]

export default function PetSitterPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [editing, setEditing] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const { data: profile, isLoading } = useQuery({
    queryKey: ['pet-sitter-profile'],
    queryFn: fetchProfile,
  })

  const [form, setForm] = useState({
    description: profile?.description ?? '',
    experience: profile?.experience ?? '',
    service_home_boarding: profile?.service_home_boarding ?? 0,
    service_promenade: profile?.service_promenade ?? 0,
    service_visite: profile?.service_visite ?? 0,
    disponibilites: profile?.disponibilites ?? '',
    zone_geographique: profile?.zone_geographique ?? '',
    animaux_acceptes: profile?.animaux_acceptes ?? '',
  })

  const { mutate: saveProfile, isLoading: saving } = useMutation({
    mutationFn: (data) => api.post('/pet-sitter-profile', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['pet-sitter-profile'])
      setEditing(false)
      setSuccess('Profil mis a jour avec succes.')
      setError('')
      setTimeout(() => setSuccess(''), 3000)
    },
    onError: (err) => setError(err.response?.data?.message || 'Erreur lors de la sauvegarde.')
  })

  const toggleService = (key) => {
    setForm(prev => ({ ...prev, [key]: prev[key] ? 0 : 1 }))
  }

  const handleSave = () => {
    if (!form.description.trim()) { setError('La description est requise.'); return }
    if (!form.zone_geographique.trim()) { setError('La zone geographique est requise.'); return }
    setError('')
    saveProfile(form)
  }

  if (isLoading) {
    return (
      <div className="petsitter-page">
        <Header />
        <div className="petsitter-page__loading">
          <div className="dashboard__spinner" />
        </div>
        <Navbar />
      </div>
    )
  }

  return (
    <div className="petsitter-page">
      <Header />

      <div className="petsitter-page__body">

        <div className="petsitter-page__heading">
          <div className="petsitter-page__heading-top">
            <button className="petsitter-page__back" onClick={() => navigate(-1)}>
              <ArrowLeft size={18} />
            </button>
            <div>
              <h1 className="petsitter-page__title">Profil Pet Sitter</h1>
              <p className="petsitter-page__sub">Proposez vos services de garde.</p>
            </div>
          </div>
        </div>

        {success && (
          <div className="petsitter-page__success">{success}</div>
        )}

        {/* Pas de profil encore */}
        {!profile && !editing && (
          <div className="petsitter-page__empty">
            <div className="petsitter-page__empty-icon">
              <PawPrint size={40} color="#314FC5" />
            </div>
            <p className="petsitter-page__empty-title">Devenez Pet Sitter</p>
            <p className="petsitter-page__empty-sub">
              Creez votre profil pour proposer vos services de garde d'animaux a la communaute PawMy.
            </p>
            <button
              className="btn btn--primary"
              onClick={() => {
                setEditing(true)
                setForm({
                  description: '', experience: '',
                  service_home_boarding: 0, service_promenade: 0, service_visite: 0,
                  disponibilites: '', zone_geographique: '', animaux_acceptes: '',
                })
              }}
            >
              Creer mon profil pet sitter
            </button>
          </div>
        )}

        {/* Profil existant */}
        {profile && !editing && (
          <div className="petsitter-page__profile">

            <div className="petsitter-card">
              <div className="petsitter-card__header">
                <div className="petsitter-card__status">
                  <span className={'petsitter-card__badge petsitter-card__badge--' + profile.validation_status}>
                    {profile.validation_status === 'approved' ? 'Approuve'
                      : profile.validation_status === 'rejected' ? 'Refuse'
                      : 'En attente de validation'}
                  </span>
                </div>
                <button
                  className="petsitter-card__edit"
                  onClick={() => {
                    setEditing(true)
                    setForm({
                      description: profile.description ?? '',
                      experience: profile.experience ?? '',
                      service_home_boarding: profile.service_home_boarding ?? 0,
                      service_promenade: profile.service_promenade ?? 0,
                      service_visite: profile.service_visite ?? 0,
                      disponibilites: profile.disponibilites ?? '',
                      zone_geographique: profile.zone_geographique ?? '',
                      animaux_acceptes: profile.animaux_acceptes ?? '',
                    })
                  }}
                >
                  Modifier
                </button>
              </div>

              {profile.description && (
                <div className="petsitter-card__section">
                  <p className="petsitter-card__label">Description</p>
                  <p className="petsitter-card__text">{profile.description}</p>
                </div>
              )}

              {profile.experience && (
                <div className="petsitter-card__section">
                  <p className="petsitter-card__label">Experience</p>
                  <p className="petsitter-card__text">{profile.experience}</p>
                </div>
              )}

              <div className="petsitter-card__section">
                <p className="petsitter-card__label">Services proposes</p>
                <div className="petsitter-card__services">
                  {SERVICES.map(s => (
                    <div
                      key={s.key}
                      className={'petsitter-card__service' + (profile[s.key] ? ' petsitter-card__service--active' : '')}
                    >
                      {s.icon} {s.label}
                    </div>
                  ))}
                </div>
              </div>

              {profile.zone_geographique && (
                <div className="petsitter-card__section">
                  <p className="petsitter-card__label">
                    <MapPin size={13} /> Zone geographique
                  </p>
                  <p className="petsitter-card__text">{profile.zone_geographique}</p>
                </div>
              )}

              {profile.disponibilites && (
                <div className="petsitter-card__section">
                  <p className="petsitter-card__label">
                    <Clock size={13} /> Disponibilites
                  </p>
                  <p className="petsitter-card__text">{profile.disponibilites}</p>
                </div>
              )}

              {profile.animaux_acceptes && (
                <div className="petsitter-card__section">
                  <p className="petsitter-card__label">
                    <PawPrint size={13} /> Animaux acceptes
                  </p>
                  <p className="petsitter-card__text">{profile.animaux_acceptes}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Formulaire */}
        {editing && (
          <div className="petsitter-page__form">
            <h2 className="petsitter-page__form-title">
              {profile ? 'Modifier mon profil' : 'Creer mon profil'}
            </h2>

            <div className="field">
              <label className="field__label">Description</label>
              <textarea
                className="field__textarea"
                placeholder="Parlez de vous, de votre experience avec les animaux..."
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                rows={4}
              />
            </div>

            <div className="field">
              <label className="field__label">
                Experience <span style={{ color: '#A09B95', fontWeight: 400 }}>(optionnelle)</span>
              </label>
              <textarea
                className="field__textarea"
                placeholder="Decrivez votre experience avec les animaux..."
                value={form.experience}
                onChange={e => setForm({ ...form, experience: e.target.value })}
                rows={3}
              />
            </div>

            <div className="field">
              <label className="field__label">Services proposes</label>
              <div className="petsitter-page__services">
                {SERVICES.map(s => (
                  <button
                    key={s.key}
                    className={'petsitter-page__service' + (form[s.key] ? ' petsitter-page__service--active' : '')}
                    onClick={() => toggleService(s.key)}
                  >
                    {s.icon} {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label className="field__label">Zone geographique</label>
              <input
                type="text"
                className="field__input"
                placeholder="Ex : Paris 11e, Boulogne-Billancourt..."
                value={form.zone_geographique}
                onChange={e => setForm({ ...form, zone_geographique: e.target.value })}
              />
            </div>

            <div className="field">
              <label className="field__label">
                Disponibilites <span style={{ color: '#A09B95', fontWeight: 400 }}>(optionnelles)</span>
              </label>
              <input
                type="text"
                className="field__input"
                placeholder="Ex : Week-ends, vacances scolaires..."
                value={form.disponibilites}
                onChange={e => setForm({ ...form, disponibilites: e.target.value })}
              />
            </div>

            <div className="field">
              <label className="field__label">
                Animaux acceptes <span style={{ color: '#A09B95', fontWeight: 400 }}>(optionnels)</span>
              </label>
              <input
                type="text"
                className="field__input"
                placeholder="Ex : Chiens, Chats, Lapins..."
                value={form.animaux_acceptes}
                onChange={e => setForm({ ...form, animaux_acceptes: e.target.value })}
              />
            </div>

            {error && <p className="petsitter-page__error">{error}</p>}

            <div className="petsitter-page__form-actions">
              <button className="btn btn--primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Sauvegarde...' : 'Sauvegarder'}
              </button>
              <button className="btn btn--secondary" onClick={() => { setEditing(false); setError('') }}>
                Annuler
              </button>
            </div>
          </div>
        )}

      </div>

      <Navbar />
    </div>
  )
}