import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Camera, ChevronDown, Check } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../services/api'
import './AnimalFormPage.scss'

const SPECIES = [
  { id: 1, label: 'Chien' },
  { id: 2, label: 'Chat' },
  { id: 3, label: 'Lapin' },
  { id: 4, label: 'Oiseau' },
  { id: 5, label: 'Rongeur' },
  { id: 6, label: 'Reptile' },
  { id: 7, label: 'Poisson' },
  { id: 8, label: 'Autre' },
]

const SEXE_OPTIONS = [
  { value: 'male', label: 'Mâle' },
  { value: 'femelle', label: 'Femelle' },
  { value: 'inconnu', label: 'Inconnu' },
]

export default function AnimalFormPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [step, setStep] = useState(1)
  const [error, setError] = useState('')

  // Données étape 1
  const [nom, setNom] = useState('')
  const [speciesId, setSpeciesId] = useState(null)
  const [speciesAutre, setSpeciesAutre] = useState('')
  const [race, setRace] = useState('')
  const [dateNaissance, setDateNaissance] = useState('')

  // Données étape 2
  const [sexe, setSexe] = useState('')
  const [poids, setPoids] = useState('')
  const [description, setDescription] = useState('')

  const { mutate: createAnimal, isLoading } = useMutation({
    mutationFn: (data) => api.post('/animals', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['animals'])
      navigate('/animals')
    },
    onError: (err) => {
      setError(err.response?.data?.message || 'Erreur lors de la création.')
    }
  })

  const handleStep1Next = () => {
    if (!nom.trim()) { setError('Le nom est requis.'); return }
    if (!speciesId) { setError('L\'espèce est requise.'); return }
    if (speciesId === 8 && !speciesAutre.trim()) { setError('Précisez l\'espèce.'); return }
    setError('')
    setStep(2)
  }

  const handleSubmit = () => {
    const finalDescription = speciesId === 8
      ? `Espèce : ${speciesAutre}${description ? ` — ${description}` : ''}`
      : description

    createAnimal({
      nom: nom.trim(),
      species_id: speciesId,
      breed_id: null,
      date_naissance: dateNaissance || null,
      sexe: sexe || 'inconnu',
      poids: poids ? parseFloat(poids) : null,
      description: finalDescription || null,
    })
  }

  return (
    <div className="animal-form">

      {/* ── HEADER ── */}
      <div className="animal-form__header">
        <button
          className="animal-form__back"
          onClick={() => step === 1 ? navigate('/animals') : setStep(1)}
        >
          <ArrowLeft size={20} />
        </button>
        <span className="animal-form__step">Étape {step} sur 2</span>
        <div style={{ width: 36 }} />
      </div>

      {/* ── ÉTAPE 1 ── */}
      {step === 1 && (
        <div className="animal-form__body">
          <div className="animal-form__intro">
            <h1 className="animal-form__title">Ajouter un animal</h1>
            <p className="animal-form__sub">Commençons par les informations principales.</p>
          </div>

          {/* Photo */}
          <div className="animal-form__photo-wrap">
            <div className="animal-form__photo">
              <Camera size={28} color="#A09B95" />
              <div className="animal-form__photo-plus">
                <Check size={12} color="#fff" />
              </div>
            </div>
            <p className="animal-form__photo-label">
              Ajouter une photo <span className="animal-form__optional">(Optionnel)</span>
            </p>
          </div>

          {/* Nom */}
          <div className="field">
            <label className="field__label">Nom de l'animal</label>
            <div className="field__wrap">
              <input
                type="text"
                className="field__input"
                placeholder="Ex : Luna"
                value={nom}
                onChange={e => setNom(e.target.value)}
              />
            </div>
          </div>

          {/* Espèce */}
          <div className="field">
            <label className="field__label">Espèce</label>
            <div className="animal-form__species">
              {SPECIES.map(s => (
                <button
                  key={s.id}
                  className={`animal-form__species-btn ${speciesId === s.id ? 'animal-form__species-btn--active' : ''}`}
                  onClick={() => { setSpeciesId(s.id); setSpeciesAutre('') }}
                >
                  {s.label}
                </button>
              ))}
            </div>
            {speciesId === 8 && (
              <input
                type="text"
                className="field__input"
                placeholder="Précisez l'espèce..."
                value={speciesAutre}
                onChange={e => setSpeciesAutre(e.target.value)}
                style={{ marginTop: 8 }}
              />
            )}
          </div>

          {/* Race */}
          <div className="field">
            <label className="field__label">Race <span className="animal-form__optional">(optionnelle)</span></label>
            <input
              type="text"
              className="field__input"
              placeholder="Ex : Golden Retriever"
              value={race}
              onChange={e => setRace(e.target.value)}
            />
          </div>

          {/* Date naissance */}
          <div className="field">
            <label className="field__label">Date de naissance <span className="animal-form__optional">(optionnelle)</span></label>
            <input
              type="date"
              className="field__input"
              value={dateNaissance}
              onChange={e => setDateNaissance(e.target.value)}
            />
          </div>

          {error && <p className="animal-form__error">{error}</p>}

          <div className="animal-form__actions">
            <button className="btn btn--primary" onClick={handleStep1Next}>
              Continuer
            </button>
            <button className="btn btn--secondary" onClick={() => navigate('/animals')}>
              Annuler
            </button>
          </div>
        </div>
      )}

      {/* ── ÉTAPE 2 ── */}
      {step === 2 && (
        <div className="animal-form__body">
          <div className="animal-form__intro">
            <h1 className="animal-form__title">Ajouter un animal</h1>
            <p className="animal-form__sub">Ajoutez quelques détails pour compléter sa fiche.</p>
          </div>

          {/* Résumé animal */}
          <div className="animal-form__summary">
            <div className="animal-form__summary-avatar" />
            <div className="animal-form__summary-info">
              <p className="animal-form__summary-name">{nom}</p>
              <p className="animal-form__summary-species">
                {speciesId === 8
                  ? speciesAutre
                  : SPECIES.find(s => s.id === speciesId)?.label}
              </p>
            </div>
            <button className="animal-form__summary-edit" onClick={() => setStep(1)}>
              <ArrowLeft size={14} />
            </button>
          </div>

          {/* Sexe */}
          <div className="field">
            <label className="field__label">Sexe</label>
            <div className="animal-form__sexe">
              {SEXE_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  className={`animal-form__sexe-btn ${sexe === opt.value ? 'animal-form__sexe-btn--active' : ''}`}
                  onClick={() => setSexe(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Poids */}
          <div className="field">
            <label className="field__label">Poids (kg) <span className="animal-form__optional">(optionnel)</span></label>
            <div className="animal-form__poids-wrap">
              <input
                type="number"
                className="field__input"
                placeholder="0.0"
                value={poids}
                onChange={e => setPoids(e.target.value)}
                min="0"
                step="0.1"
              />
              <span className="animal-form__poids-unit">kg</span>
            </div>
          </div>

          {/* Description */}
          <div className="field">
            <label className="field__label">
              Description <span className="animal-form__optional">(optionnelle)</span>
            </label>
            <textarea
              className="field__textarea"
              placeholder="Parlez-nous un peu de son caractère..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={4}
            />
          </div>

          <p className="animal-form__notice">
            Vous pourrez modifier ces informations à tout moment.
          </p>

          {error && <p className="animal-form__error">{error}</p>}

          <div className="animal-form__actions">
            <button
              className="btn btn--primary"
              onClick={handleSubmit}
              disabled={isLoading}
            >
              {isLoading ? 'Enregistrement...' : 'Enregistrer'}
            </button>
            <button className="btn btn--secondary" onClick={() => setStep(1)}>
              Retour
            </button>
          </div>
        </div>
      )}
    </div>
  )
}