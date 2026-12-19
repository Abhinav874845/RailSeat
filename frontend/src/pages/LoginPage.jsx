import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AlertCircle, LogIn, TrainFront } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { extractErrorMessage } from '../api/client'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const fromState = location.state?.from
  const redirectPath = fromState
    ? `${fromState.pathname || '/'}${fromState.search || ''}`
    : '/'
  const notice = location.state?.notice

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await login({ email, password })
      navigate(redirectPath, { replace: true })
    } catch (err) {
      setError(extractErrorMessage(err, 'Invalid email or password.'))
    } finally {
      setSubmitting(false)
    }
  }

  const fillDemo = (demoEmail, demoPass) => {
    setEmail(demoEmail)
    setPassword(demoPass)
    setError('')
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-navy-900 text-white flex items-center justify-center mx-auto">
            <TrainFront className="w-6 h-6 text-sky-300" />
          </div>
          <h1 className="text-2xl font-extrabold text-navy-950">Welcome Back</h1>
          <p className="text-sm text-slate-600">Sign in to lock berths and manage your bookings.</p>
        </div>

        {notice && (
          <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 text-xs font-medium">
            {notice}
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center gap-2 text-sm font-medium">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="demo@railseat.in"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-navy-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-navy-500 focus:bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-navy-900 hover:bg-navy-800 disabled:bg-slate-300 text-white font-bold text-sm flex items-center justify-center gap-2"
          >
            <LogIn className="w-4 h-4" />
            {submitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="border-t border-slate-100 pt-4 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Quick Academic Demo Accounts
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemo('demo@railseat.in', 'demo123')}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-navy-50 text-xs font-semibold text-navy-800"
            >
              Demo Passenger
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@railseat.in', 'admin123')}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-navy-50 text-xs font-semibold text-navy-800"
            >
              Demo Admin
            </button>
          </div>
        </div>

        <p className="text-center text-sm text-slate-600">
          New to RailSeat?{' '}
          <Link to="/register" className="font-bold text-navy-800 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  )
}
