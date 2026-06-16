import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, ArrowLeft } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import './AuthPage.scss'
import logo from '../../assets/images/logo.png'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [loginData, setLoginData] = useState({ email: '', password: '' })

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await api.post('/login', loginData)
      if (res.data.success) {
        login(res.data.user, res.data.token)
        navigate('/dashboard')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Identifiants incorrects.')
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

        <form className="auth__form" onSubmit={handleLogin}>
          <h1 className="auth__title">Bon retour !</h1>
          <p className="auth__subtitle">Connectez-vous pour accéder à vos animaux.</p>

          <div className="field">
            <label className="field__label">Adresse email</label>
            <div className="field__wrap">
              <Mail size={16} className="field__icon" />
              <input
                type="email"
                className="field__input field__input--with-icon"
                placeholder="exemple@email.com"
                value={loginData.email}
                onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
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
                placeholder="Votre mot de passe"
                value={loginData.password}
                onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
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
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>

          <p className="auth__switch">
            Pas encore de compte ?{' '}
            <span className="auth__switch-link" onClick={() => navigate('/register')}>
              S'inscrire
            </span>
          </p>
        </form>
      </div>
    </div>
  )
}