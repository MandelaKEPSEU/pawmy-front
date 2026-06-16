import { useNavigate } from 'react-router-dom'
import { PawPrint, Home } from 'lucide-react'
import './NotFoundPage.scss'

export default function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <div className="not-found">
      <div className="not-found__icon">
        <PawPrint size={56} color="#E97D46" />
      </div>
      <h1 className="not-found__code">404</h1>
      <p className="not-found__title">Page introuvable</p>
      <p className="not-found__sub">
        Cette page n'existe pas ou a ete deplacee.
      </p>
      <button
        className="btn btn--primary"
        onClick={() => navigate('/dashboard')}
      >
        <Home size={18} />
        Retour a l'accueil
      </button>
    </div>
  )
}