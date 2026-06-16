import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  PawPrint,
  CheckCircle,
  FolderOpen,
  Syringe,
  Heart,
  Calendar,
  Clock,
  Tag,
  Plus
} from 'lucide-react'
import './OnboardingPage.scss'
import logo from '../../assets/images/logo.png'

const carouselSlides = [
  {
    id: 1,
    title: 'Créez son univers unique.',
    subtitle: 'Créez un profil complet pour chaque compagnon : santé, alimentation et anecdotes préférées.',
    cta: 'Suivant',
  },
  {
    id: 2,
    title: "L'esprit tranquille, partout.",
    subtitle: "Gérez vos rappels et partagez l'accès avec votre famille ou votre petsitter en un clic.",
    cta: "C'est parti !",
    isLast: true,
  },
]

const featureBadges = [
  { icon: <PawPrint size={15} />, label: 'Profil animal' },
  { icon: <CheckCircle size={15} />, label: 'Rappels & tâches' },
  { icon: <FolderOpen size={15} />, label: 'Documents importants' },
]

export default function OnboardingPage() {
  const navigate = useNavigate()

  // 'hero' = slide 1, 'carousel' = slides 2 & 3
  const [step, setStep] = useState('hero')
  const [carouselIndex, setCarouselIndex] = useState(0)
  const [animating, setAnimating] = useState(false)
  const [direction, setDirection] = useState('next')

  const currentSlide = carouselSlides[carouselIndex]

  const goToCarousel = () => {
    setStep('carousel')
  }

  const handleCarouselNext = () => {
    if (currentSlide.isLast) {
      navigate('/register')
      return
    }
    if (animating) return
    setDirection('next')
    setAnimating(true)
    setTimeout(() => {
      setCarouselIndex((prev) => prev + 1)
      setAnimating(false)
    }, 350)
  }

  return (
    <div className="onboarding">

      {/* ── SLIDE HERO (slide 1) ── */}
      {step === 'hero' && (
        <div className="onboarding__slide onboarding__slide--hero">

          <div className="onboarding__topbar">
            <img src={logo} alt="PawMy" className="onboarding__logo" />
          </div>

          <div className="onboarding__hero-image">
            <div className="onboarding__hero-badge onboarding__hero-badge--top floating-badge">
              <div className="floating-badge__icon">
                <Syringe size={14} color="#E97D46" />
              </div>
              <div>
                <p className="floating-badge__title">Rappel Vaccin</p>
                <p className="floating-badge__sub">Demain à 10h00</p>
              </div>
            </div>

            <img
              src="https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800&q=80"
              alt="Animaux"
              className="onboarding__hero-img"
            />

            <div className="onboarding__hero-badge onboarding__hero-badge--bottom floating-badge">
              <Heart size={14} color="#314FC5" fill="#314FC5" />
              <span className="floating-badge__title">Forme : Excellente</span>
            </div>
          </div>

          <div className="onboarding__content">
            <h1 className="onboarding__title">Tout pour votre animal, au même endroit.</h1>
            <p className="onboarding__subtitle">
              Centralisez ses informations, ses rappels, ses documents et ses habitudes dans une seule application.
            </p>
            <div className="onboarding__badges">
              {featureBadges.map((b, i) => (
                <span key={i} className="onboarding__feature-badge">
                  {b.icon}
                  {b.label}
                </span>
              ))}
            </div>
          </div>

          <div className="onboarding__actions">
            <button className="btn btn--primary" onClick={goToCarousel}>
              Commencer <ArrowRight size={18} />
            </button>
            <button className="btn btn--secondary" onClick={() => navigate('/login')}>
              J'ai déjà un compte
            </button>
          </div>

        </div>
      )}

      {/* ── CAROUSEL (slides 2 & 3) ── */}
      {step === 'carousel' && (
        <div className="onboarding__slide onboarding__slide--card">

          <div className="onboarding__card-visual">
            <div className={`onboarding__carousel-content ${animating ? `onboarding__carousel-content--exit-${direction}` : ''}`}>

              {/* Slide 2 — carte animal */}
              {carouselIndex === 0 && (
                <div className="onboarding__animal-card">
                  <div className="onboarding__animal-img-wrap">
                    <img
                      src="https://images.unsplash.com/photo-1552053831-71594a27632d?w=400&q=80"
                      alt="Luna"
                      className="onboarding__animal-img"
                    />
                    <span className="onboarding__weight-badge">
                      <Tag size={11} /> 24 kg
                    </span>
                    <span className="onboarding__vaccine-badge">
                      <Syringe size={11} color="#E97D46" />
                      <span>Prochain vaccin<br />12 Oct</span>
                    </span>
                  </div>
                  <div className="onboarding__animal-info">
                    <p className="onboarding__animal-name">Luna</p>
                    <p className="onboarding__animal-breed">Golden Retriever, 3 ans</p>
                  </div>
                </div>
              )}

              {/* Slide 3 — partage & rappel */}
              {carouselIndex === 1 && (
                <div className="onboarding__share-visual">
                  <div className="onboarding__share-card">
                    <p className="onboarding__share-label">Partagé avec</p>
                    <div className="onboarding__share-avatars">
                      <div className="avatar avatar--corail">J</div>
                      <div className="avatar avatar--bleu">M</div>
                      <div className="avatar avatar--gray">
                        <Plus size={14} />
                      </div>
                    </div>
                  </div>

                  <div className="onboarding__reminder-card">
                    <div className="onboarding__reminder-icon">
                      <CheckCircle size={26} color="#314FC5" />
                    </div>
                    <div>
                      <p className="onboarding__reminder-title">Rappel santé</p>
                      <p className="onboarding__reminder-sub">Vaccin annuel validé</p>
                      <div className="onboarding__reminder-meta">
                        <span className="meta-item">
                          <Calendar size={12} /> Aujourd'hui
                        </span>
                        <span className="meta-item meta-item--blue">
                          <Clock size={12} /> Historique
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="onboarding__serenity">
                    <Heart size={13} color="#8B4513" fill="#8B4513" />
                    <span>Sérénité</span>
                  </div>
                </div>
              )}

            </div>
          </div>

          {/* Bas de page blanc */}
          <div className="onboarding__bottom">
            <div className="onboarding__content">
              <h1 className="onboarding__title">{currentSlide.title}</h1>
              <p className="onboarding__subtitle">{currentSlide.subtitle}</p>
            </div>

            <div className="onboarding__nav">
              <div className="dots">
                {carouselSlides.map((_, i) => (
                  <span
                    key={i}
                    className={`dot ${i === carouselIndex ? 'dot--active' : ''}`}
                  />
                ))}
              </div>
              <button
                className="btn btn--primary btn--inline"
                onClick={handleCarouselNext}
              >
                {currentSlide.cta} <ArrowRight size={18} />
              </button>
            </div>
          </div>

        </div>
      )}

    </div>
  )
}