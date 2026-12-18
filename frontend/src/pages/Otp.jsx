import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'react-toastify'
import { useTranslation } from '../hooks/useTranslation'

const Otp = () => {
  const { t } = useTranslation()
  const [otp, setOtp] = useState(['', '', '', ''])
  const navigate = useNavigate()

  const handleChange = (index, value) => {
    if (value.length > 1) return
    const next = [...otp]
    next[index] = value
    setOtp(next)
    if (value && index < 3) {
      document.getElementById(`otp-${index + 1}`)?.focus()
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (otp.some((d) => !d)) {
      toast.error(t('enterFullOtp'))
      return
    }
    toast.success(t('otpVerified'))
    navigate('/reset-password')
  }

  return (
    <div className="mx-[20px] lg:mx-0">
      <div className="max-w-[420px] bg-white p-6 my-10 mx-auto shadow-md">
      <h3 className="font-pop text-2xl sm:text-[32px] font-semibold text-center">{t('verifyOtp')}</h3>
      <p className="font-pop text-sm text-gray-500 text-center my-4">
        {t('enter4DigitOtp')}
      </p>
      <form onSubmit={handleSubmit}>
        <div className="flex justify-center gap-3 my-6">
          {otp.map((digit, i) => (
            <input
              key={i}
              id={`otp-${i}`}
              type="text"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(i, e.target.value)}
              className="w-14 h-14 text-center border border-gray-300 rounded-md font-pop text-xl focus:outline-none focus:ring-2 focus:ring-primary"
            />
          ))}
        </div>
        <button type="submit" className="w-full bg-primary text-white py-2 font-pop text-sm rounded-full">
          {t('verify')}
        </button>
      </form>
      <p className="text-center mt-4 text-sm text-[#808080]">
        {t('didntReceiveCode')}{' '}
        <button type="button" onClick={() => toast.info(t('otpResent'))} className="text-primary">
          {t('resend')}
        </button>
      </p>
      <p className="text-center mt-2 text-sm text-[#808080]">
        <Link to="/login" className="text-primary">
          {t('backToLogin')}
        </Link>
      </p>
      </div>
    </div>
  )
}

export default Otp
