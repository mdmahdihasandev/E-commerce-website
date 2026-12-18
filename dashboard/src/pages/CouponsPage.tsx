import React, { useState } from 'react'
import { Plus, Edit3, Trash2, X, TicketPercent } from 'lucide-react'
import { useAdmin } from '../context/AdminContext'
import { formatBDT } from '../utils/format'
import type { Coupon } from '../types/admin'

export const CouponsPage: React.FC = () => {
  const { coupons, saveCoupon, deleteCoupon, canEdit } = useAdmin()
  const canEditSection = canEdit('coupons')
  const [editing, setEditing] = useState<{ coupon: Coupon; isNew: boolean } | null>(null)
  const [saving, setSaving] = useState(false)

  const openNew = () => {
    setEditing({
      isNew: true,
      coupon: {
        id: `cpn-${Date.now()}`,
        code: '',
        type: 'percent',
        value: 10,
        minOrder: 1000,
        maxUses: 100,
        usedCount: 0,
        expiresAt: '2027-12-31',
        active: true,
        description: '',
      },
    })
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing) return
    setSaving(true)
    try {
      await saveCoupon(
        {
          ...editing.coupon,
          code: editing.coupon.code.trim().toUpperCase(),
          value: Number(editing.coupon.value) || 0,
          minOrder: Number(editing.coupon.minOrder) || 0,
          maxUses: Number(editing.coupon.maxUses) || 0,
        },
        editing.isNew
      )
      setEditing(null)
    } finally {
      setSaving(false)
    }
  }

  const toggleActive = async (c: Coupon) => {
    await saveCoupon({ ...c, active: !c.active }, false)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Coupons & Promo Codes ({coupons.length})</h2>
          <p className="text-xs text-slate-500">
            Create percentage or fixed BDT discount codes validated during Checkout.
          </p>
        </div>
        <button type="button" onClick={openNew} disabled={!canEditSection} className="btn-primary text-xs">
          <Plus className="w-4 h-4" />
          <span>Create Coupon</span>
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {coupons.length === 0 ? (
          <div className="p-12 text-center">
            <TicketPercent className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-800">No coupons configured</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4">Discount</th>
                  <th className="py-3 px-4">Min Order</th>
                  <th className="py-3 px-4">Usage</th>
                  <th className="py-3 px-4">Expires</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {coupons.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <span className="font-mono font-bold text-brand text-xs">{c.code}</span>
                      <p className="text-[11px] text-slate-500 mt-0.5">{c.description}</p>
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-slate-900 tabular-nums">
                      {c.type === 'percent' ? `${c.value}%` : formatBDT(c.value)}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-700 tabular-nums">
                      {formatBDT(c.minOrder)}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-700 tabular-nums">
                      {c.usedCount} / {c.maxUses || '∞'}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-600">{c.expiresAt}</td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => toggleActive(c)}
                        disabled={!canEditSection}
                        className={`text-xs font-semibold px-2.5 py-1 rounded-md border cursor-pointer ${
                          c.active
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {c.active ? 'Active' : 'Paused'}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditing({ coupon: { ...c }, isNew: false })}
                          disabled={!canEditSection}
                          className="btn-secondary text-xs px-2.5 py-1.5"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCoupon(c.id)}
                          disabled={!canEditSection}
                          className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                          aria-label={`Delete ${c.code}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                {editing.isNew ? 'Create Coupon Code' : 'Edit Coupon Code'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1 text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-field">Coupon Code</label>
                  <input
                    required
                    value={editing.coupon.code}
                    onChange={(e) =>
                      setEditing({ ...editing, coupon: { ...editing.coupon, code: e.target.value.toUpperCase() } })
                    }
                    placeholder="EID2026"
                    className="input-field font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="label-field">Discount Type</label>
                  <select
                    value={editing.coupon.type}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        coupon: { ...editing.coupon, type: e.target.value as 'percent' | 'fixed' },
                      })
                    }
                    className="input-field"
                  >
                    <option value="percent">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (BDT)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="label-field">
                    {editing.coupon.type === 'percent' ? 'Percent (%)' : 'Amount (BDT)'}
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={editing.coupon.value}
                    onChange={(e) =>
                      setEditing({ ...editing, coupon: { ...editing.coupon, value: Number(e.target.value) } })
                    }
                    className="input-field font-mono"
                  />
                </div>
                <div>
                  <label className="label-field">Min Order (BDT)</label>
                  <input
                    type="number"
                    min={0}
                    value={editing.coupon.minOrder}
                    onChange={(e) =>
                      setEditing({ ...editing, coupon: { ...editing.coupon, minOrder: Number(e.target.value) } })
                    }
                    className="input-field font-mono"
                  />
                </div>
                <div>
                  <label className="label-field">Max Uses</label>
                  <input
                    type="number"
                    min={0}
                    value={editing.coupon.maxUses}
                    onChange={(e) =>
                      setEditing({ ...editing, coupon: { ...editing.coupon, maxUses: Number(e.target.value) } })
                    }
                    className="input-field font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="label-field">Expiry Date</label>
                <input
                  type="date"
                  required
                  value={editing.coupon.expiresAt}
                  onChange={(e) =>
                    setEditing({ ...editing, coupon: { ...editing.coupon, expiresAt: e.target.value } })
                  }
                  className="input-field font-mono"
                />
              </div>

              <div>
                <label className="label-field">Description</label>
                <input
                  value={editing.coupon.description}
                  onChange={(e) =>
                    setEditing({ ...editing, coupon: { ...editing.coupon, description: e.target.value } })
                  }
                  className="input-field"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.coupon.active}
                  onChange={(e) =>
                    setEditing({ ...editing, coupon: { ...editing.coupon, active: e.target.checked } })
                  }
                  className="accent-brand"
                />
                <span>Active at Checkout</span>
              </label>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button type="button" onClick={() => setEditing(null)} className="btn-secondary text-xs">
                  Cancel
                </button>
                <button type="submit" disabled={saving || !canEditSection} className="btn-primary text-xs">
                  {saving ? 'Saving...' : 'Save Coupon'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
