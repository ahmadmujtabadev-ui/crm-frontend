import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { api } from '../services/api'
import { CURRENCIES } from '../services/utils'
import { Grid3x3, TrendingUp, FileText, Users } from 'lucide-react'

export default function LoginPage() {
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  // Login state
  const [loginForm, setLoginForm] = useState({ email: '', password: '' })

  // Register state
  const [regForm, setRegForm] = useState({
    name: '', email: '', password: '', role: 'admin',
    organizationName: '', currency: 'CAD',
  })

  const handleLogin = async (e) => {
    e.preventDefault()
    if (!loginForm.email || !loginForm.password) return toast('Please fill all fields', 'warning')
    setLoading(true)
    try {
      const data = await api.login(loginForm)
      login(data)
      toast('Welcome back!', 'success')
      navigate('/dashboard')
    } catch (err) {
      toast(err.message, 'error')
    } finally { setLoading(false) }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    const { name, email, password, organizationName } = regForm
    if (!name || !email || !password || !organizationName)
      return toast('Please fill all required fields', 'warning')
    setLoading(true)
    try {
      const data = await api.register(regForm)
      login(data)
      toast('Account created! Welcome.', 'success')
      navigate('/dashboard')
    } catch (err) {
      toast(err.message, 'error')
    } finally { setLoading(false) }
  }

  return (
    <div className="auth-page">
      {/* Left panel */}
      <div className="auth-left">
        <div style={{ display: 'flex', alignItems: 'center', gap: 11, position: 'relative', zIndex: 1 }}>
          <div className="brand-mark" style={{ width: 40, height: 40 }}>
            <Grid3x3 size={20} color="white" />
          </div>
          <div>
            <div className="brand-name" style={{ fontSize: '1.1rem' }}>NexusCRM</div>
            <div className="brand-tagline">Business Intelligence Platform</div>
          </div>
        </div>

        <div className="auth-hero">
          <h1>Financial clarity for <span>modern teams</span></h1>
          <p>Manage clients, track invoices, monitor expenses, and visualize your financial health — all in one powerful workspace.</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 28, position: 'relative', zIndex: 1 }}>
            {[
              { icon: <Users size={16} />, text: 'Smart client management with invoice history' },
              { icon: <FileText size={16} />, text: 'Auto-calculated PDF invoices with GST/HST' },
              { icon: <TrendingUp size={16} />, text: 'Real-time revenue vs. expense analytics' },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 32, height: 32, background: 'rgba(37,99,235,0.25)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--blue-300)', flexShrink: 0 }}>
                  {item.icon}
                </div>
                <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)', margin: 0 }}>{item.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="auth-stats">
          {[['∞', 'Clients'], ['PDF', 'Invoices'], ['Live', 'Analytics']].map(([v, l]) => (
            <div key={l}>
              <div className="auth-stat-val">{v}</div>
              <div className="auth-stat-lbl">{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="auth-right">
        <div className="auth-form-wrap">
          {mode === 'login' ? (
            <>
              <h2>Welcome back</h2>
              <p className="auth-sub">Sign in to your workspace</p>
              <form onSubmit={handleLogin}>
                <div className="form-group">
                  <label className="form-label">Email address</label>
                  <input className="form-control" type="email" placeholder="you@company.com"
                    value={loginForm.email} onChange={e => setLoginForm(p => ({ ...p, email: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input className="form-control" type="password" placeholder="••••••••"
                    value={loginForm.password} onChange={e => setLoginForm(p => ({ ...p, password: e.target.value }))} />
                </div>
                <button className="btn btn-primary" type="submit" disabled={loading}
                  style={{ width: '100%', justifyContent: 'center', padding: '11px', marginTop: 6 }}>
                  {loading ? <><div className="spinner" style={{ width: 16, height: 16 }} /> Signing in...</> : 'Sign In'}
                </button>
              </form>
              <p className="auth-switch">
                No account? <a onClick={() => setMode('register')}>Create one →</a>
              </p>
            </>
          ) : (
            <>
              <h2>Get started</h2>
              <p className="auth-sub">Create your CRM workspace</p>
              <form onSubmit={handleRegister}>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Your Name *</label>
                    <input className="form-control" placeholder="Full name"
                      value={regForm.name} onChange={e => setRegForm(p => ({ ...p, name: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Role</label>
                    <select className="form-control" value={regForm.role} onChange={e => setRegForm(p => ({ ...p, role: e.target.value }))}>
                      <option value="admin">Admin</option>
                      <option value="accountant">Accountant</option>
                      <option value="manager">Manager</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input className="form-control" type="email" placeholder="you@company.com"
                    value={regForm.email} onChange={e => setRegForm(p => ({ ...p, email: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Password *</label>
                  <input className="form-control" type="password" placeholder="Min. 6 characters"
                    value={regForm.password} onChange={e => setRegForm(p => ({ ...p, password: e.target.value }))} />
                </div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Organization *</label>
                    <input className="form-control" placeholder="Company name"
                      value={regForm.organizationName} onChange={e => setRegForm(p => ({ ...p, organizationName: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Currency</label>
                    <select className="form-control" value={regForm.currency} onChange={e => setRegForm(p => ({ ...p, currency: e.target.value }))}>
                      {CURRENCIES.map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <button className="btn btn-primary" type="submit" disabled={loading}
                  style={{ width: '100%', justifyContent: 'center', padding: '11px' }}>
                  {loading ? <><div className="spinner" style={{ width: 16, height: 16 }} /> Creating...</> : 'Create Account'}
                </button>
              </form>
              <p className="auth-switch">
                Have an account? <a onClick={() => setMode('login')}>Sign in →</a>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
