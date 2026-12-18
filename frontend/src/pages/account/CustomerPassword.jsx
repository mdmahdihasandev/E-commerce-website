import React, { useState } from 'react'
import { useSelector } from 'react-redux'
import { selectUser } from '../../slices/authSlice'
import { verifyAndChangePassword } from '../../services/authService'
import { SectionCard } from '../../components/dashboard/DashboardUI'
import { useTranslation } from '../../hooks/useTranslation'
import { FaEye, FaKey } from 'react-icons/fa'
import { FaEyeSlash } from 'react-icons/fa6'
import { toast } from 'react-toastify'

const CustomerPassword = () => {
  const user = useSelector(selectUser)
  const { t } = useTranslation()
  const [show, setShow] = useState({ current: false, next: false, confirm: false })
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.currentPassword || !form.newPassword || !form.confirmPassword) {
      toast.error(t('fillAllPasswordFields'))
      return
    }
    if (form.newPassword.length < 6) {
      toast.error(t('newPasswordMin6'))
      return
    }
    if (form.newPassword !== form.confirmPassword) {
      toast.error(t('newPasswordsMismatch'))
      return
    }

    const res = verifyAndChangePassword({
      userId: user?.id,
      email: user?.email,
      currentPassword: form.currentPassword,
      newPassword: form.newPassword,
    })

    if (!res.success) {
      toast.error(res.errorKey ? t(res.errorKey) : (res.error || t('couldNotUpdatePassword')))
      return
    }

    toast.success(t('passwordChangedSuccess'))
    setForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
  }

  const renderField = (key, label, placeholder) => (
    <div>
      <label className="block text-xs font-semibold text-gray-600 mb-1">{label}</label>
      <div className="relative">
        <input
          type={show[key] ? 'text' : 'password'}
          value={form[key]}
          onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          placeholder={placeholder}
          className="fromInput pr-10"
          required
        />
        <button
          type="button"
          onClick={() => setShow((prev) => ({ ...prev, [key]: !prev[key] }))}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-primary"
          aria-label={label}
        >
          {show[key] ? <FaEye /> : <FaEyeSlash />}
        </button>
      </div>
    </div>
  )

  return (
    <SectionCard
      title={t('custPassword')}
      subtitle={t('changePasswordSub')}
    >
      <form onSubmit={handleSubmit} className="max-w-md space-y-4 font-pop">
        {renderField('currentPassword', t('currentPassword'), t('enterCurrentPassword'))}
        {renderField('newPassword', t('newPassword'), t('min6Chars'))}
        {renderField('confirmPassword', t('confirmNewPassword'), t('reenterNewPassword'))}

        <div className="pt-2">
          <button type="submit" className="btn-primary px-7 py-3 text-sm">
            <FaKey /> {t('updatePasswordBtn')}
          </button>
        </div>
      </form>
    </SectionCard>
  )
}

export default CustomerPassword
