import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { FaEye } from 'react-icons/fa'
import { FaEyeSlash } from 'react-icons/fa6'
import { toast } from 'react-toastify'
import { useTranslation } from '../hooks/useTranslation'
import { setRecoveredPassword, verifyRecoveryTokenHash } from '../services/supabaseAuth'

const Reset = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [showPass, setShowPass] = useState(false)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [accessToken, setAccessToken] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const initializeRecovery = async () => {
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''))
      const query = new URLSearchParams(window.location.search)
      const hashError = hash.get('error_description') || query.get('error_description')
      if (hashError) throw new Error(hashError.replaceAll('+', ' '))
      const token = hash.get('access_token') || query.get('access_token')
      if (token) return token
      const tokenHash = query.get('token_hash')
      if (tokenHash && (query.get('type') === 'recovery' || hash.get('type') === 'recovery')) {
        return verifyRecoveryTokenHash(tokenHash)
      }
      throw new Error('Open the password recovery link from your email, or request a new one.')
    }

    initializeRecovery()
      .then((token) => { if (active) setAccessToken(token) })
      .catch((reason) => { if (active) setError(reason instanceof Error ? reason.message : 'This recovery link is invalid or expired.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (password !== confirm) {
      toast.error(t('passwordsMismatch'))
      return
    }
    setSubmitting(true)
    setError('')
    try {
      await setRecoveredPassword(accessToken, password)
      window.history.replaceState({}, document.title, window.location.pathname)
      toast.success(t('passwordResetSuccess'))
      navigate('/login', { replace: true })
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Password update failed. Request a new recovery link and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-[20px] lg:mx-0">
      <div className="max-w-[420px] bg-white p-6 my-10 mx-auto shadow-md">
        <h3 className="font-pop text-2xl sm:text-[32px] font-semibold text-center">{t('resetPassword')}</h3>
        {loading ? <p className="my-5 text-center text-sm text-gray-600">Checking recovery link…</p> : accessToken ? (
          <form onSubmit={handleSubmit}>
            <div className="relative my-4">
              <input
                type={showPass ? 'text' : 'password'}
                placeholder={t('newPassword')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                required
                autoComplete="new-password"
                className="w-full border border-gray-300 p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-md font-pop text-sm"
              />
              <button type="button" aria-label={showPass ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-gray-600" onClick={() => setShowPass(!showPass)}>
                {showPass ? <FaEye /> : <FaEyeSlash />}
              </button>
            </div>
            <input
              type="password"
              placeholder={t('confirmPassword')}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              minLength={8}
              required
              autoComplete="new-password"
              className="w-full border border-gray-300 p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-md font-pop text-sm"
            />
            {error && <p role="alert" className="text-sm text-red-600 mt-3">{error}</p>}
            <button type="submit" disabled={submitting} className="w-full bg-primary text-white py-2 font-pop text-sm rounded-full mt-4 disabled:opacity-60">
              {submitting ? 'Updating…' : t('resetPassword')}
            </button>
          </form>
        ) : (
          <div className="my-5 text-center">
            <p role="alert" className="text-sm text-red-600">{error}</p>
            <Link to="/forgot-password" className="inline-block text-primary mt-3">Send a new recovery link</Link>
          </div>
        )}
        <p className="text-center mt-4 text-sm text-[#808080]">
          <Link to="/login" className="text-primary">{t('backToLogin')}</Link>
        </p>
      </div>
    </div>
  )
}

export default Reset
