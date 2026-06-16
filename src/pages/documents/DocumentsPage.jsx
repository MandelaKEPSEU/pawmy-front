import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { FilePlus, FileText, Trash2, ChevronDown, ArrowLeft, File, Upload } from 'lucide-react'
import api from '../../services/api'
import Header from '../../components/layout/Header'
import Navbar from '../../components/layout/Navbar'
import './DocumentsPage.scss'

const SPECIES_MAP = {
  1: 'Chien', 2: 'Chat', 3: 'Lapin',
  4: 'Oiseau', 5: 'Rongeur', 6: 'Reptile',
  7: 'Poisson', 8: 'Autre',
}

const TYPE_OPTIONS = [
  { value: 'carnet_sante', label: 'Carnet de sante' },
  { value: 'ordonnance', label: 'Ordonnance' },
  { value: 'analyse', label: 'Analyse' },
  { value: 'assurance', label: 'Assurance' },
  { value: 'autre', label: 'Autre' },
]

const getTypeLabel = (type) => {
  const found = TYPE_OPTIONS.find(t => t.value === type)
  return found ? found.label : 'Document'
}

const getTypeColor = (type) => {
  if (type === 'carnet_sante') return { bg: '#E8EEF9', color: '#314FC5' }
  if (type === 'ordonnance') return { bg: '#FFE5D9', color: '#E97D46' }
  if (type === 'analyse') return { bg: '#E8F5EE', color: '#1A7A42' }
  if (type === 'assurance') return { bg: '#FFF0E6', color: '#C45E1A' }
  return { bg: '#F0EDEA', color: '#6B6560' }
}

const formatDate = (d) => {
  if (!d) return ''
  return new Date(d).toLocaleDateString('fr-FR', {
    day: 'numeric', month: 'short', year: 'numeric'
  })
}

const formatSize = (bytes) => {
  if (!bytes) return ''
  if (bytes < 1024) return bytes + ' o'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' Ko'
  return (bytes / (1024 * 1024)).toFixed(1) + ' Mo'
}

const fetchAnimals = () => api.get('/animals').then(r => r.data.animals ?? [])
const fetchDocuments = (animalId) => api.get('/documents?animal_id=' + animalId).then(r => r.data.documents ?? [])

