import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { selectUser, updateProfile } from '../../slices/authSlice'
import { SectionCard, StatusBadge } from '../../components/dashboard/DashboardUI'
import { useTranslation } from '../../hooks/useTranslation'
import { toast } from 'react-toastify'
import { FaEdit, FaSave, FaTimes, FaUser } from 'react-icons/fa'

const CustomerProfile = () => {
  const dispatch = useDispatch()
  const user = useSelector(selectUser)
  const { t, language } = useTranslation()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
  })

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleCancel = () => {
    setForm({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      bio: user?.bio || '',
    })
    setEditing(false)
  }

  const handleSave = (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim()) {
      toast.error(t('nameEmailRequired'))
      return
    }
    dispatch(updateProfile(form))
    setEditing(false)
    toast.success(t('profileUpdatedSuccess'))
  }

  return (
    <SectionCard
      title={t('custProfile')}
      subtitle={t('profileSub')}
      action={
        !editing && (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="btn-primary px-5 py-2 text-xs sm:text-sm"
          >
            <FaEdit /> {t('editProfile')}
          </button>
        )
      }
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pb-6 mb-6 border-b border-gray-100">
        <div className="w-16 h-16 rounded-2xl bg-primary text-accent flex items-center justify-center text-2xl font-bold font-pop shrink-0">
          {(user?.name || user?.email || 'U').slice(0, 1).toUpperCase()}
        </div>
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h3 className="font-pop font-bold text-lg text-gray-900">{user?.name || t('status_customer')}</h3>
            <StatusBadge status={user?.role || 'customer'} />
            <StatusBadge status={user?.status || 'active'} />
          </div>
          <p className="font-pop text-sm text-gray-500 mt-0.5">{user?.email}</p>
        </div>
      </div>

      {!editing ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 font-pop">
          <div className="p-4 rounded-xl bg-gry">
            <p className="text-xs text-gray-500 mb-1">{t('fullName')}</p>
            <p className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <FaUser className="text-primary text-xs" /> {user?.name || t('notSet')}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-gry">
            <p className="text-xs text-gray-500 mb-1">{t('emailAddress')}</p>
            <p className="text-sm font-semibold text-gray-900">{user?.email}</p>
          </div>
          <div className="p-4 rounded-xl bg-gry">
            <p className="text-xs text-gray-500 mb-1">{t('phoneNumber')}</p>
            <p className="text-sm font-semibold text-gray-900">{user?.phone || t('notProvided')}</p>
          </div>
          <div className="p-4 rounded-xl bg-gry">
            <p className="text-xs text-gray-500 mb-1">{t('joinedDate')}</p>
            <p className="text-sm font-semibold text-gray-900">
              {user?.joinedAt ? new Date(user.joinedAt).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
            </p>
          </div>
          <div className="sm:col-span-2 p-4 rounded-xl bg-gry">
            <p className="text-xs text-gray-500 mb-1">{t('aboutDeliveryNote')}</p>
            <p className="text-sm text-gray-700">{user?.bio || t('noBioAdded')}</p>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-4 max-w-2xl font-pop">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">{t('fullName')} *</label>
              <input name="name" value={form.name} onChange={handleChange} className="fromInput" required />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">{t('emailAddress')} *</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} className="fromInput" required />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">{t('phoneNumber')}</label>
            <input name="phone" value={form.phone} onChange={handleChange} placeholder="+880 17XX-XXXXXX" className="fromInput" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">{t('bioDeliveryPref')}</label>
            <textarea name="bio" rows={3} value={form.bio} onChange={handleChange} placeholder={t('preferredDeliveryHint')} className="fromInput resize-none" />
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <button type="submit" className="btn-primary px-6 py-2.5 text-sm">
              <FaSave /> {t('saveChanges')}
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-gray-300 text-gray-700 hover:bg-gray-100 text-sm font-semibold"
            >
              <FaTimes /> {t('cancel')}
            </button>
          </div>
        </form>
      )}
    </SectionCard>
  )
}

export default CustomerProfile
