import React, { useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'react-toastify'
import { useTranslation } from '../hooks/useTranslation'
import { requestPasswordRecovery } from '../services/supabaseAuth'

const Forgot = () => {
  const { t } = useTranslation()
  const [email, setEmail] = useState('')
  const [sending, setSending] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email) {
      toast.error(t('enterEmailError'))
      return
    }
    setSending(true)
    try {
      await requestPasswordRecovery(email)
      toast.success(t('resetLinkSent'))
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not send a password recovery email.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="mx-[20px] lg:mx-0">
      <div className="max-w-[420px] bg-white p-6 my-10 mx-auto shadow-md">
        <h3 className="font-pop text-2xl sm:text-[32px] font-semibold text-center">{t('enterYourEmail')}</h3>
        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder={t('email')}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-gray-300 p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 my-4 rounded-md font-pop text-sm"
          />
          <button type="submit" disabled={sending} className="w-full bg-primary text-white py-2 font-pop text-sm rounded-full disabled:opacity-60">
            {sending ? 'Sending…' : t('submit')}
          </button>
        </form>
        <p className="text-center mt-4 text-sm text-[#808080]">
          {t('rememberPassword')}
          <Link to="/login" className="text-primary ml-1">
            {t('login')}
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Forgot
