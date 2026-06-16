import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, ArrowLeft } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import './AuthPage.scss'
import logo from '../../assets/images/logo.png'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [registerData, setRegisterData] = useState({
    nom: '', prenom: '', email: '', password: ''
  })

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await api.post('/register', registerData)
      if (res.data.success) {
        const loginRes = await api.post('/login', {
          email: registerData.email,
          password: registerData.password
        })
        if (loginRes.data.success) {
          login(loginRes.data.user, loginRes.data.token)
          navigate('/dashboard')
        }
      }
    } catch (err) {
        setError(err.response?.data?.message || err.message || JSON.stringify(err.response?.data) || 'Erreur inconnue')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth">

      <div className="auth__header">
        <button className="auth__back" onClick={() => navigate('/')}>
          <ArrowLeft size={20} />
        </button>
        <img src={logo} alt="PawMy" className="auth__logo" />
        <div style={{ width: 36 }} />
      </div>

      <div className="auth__body">

        {error && <div className="auth__error">{error}</div>}

        <form className="auth__form" onSubmit={handleRegister}>
          <h1 className="auth__title">Créer un compte</h1>
          <p className="auth__subtitle">Rejoignez PawMy et gérez vos animaux facilement.</p>

          <div className="auth__row">
            <div className="field">
              <label className="field__label">Prénom</label>
              <input
                type="text"
                className="field__input"
                placeholder="Julie"
                value={registerData.prenom}
                onChange={(e) => setRegisterData({ ...registerData, prenom: e.target.value })}
                required
              />
            </div>
            <div className="field">
              <label className="field__label">Nom</label>
              <input
                type="text"
                className="field__input"
                placeholder="Dupont"
                value={registerData.nom}
                onChange={(e) => setRegisterData({ ...registerData, nom: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="field">
            <label className="field__label">Adresse email</label>
            <div className="field__wrap">
              <Mail size={16} className="field__icon" />
              <input
                type="email"
                className="field__input field__input--with-icon"
                placeholder="exemple@email.com"
                value={registerData.email}
                onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="field">
            <label className="field__label">Mot de passe</label>
            <div className="field__wrap">
              <Lock size={16} className="field__icon" />
              <input
                type={showPassword ? 'text' : 'password'}
                className="field__input field__input--with-icon"
                placeholder="Minimum 8 caractères"
                value={registerData.password}
                onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                required
              />
              <button
                type="button"
                className="field__eye"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn--primary" disabled={loading}>
            {loading ? 'Création...' : 'Créer mon compte'}
          </button>

          <p className="auth__switch">
            Déjà un compte ?{' '}
            <span className="auth__switch-link" onClick={() => navigate('/login')}>
              Se connecter
            </span>
          </p>
        </form>
      </div>
    </div>
  )
}