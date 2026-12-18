import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  addAddress,
  deleteAddress,
  selectUser,
  selectUserAddresses,
  setDefaultAddress,
  updateAddress,
} from '../../slices/authSlice'
import { EmptyState, Modal, SectionCard } from '../../components/dashboard/DashboardUI'
import { useTranslation } from '../../hooks/useTranslation'
import { FaCheckCircle, FaEdit, FaMapMarkerAlt, FaPlus, FaTrash } from 'react-icons/fa'
import { toast } from 'react-toastify'

const EMPTY_FORM = {
  label: 'Home',
  fullName: '',
  phone: '',
  address: '',
  area: '',
  city: 'Dhaka',
  postalCode: '',
  isDefault: false,
}

const CustomerAddresses = () => {
  const dispatch = useDispatch()
  const user = useSelector(selectUser)
  const addresses = useSelector(selectUserAddresses)
  const { t } = useTranslation()
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)

  const openAdd = () => {
    setEditingId(null)
    setForm({ ...EMPTY_FORM, fullName: user?.name || '', phone: user?.phone || '' })
    setModalOpen(true)
  }

  const openEdit = (addr) => {
    setEditingId(addr.id)
    setForm({ ...EMPTY_FORM, ...addr })
    setModalOpen(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.fullName.trim() || !form.phone.trim() || !form.address.trim() || !form.city.trim()) {
      toast.error(t('fillRequiredAddress'))
      return
    }
    if (editingId) {
      dispatch(updateAddress({ ...form, id: editingId }))
      toast.success(t('addressUpdated'))
    } else {
      dispatch(addAddress(form))
      toast.success(t('newAddressSaved'))
    }
    setModalOpen(false)
  }

  return (
    <SectionCard
      title={t('savedAddressesTitle')}
      subtitle={t('savedAddressesSub')}
      action={
        <button type="button" onClick={openAdd} className="btn-primary px-5 py-2 text-xs sm:text-sm">
          <FaPlus /> {t('addAddress')}
        </button>
      }
    >
      {addresses.length === 0 ? (
        <EmptyState
          icon={FaMapMarkerAlt}
          title={t('noSavedAddresses')}
          description={t('saveAddressDesc')}
          action={
            <button type="button" onClick={openAdd} className="btn-primary px-6 py-2.5 text-sm">
              {t('addFirstAddress')}
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className={`rounded-xl p-5 border transition-all font-pop ${
                addr.isDefault ? 'border-primary bg-primary/[0.03]' : 'border-gray-200 bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gry text-primary text-xs font-bold">
                  <FaMapMarkerAlt size={11} /> {addr.label || t('savedAddressesTitle')}
                </span>
                {addr.isDefault ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                    <FaCheckCircle /> {t('defaultBadge')}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      dispatch(setDefaultAddress(addr.id))
                      toast.success(t('defaultAddressUpdated'))
                    }}
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    {t('setDefault')}
                  </button>
                )}
              </div>

              <p className="font-semibold text-sm text-gray-900">{addr.fullName}</p>
              <p className="text-xs text-gray-500 mt-0.5">{addr.phone}</p>
              <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                {addr.address}
                <br />
                {addr.area ? `${addr.area}, ` : ''}{addr.city}
                {addr.postalCode ? ` - ${addr.postalCode}` : ''}
              </p>

              <div className="flex items-center gap-3 mt-4 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => openEdit(addr)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                >
                  <FaEdit /> {t('editBtn')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    dispatch(deleteAddress(addr.id))
                    toast.info(t('addressDeleted'))
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-500 hover:underline"
                >
                  <FaTrash /> {t('deleteBtn')}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? t('editAddressTitle') : t('addNewAddressTitle')}
      >
        <form onSubmit={handleSubmit} className="space-y-4 font-pop">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">{t('labelHomeOffice')}</label>
              <input
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
                className="fromInput"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">{t('fullName')} *</label>
              <input
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="fromInput"
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">{t('phoneNumber')} *</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+880 17XX-XXXXXX"
              className="fromInput"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">{t('streetAddress')} *</label>
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder={t('streetAddress')}
              className="fromInput"
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">{t('areaOptional')}</label>
              <input
                value={form.area}
                onChange={(e) => setForm({ ...form, area: e.target.value })}
                className="fromInput"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">{t('city')} *</label>
              <input
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="fromInput"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">{t('postalCode')}</label>
              <input
                value={form.postalCode}
                onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                className="fromInput"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
              className="accent-primary"
            />
            {t('setAsDefaultShipping')}
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-5 py-2.5 rounded-full border border-gray-300 text-sm font-semibold text-gray-600"
            >
              {t('cancel')}
            </button>
            <button type="submit" className="btn-primary px-6 py-2.5 text-sm">
              {t('saveAddress')}
            </button>
          </div>
        </form>
      </Modal>
    </SectionCard>
  )
}

export default CustomerAddresses
