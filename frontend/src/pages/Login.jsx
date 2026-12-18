import React, { useState } from 'react'
import { useTranslation } from '../hooks/useTranslation'
import { Link, useLocation, useNavigate } from 'react-router'
import { useDispatch } from 'react-redux'
import { login } from '../slices/authSlice'
import { authenticateUser, getDashboardHomePath } from '../services/authService'
import { FaEye, FaUser } from 'react-icons/fa'
import { FaEyeSlash } from 'react-icons/fa6'
import { toast } from 'react-toastify'

const Login = () => {
  const { t } = useTranslation()
  const [showPass, setShowPass] = useState(false)
  const [form, setForm] = useState({ email: '', password: '', remember: true })
  const [loading, setLoading] = useState(false)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogin = (email, password) => {
    setLoading(true)
    const res = authenticateUser({ email, password })
    setLoading(false)

    if (!res.success) {
      toast.error(res.errorKey ? t(res.errorKey) : (res.error || t('loginFailed')))
      return
    }

    dispatch(login({ user: res.user, token: res.token }))
    toast.success(t('welcomeBack', { name: res.user.name }))

    const defaultTarget = getDashboardHomePath(res.user)
    const fromPath = location.state?.from?.pathname
    if (fromPath) {
      navigate(fromPath, { replace: true })
      return
    }
    navigate(defaultTarget, { replace: true })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.email.trim() || !form.password) {
      toast.error(t('enterEmailAndPass'))
      return
    }
    handleLogin(form.email, form.password)
  }

  const fillDemo = () => {
    setForm((prev) => ({
      ...prev,
      email: 'customer@fungearbd.com',
      password: 'Customer@123',
    }))
  }

  return (
    <div className="mx-[20px] lg:mx-0">
      <div className="max-w-[460px] w-full bg-white p-6 sm:p-8 my-12 mx-auto shadow-xl rounded-2xl border border-gray-100">
      <div className="text-center mb-6">
        <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold font-pop mb-2">
          {t('fungearAccountBadge')}
        </span>
        <h3 className="font-pop text-2xl sm:text-3xl font-bold text-gray-900">{t('signInAccount')}</h3>
        <p className="font-pop text-sm text-gray-500 mt-1">
          {t('signInSubtitle')}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1 font-pop">
            {t('emailAddress')}
          </label>
          <input
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="fromInput font-pop"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1 font-pop">
            {t('passwordLabel')}
          </label>
          <div className="relative">
            <input
              type={showPass ? 'text' : 'password'}
              placeholder={t('enterPassword')}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="fromInput pr-10 font-pop"
              required
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-gray-500 hover:text-primary"
              onClick={() => setShowPass(!showPass)}
              aria-label="Toggle password visibility"
            >
              {showPass ? <FaEye /> : <FaEyeSlash />}
            </button>
          </div>
        </div>

        <div className="flex justify-between items-center text-gray-500 font-pop text-xs sm:text-sm">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={form.remember}
              onChange={(e) => setForm({ ...form, remember: e.target.checked })}
              className="accent-primary rounded"
            />
            {t('rememberMe')}
          </label>
          <Link to="/forgot-password" className="text-primary font-medium hover:underline">
            {t('forgotPasswordQ')}
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full btn-primary py-3 text-sm shadow-md disabled:opacity-60"
        >
          {loading ? t('signingIn') : t('signInAccount')}
        </button>
      </form>

      {/* Quick Demo Access */}
      <div className="mt-6 pt-5 border-t border-gray-100">
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 text-center mb-3 font-pop">
          {t('demoCredentials')}
        </p>
        <button
          type="button"
          onClick={fillDemo}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-gray-200 bg-gry hover:border-primary hover:bg-primary/5 text-xs font-pop font-semibold text-gray-700 transition-colors cursor-pointer"
        >
          <FaUser className="text-primary" /> {t('fillCustomer')}
        </button>
      </div>

      <p className="text-center mt-6 text-sm text-gray-600 font-pop">
        {t('dontHaveAccount')}
        <Link to="/registration" className="text-primary font-semibold ml-1.5 hover:underline">
          {t('signUp')}
        </Link>
      </p>
      </div>
    </div>
  )
}

export default Login
