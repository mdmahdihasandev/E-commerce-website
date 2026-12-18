import React, { useState } from 'react'
import { useTranslation } from '../hooks/useTranslation'
import { Link, useNavigate } from 'react-router'
import { useDispatch } from 'react-redux'
import { toast } from 'react-toastify'
import { FaEye } from 'react-icons/fa'
import { FaEyeSlash } from 'react-icons/fa6'
import { login } from '../slices/authSlice'
import { registerCustomerAccount } from '../services/authService'

const Registration = () => {
  const { t } = useTranslation()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [showPass, setShowPass] = useState(false)
  const [confirmPass, setConfirmPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [regData, setRegData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    terms: true,
  })

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setRegData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!regData.email.trim() || !regData.password) {
      toast.error(t('fillRequiredFields'))
      return
    }

    if (regData.password.length < 6) {
      toast.error(t('passwordMin6Err'))
      return
    }

    if (regData.password !== regData.confirmPassword) {
      toast.error(t('passwordsMismatch'))
      return
    }

    if (!regData.terms) {
      toast.warning(t('acceptTermsWarn'))
      return
    }

    setLoading(true)
    const res = registerCustomerAccount({
      name: regData.name,
      email: regData.email,
      phone: regData.phone,
      password: regData.password,
    })
    setLoading(false)

    if (!res.success) {
      toast.error(res.errorKey ? t(res.errorKey) : (res.error || t('couldNotCreateAccount')))
      return
    }

    dispatch(login({ user: res.user, token: res.token }))
    toast.success(t('accountCreatedSuccess'))
    navigate('/account', { replace: true })
  }

  return (
    <div className="mx-[20px] lg:mx-0">
      <div className="max-w-[460px] w-full bg-white p-6 sm:p-8 shadow-xl rounded-2xl mx-auto my-12 border border-gray-100">
      <div className="text-center mb-6">
        <span className="inline-block px-3 py-1 rounded-full bg-accent/25 text-primary text-xs font-semibold font-pop mb-2">
          {t('joinFungear')}
        </span>
        <h3 className="font-pop font-bold text-2xl sm:text-3xl text-gray-900">
          {t('createAccount')}
        </h3>
        <p className="text-sm text-gray-500 mt-1 font-pop">
          {t('createAccountSubtitle')}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1 font-pop">{t('fullName')}</label>
          <input
            name="name"
            type="text"
            placeholder="Tanvir Ahmed"
            value={regData.name}
            onChange={handleChange}
            className="fromInput font-pop"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1 font-pop">{t('emailAddress')} *</label>
          <input
            name="email"
            type="email"
            required
            placeholder="example@mail.com"
            value={regData.email}
            onChange={handleChange}
            className="fromInput font-pop"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1 font-pop">{t('phoneNumber')}</label>
          <input
            name="phone"
            type="tel"
            placeholder="+880 1712-345678"
            value={regData.phone}
            onChange={handleChange}
            className="fromInput font-pop"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1 font-pop">{t('passwordLabel')} *</label>
          <div className="relative">
            <input
              name="password"
              type={showPass ? 'text' : 'password'}
              required
              placeholder={t('min6Chars')}
              value={regData.password}
              onChange={handleChange}
              className="fromInput pr-10 font-pop"
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 text-base"
              onClick={() => setShowPass(!showPass)}
              aria-label="Toggle password visibility"
            >
              {showPass ? <FaEye /> : <FaEyeSlash />}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1 font-pop">{t('confirmPassword')} *</label>
          <div className="relative">
            <input
              name="confirmPassword"
              type={confirmPass ? 'text' : 'password'}
              required
              placeholder={t('retypePassword')}
              value={regData.confirmPassword}
              onChange={handleChange}
              className="fromInput pr-10 font-pop"
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 text-base"
              onClick={() => setConfirmPass(!confirmPass)}
              aria-label="Toggle confirm password visibility"
            >
              {confirmPass ? <FaEye /> : <FaEyeSlash />}
            </button>
          </div>
        </div>

        <div className="flex items-center text-gray-600 text-xs sm:text-sm font-pop pt-1">
          <label className="flex items-center cursor-pointer select-none">
            <input
              name="terms"
              type="checkbox"
              checked={regData.terms}
              onChange={handleChange}
              className="mr-2 rounded accent-primary h-4 w-4"
            />
            <span>
              {t('acceptTerms')}{' '}
              <Link to="/terms" className="text-primary hover:underline font-semibold">
                {t('termsConditions')}
              </Link>
            </span>
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full btn-primary py-3 text-sm shadow-md disabled:opacity-70 mt-2"
        >
          {loading ? t('creatingAccount') : t('createAccount')}
        </button>
      </form>

      <p className="text-center mt-6 text-sm text-gray-600 font-pop">
        {t('alreadyHaveAccount')}{' '}
        <Link to="/login" className="text-primary hover:underline font-semibold">
          {t('signInAccount')}
        </Link>
      </p>
      </div>
    </div>
  )
}

export default Registration