export default function DocumentsPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const preselectedAnimalId = searchParams.get('animal_id')

  const [showForm, setShowForm] = useState(false)
  const [filterAnimal, setFilterAnimal] = useState(preselectedAnimalId ?? 'all')
  const [filterType, setFilterType] = useState('all')
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)

  const [form, setForm] = useState({
    animal_id: preselectedAnimalId ?? '',
    titre: '',
    type: 'autre',
  })

  const { data: animals = [] } = useQuery({
    queryKey: ['animals'],
    queryFn: fetchAnimals,
  })

  const allDocsQuery = useQuery({
    queryKey: ['all-documents', animals.map(a => a.id)],
    queryFn: async () => {
      if (animals.length === 0) return []
      const results = await Promise.all(
        animals.map(a =>
          fetchDocuments(a.id).then(docs =>
            docs.map(d => ({
              ...d,
              animal_nom: a.nom,
              animal_species: SPECIES_MAP[a.species_id] ?? 'Animal'
            }))
          )
        )
      )
      return results.flat()
    },
    enabled: animals.length > 0,
  })

  const allDocs = allDocsQuery.data ?? []

  const filtered = allDocs
    .filter(d => filterAnimal === 'all' || d.animal_id === parseInt(filterAnimal))
    .filter(d => filterType === 'all' || d.type === filterType)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))

  const { mutate: createDoc } = useMutation({
    mutationFn: (data) => api.post('/documents', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['all-documents'])
      setShowForm(false)
      setSelectedFile(null)
      setForm({ animal_id: preselectedAnimalId ?? '', titre: '', type: 'autre' })
      setError('')
      setUploading(false)
    },
    onError: (err) => {
      setError(err.response?.data?.message || 'Erreur lors de l ajout.')
      setUploading(false)
    }
  })

  const { mutate: deleteDoc } = useMutation({
    mutationFn: (id) => api.delete('/documents?id=' + id),
    onSuccess: () => queryClient.invalidateQueries(['all-documents'])
  })

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setSelectedFile(file)
    if (!form.titre) {
      setForm(prev => ({ ...prev, titre: file.name.replace(/\.[^/.]+$/, '') }))
    }
  }

  const handleSubmit = async () => {
    if (!form.animal_id) { setError('Selectionnez un animal.'); return }
    if (!form.titre.trim()) { setError('Le titre est requis.'); return }
    if (!selectedFile) { setError('Selectionnez un fichier.'); return }
    setError('')
    setUploading(true)

    try {
      const formData = new FormData()
      formData.append('file', selectedFile)

      const token = localStorage.getItem('pawmy_token')
      const uploadRes = await fetch(import.meta.env.VITE_API_URL + '/upload', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + token },
        body: formData,
      })
      const uploadData = await uploadRes.json()

      if (!uploadData.success) {
        setError(uploadData.message || 'Erreur upload.')
        setUploading(false)
        return
      }

      createDoc({
        animal_id: form.animal_id,
        titre: form.titre,
        type: form.type,
        url: uploadData.url,
        type_mime: uploadData.type_mime,
        taille_octets: uploadData.taille_octets,
      })
    } catch (err) {
      setError('Erreur lors de l upload.')
      setUploading(false)
    }
  }

  const handleOpenDoc = (url) => {
    window.open(url, '_blank')
  }

  return (
    <div className="docs-page">
      <Header />

      <div className="docs-page__body">

        <div className="docs-page__heading">
          <div className="docs-page__heading-top">
            {preselectedAnimalId && (
              <button className="docs-page__back" onClick={() => navigate(-1)}>
                <ArrowLeft size={18} />
              </button>
            )}
            <div>
              <h1 className="docs-page__title">Documents</h1>
              <p className="docs-page__sub">Tous les documents de vos animaux.</p>
            </div>
          </div>
        </div>

        <div className="docs-page__filters">
          {animals.length > 1 && (
            <div className="docs-page__select-wrap">
              <select
                className="docs-page__select"
                value={filterAnimal}
                onChange={e => setFilterAnimal(e.target.value)}
              >
                <option value="all">Tous les animaux</option>
                {animals.map(a => (
                  <option key={a.id} value={a.id}>{a.nom}</option>
                ))}
              </select>
              <ChevronDown size={14} className="docs-page__select-icon" />
            </div>
          )}

          <div className="docs-page__type-filters">
            <button
              className={'docs-page__type-btn' + (filterType === 'all' ? ' docs-page__type-btn--active' : '')}
              onClick={() => setFilterType('all')}
            >
              Tous
            </button>
            {TYPE_OPTIONS.map(t => (
              <button
                key={t.value}
                className={'docs-page__type-btn' + (filterType === t.value ? ' docs-page__type-btn--active' : '')}
                onClick={() => setFilterType(t.value)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <button className="docs-page__add-btn" onClick={() => setShowForm(!showForm)}>
          <FilePlus size={18} />
          Ajouter un document
        </button>

        {showForm && (
          <div className="docs-page__form">
            <h2 className="docs-page__form-title">Nouveau document</h2>

            <div className="field">
              <label className="field__label">Animal concerne</label>
              <div className="docs-page__select-wrap">
                <select
                  className="docs-page__select docs-page__select--full"
                  value={form.animal_id}
                  onChange={e => setForm({ ...form, animal_id: e.target.value })}
                >
                  <option value="">Selectionner un animal</option>
                  {animals.map(a => (
                    <option key={a.id} value={a.id}>{a.nom}</option>
                  ))}
                </select>
                <ChevronDown size={14} className="docs-page__select-icon" />
              </div>
            </div>

            <div className="field">
              <label className="field__label">Titre du document</label>
              <input
                type="text"
                className="field__input"
                placeholder="Ex : Carnet de vaccination 2024"
                value={form.titre}
                onChange={e => setForm({ ...form, titre: e.target.value })}
              />
            </div>

            <div className="field">
              <label className="field__label">Type</label>
              <div className="docs-page__pills">
                {TYPE_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    className={'docs-page__pill' + (form.type === opt.value ? ' docs-page__pill--active' : '')}
                    onClick={() => setForm({ ...form, type: opt.value })}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label className="field__label">Fichier</label>
              <label className="docs-page__upload-zone">
                <input
                  type="file"
                  className="docs-page__file-input"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.webp"
                  onChange={handleFileChange}
                />
                <div className="docs-page__upload-content">
                  <Upload size={24} color="#314FC5" />
                  {selectedFile ? (
                    <div className="docs-page__upload-info">
                      <p className="docs-page__upload-name">{selectedFile.name}</p>
                      <p className="docs-page__upload-size">{formatSize(selectedFile.size)}</p>
                    </div>
                  ) : (
                    <div>
                      <p className="docs-page__upload-text">Appuyez pour choisir un fichier</p>
                      <p className="docs-page__upload-hint">PDF, Word, Images — max 10 Mo</p>
                    </div>
                  )}
                </div>
              </label>
            </div>

            {error && <p className="docs-page__error">{error}</p>}

            <div className="docs-page__form-actions">
              <button
                className="btn btn--primary"
                onClick={handleSubmit}
                disabled={uploading}
              >
                {uploading ? 'Upload en cours...' : 'Ajouter le document'}
              </button>
              <button
                className="btn btn--secondary"
                onClick={() => { setShowForm(false); setError(''); setSelectedFile(null) }}
              >
                Annuler
              </button>
            </div>
          </div>
        )}

        {allDocsQuery.isLoading ? (
          <div className="docs-page__loading">
            <div className="dashboard__spinner" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="docs-page__empty">
            <div className="docs-page__empty-icon">
              <FileText size={36} color="#314FC5" />
            </div>
            <p className="docs-page__empty-title">Aucun document</p>
            <p className="docs-page__empty-sub">
              Ajoutez les documents importants de vos animaux.
            </p>
          </div>
        ) : (
          <div className="docs-page__list">
            {filtered.map(doc => {
              const typeColors = getTypeColor(doc.type)
              return (
                <div key={doc.id} className="doc-card">
                  <div className="doc-card__icon" style={{ background: typeColors.bg }}>
                    <FileText size={20} color={typeColors.color} />
                  </div>
                  <div className="doc-card__body">
                    <p className="doc-card__title">{doc.titre}</p>
                    <p className="doc-card__animal">{doc.animal_nom}</p>
                    <div className="doc-card__meta">
                      <span className="doc-card__type" style={{ background: typeColors.bg, color: typeColors.color }}>
                        {getTypeLabel(doc.type)}
                      </span>
                      {doc.taille_octets > 0 && (
                        <span className="doc-card__size">{formatSize(doc.taille_octets)}</span>
                      )}
                      <span className="doc-card__date">{formatDate(doc.created_at)}</span>
                    </div>
                  </div>
                  <div className="doc-card__actions">
                    {doc.url && (
                      <button
                        className="doc-card__action-btn doc-card__action-btn--view"
                        onClick={() => handleOpenDoc(doc.url)}
                      >
                        <File size={15} />
                      </button>
                    )}
                    <button
                      className="doc-card__action-btn doc-card__action-btn--delete"
                      onClick={() => deleteDoc(doc.id)}
                    >
                      <Trash2 size={15} />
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