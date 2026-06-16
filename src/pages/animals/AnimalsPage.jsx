import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Plus, Search, ChevronRight, PawPrint, Weight, Calendar } from 'lucide-react'
import api from '../../services/api'
import Header from '../../components/layout/Header'
import Navbar from '../../components/layout/Navbar'
import './AnimalsPage.scss'

const SPECIES_MAP = {
  1: 'Chien', 2: 'Chat', 3: 'Lapin',
  4: 'Oiseau', 5: 'Rongeur', 6: 'Reptile',
  7: 'Poisson', 8: 'Autre',
}

const fetchAnimals = () => api.get('/animals').then(r => r.data.animals ?? [])
const fetchReminders = (id) => api.get(`/reminders?animal_id=${id}`).then(r => r.data.reminders ?? [])
const fetchNotifications = () => api.get('/notifications').then(r => r.data.notifications ?? [])

const getAge = (dateNaissance) => {
  if (!dateNaissance) return null
  const diff = Date.now() - new Date(dateNaissance).getTime()
  const years = Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25))
  return years > 0 ? `${years} an${years > 1 ? 's' : ''}` : 'Moins d\'1 an'
}

const TYPE_LABEL = {
    vaccin: 'Vaccin',
    traitement: 'Traitement',
    rendez_vous: 'Rendez-vous',
    soin: 'Soin',
    autre: 'Rappel',
  }
  
  const getUpcomingAlert = (reminders) => {
    if (!reminders || reminders.length === 0) return null
    const now = new Date()
    const upcoming = reminders
      .filter(r => r.statut === 'pending')
      .filter(r => {
        const diff = new Date(r.date_rappel) - now
        const days = Math.floor(diff / (1000 * 60 * 60 * 24))
        return days >= 0 && days <= 7
      })
      .sort((a, b) => new Date(a.date_rappel) - new Date(b.date_rappel))
  
    if (upcoming.length === 0) return null
  
    const diff = new Date(upcoming[0].date_rappel) - now
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    const type = TYPE_LABEL[upcoming[0].type] ?? 'Rappel'
  
    if (days === 0) return `${type} aujourd'hui`
    if (days === 1) return `${type} demain`
    return `${type} dans ${days} jours`
  }

export default function AnimalsPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')

  const { data: animals = [], isLoading } = useQuery({
    queryKey: ['animals'],
    queryFn: fetchAnimals,
  })

  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications'],
    queryFn: fetchNotifications,
  })

  // Récupère les rappels de chaque animal
  const remindersQueries = useQuery({
    queryKey: ['animals-reminders', animals.map(a => a.id)],
    queryFn: async () => {
      if (animals.length === 0) return {}
      const results = await Promise.all(
        animals.map(a => fetchReminders(a.id).then(r => ({ [a.id]: r })))
      )
      return Object.assign({}, ...results)
    },
    enabled: animals.length > 0,
  })

  const remindersMap = remindersQueries.data ?? {}
  const unreadNotifs = notifications.filter(n => !n.lu).length

  const filtered = animals.filter(a =>
    a.nom.toLowerCase().includes(search.toLowerCase())
  )

  if (isLoading) {
    return (
      <div className="animals-page">
        <Header notifCount={unreadNotifs} />
        <div className="animals-page__loading">
          <div className="dashboard__spinner" />
        </div>
        <Navbar />
      </div>
    )
  }

  return (
    <div className="animals-page">
      <Header notifCount={unreadNotifs} />

      <div className="animals-page__body">

        {/* Titre */}
        <div className="animals-page__heading">
          <h1 className="animals-page__title">Mes animaux</h1>
          <p className="animals-page__sub">Retrouvez et gérez tous vos compagnons.</p>
        </div>

        {/* Toolbar */}
        <div className="animals-page__toolbar">
          <div className="animals-page__search">
            <Search size={16} className="animals-page__search-icon" />
            <input
              type="text"
              className="animals-page__search-input"
              placeholder="Rechercher..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <button
            className="animals-page__add-btn"
            onClick={() => navigate('/animals/add')}
          >
            <Plus size={16} />
            Ajouter
          </button>
        </div>

        {/* État vide */}
        {filtered.length === 0 && (
          <div className="animals-page__empty">
            <div className="animals-page__empty-icon">
              <PawPrint size={40} color="#314FC5" />
            </div>
            <p className="animals-page__empty-title">
              {search ? 'Aucun résultat' : 'Aucun animal ajouté'}
            </p>
            <p className="animals-page__empty-sub">
              {search ? 'Essayez un autre nom.' : 'Ajoutez votre premier compagnon.'}
            </p>
            {!search && (
              <button className="btn btn--primary" onClick={() => navigate('/animals/add')}>
                <Plus size={16} /> Ajouter un animal
              </button>
            )}
          </div>
        )}

        {/* Liste */}
        <div className="animals-page__list">
          {filtered.map((animal) => {
            const age = getAge(animal.date_naissance)
            const species = SPECIES_MAP[animal.species_id] ?? 'Animal'
            const animalReminders = remindersMap[animal.id] ?? []
            const alert = getUpcomingAlert(animalReminders)

            return (
              <div
                key={animal.id}
                className="animal-card"
                onClick={() => navigate(`/animals/${animal.id}`)}
              >
                {/* Avatar */}
                <div className="animal-card__avatar">
                  <PawPrint size={22} color="#314FC5" />
                </div>

                {/* Infos */}
                <div className="animal-card__body">
                  <div className="animal-card__top">
                    <p className="animal-card__name">{animal.nom}</p>
                    {alert && <div className="animal-card__dot" />}
                  </div>

                  <p className="animal-card__species">
                    {species}
                    {animal.breed_id ? ` — ${animal.breed_id}` : ''}
                  </p>

                  {/* Badges infos */}
                  <div className="animal-card__badges">
                    {age && (
                      <span className="animal-card__badge animal-card__badge--gray">
                        <Calendar size={10} /> {age}
                      </span>
                    )}
                    {animal.poids && (
                      <span className="animal-card__badge animal-card__badge--gray">
                        <Weight size={10} /> {animal.poids} kg
                      </span>
                    )}
                    {/* Badge alerte événement */}
                    {alert && (
                      <span className="animal-card__badge animal-card__badge--alert">
                        {alert}
                      </span>
                    )}
                  </div>
                </div>

                <ChevronRight size={18} color="#A09B95" className="animal-card__chevron" />
              </div>
            )
          })}
        </div>

      </div>

      <Navbar />
    </div>
  )
}