import React, { useState } from 'react'
import { Navigate, useLocation } from 'react-router'
import { Lock, Mail, LogIn, ShieldCheck, Eye, EyeOff } from 'lucide-react'
import { useAdmin } from '../context/AdminContext'
import { requestDashboardPasswordRecovery } from '../services/supabaseProducts'
import { firstAllowedPath } from '../config/sections'
import logoLight from '../assets/images/logo-light.png'
import logoDark from '../assets/images/logo-dark.png'

interface LocationState {
  from?: string
}

export const LoginPage: React.FC = () => {
  const { currentAdmin, login, canView } = useAdmin()
  const location = useLocation()
  const from = (location.state as LocationState | null)?.from

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [sendingReset, setSendingReset] = useState(false)
  const [resetMessage, setResetMessage] = useState('')

  // Already authenticated (or just signed in) → send to the intended or first allowed page.
  if (currentAdmin) {
    return <Navigate to={from || firstAllowedPath(canView)} replace />
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    const result = await login(email, password)
    if (!result.ok) {
      const message = result.error || 'Unable to sign in.'
      setError(/invalid login credentials/i.test(message)
        ? 'This email/password does not match the Supabase Auth account. If the user was deleted and recreated, use Forgot password to set the current password.'
        : message)
      setSubmitting(false)
    }
    // On success the session updates and the redirect above takes over.
  }

  const handlePasswordReset = async () => {
    const normalizedEmail = email.trim().toLowerCase()
    if (!normalizedEmail) {
      setError('Enter your admin email first, then choose Forgot password.')
      return
    }
    setError('')
    setResetMessage('')
    setSendingReset(true)
    try {
      await requestDashboardPasswordRecovery(normalizedEmail)
      setResetMessage('If this email is registered in Supabase Auth, a password reset link has been sent. Check your inbox and spam folder.')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not send a password reset link.')
    } finally {
      setSendingReset(false)
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-slate-50">
      {/* Brand panel */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-brand p-10 xl:p-14 text-white">
        <div
          className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-accent/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="absolute bottom-0 left-0 w-80 h-80 rounded-full bg-brand-light/40 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex items-center">
          <img src={logoLight} alt="FunGearBD" className="h-10 w-auto max-w-[190px] object-contain" />
        </div>

        <div className="relative max-w-md space-y-6">
          <h1 className="font-display text-3xl xl:text-4xl font-bold leading-tight text-white">
            Store control center for your Bangladesh storefront.
          </h1>
          <p className="text-sm text-white/70 leading-relaxed">
            Manage orders, catalog, homepage content and customer care from one secure dashboard — with role
            based access for your team.
          </p>
          <ul className="space-y-3 pt-2">
            {[
              'Assign section-level access to every sub-admin',
              'View-only or full-edit permissions per module',
              'Live storefront sync in one click',
            ].map((line) => (
              <li key={line} className="flex items-start gap-3 text-sm text-white/85">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/20">
                  <ShieldCheck className="w-3 h-3 text-accent" />
                </span>
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-white/40">© {new Date().getFullYear()} FunGearBD Admin</p>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center p-5 sm:p-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center justify-center mb-8">
            <img src={logoDark} alt="FunGearBD" className="h-10 w-auto max-w-[190px] object-contain" />
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
            <div className="mb-6">
              <h2 className="font-display text-xl font-bold text-slate-900">Sign in to dashboard</h2>
              <p className="text-xs text-slate-500 mt-1">
                Enter your admin credentials to continue.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="label-field">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@fungearbd.com"
                    className="input-field pl-9"
                  />
                </div>
              </div>

              <div className="flex justify-end -mt-1">
                <button type="button" onClick={() => void handlePasswordReset()} disabled={sendingReset} className="text-xs font-semibold text-brand hover:underline disabled:opacity-50">
                  {sendingReset ? 'Sending reset link…' : 'Forgot password?'}
                </button>
              </div>

              {resetMessage && <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800" role="status">{resetMessage}</p>}

              <div>
                <label htmlFor="login-password" className="label-field">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="input-field pl-9 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-slate-400 hover:text-slate-600 cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
                <LogIn className="w-4 h-4" />
                <span>{submitting ? 'Signing in...' : 'Sign in'}</span>
              </button>
            </form>
          </div>

          <p className="text-center text-[11px] text-slate-400 mt-4">
            Access is scoped by your role. Contact the store owner for permission changes.
          </p>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
