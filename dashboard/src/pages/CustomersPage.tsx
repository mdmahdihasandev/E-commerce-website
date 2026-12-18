import React, { useMemo, useState } from 'react'
import { Search, Users, ShieldCheck, ShieldOff, MapPin } from 'lucide-react'
import { useAdmin } from '../context/AdminContext'
import { formatBDT, formatShortDate } from '../utils/format'
import type { Customer } from '../types/admin'

export const CustomersPage: React.FC = () => {
  const { canEdit, customers, orders, updateCustomerStatus } = useAdmin()
  const canEditSection = canEdit('customers')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'blocked'>('all')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const customerMetrics = useMemo(() => {
    const map: Record<string, { orderCount: number; totalSpent: number }> = {}
    orders.forEach((o) => {
      if (o.status === 'Cancelled') return
      const key = o.userId || o.customerEmail?.toLowerCase()
      if (!key) return
      if (!map[key]) map[key] = { orderCount: 0, totalSpent: 0 }
      map[key].orderCount += 1
      map[key].totalSpent += Number(o.total || 0)
    })
    return map
  }, [orders])

  const getStats = (c: Customer) => {
    const byId = customerMetrics[c.id]
    const byEmail = customerMetrics[c.email.toLowerCase()]
    return {
      orderCount: (byId?.orderCount || 0) || (byEmail?.orderCount || 0),
      totalSpent: (byId?.totalSpent || 0) || (byEmail?.totalSpent || 0),
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return customers
      .filter((c) => (statusFilter === 'all' ? true : c.status === statusFilter))
      .filter((c) => {
        if (!q) return true
        return (
          c.name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q)
        )
      })
  }, [customers, statusFilter, search])

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Customers ({customers.length})</h2>
          <p className="text-xs text-slate-500">
            View registered customer accounts, lifetime order spend, saved addresses, and access status.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, or phone..."
            className="input-field pl-9"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          {(['all', 'active', 'blocked'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md capitalize cursor-pointer ${
                statusFilter === st ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-800">No customers found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Phone</th>
                  <th className="py-3 px-4">Joined</th>
                  <th className="py-3 px-4 text-right">Orders</th>
                  <th className="py-3 px-4 text-right">Total Spent</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((c) => {
                  const stats = getStats(c)
                  const isExpanded = expandedId === c.id
                  return (
                    <React.Fragment key={c.id}>
                      <tr className="hover:bg-slate-50/70">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900">{c.name}</div>
                          <div className="text-xs text-slate-500">{c.email}</div>
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-slate-700">{c.phone || '—'}</td>
                        <td className="py-3 px-4 font-mono text-xs text-slate-600">{formatShortDate(c.joinedAt)}</td>
                        <td className="py-3 px-4 text-right font-mono font-semibold text-slate-900 tabular-nums">
                          {stats.orderCount}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 tabular-nums">
                          {formatBDT(stats.totalSpent)}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-xs font-semibold ${
                              c.status === 'active'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : 'bg-red-50 text-red-700 border-red-200'
                            }`}
                          >
                            {c.status === 'active' ? (
                              <ShieldCheck className="w-3.5 h-3.5" />
                            ) : (
                              <ShieldOff className="w-3.5 h-3.5" />
                            )}
                            {c.status === 'active' ? 'Active' : 'Suspended'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setExpandedId(isExpanded ? null : c.id)}
                              className="btn-secondary text-xs px-2.5 py-1.5"
                            >
                              <MapPin className="w-3.5 h-3.5" />
                              Addresses ({c.addresses?.length || 0})
                            </button>
                            <button
                              type="button"
                              disabled={!canEditSection}
                              onClick={() =>
                                updateCustomerStatus(c.id, c.status === 'active' ? 'blocked' : 'active')
                              }
                              className="btn-secondary text-xs px-2.5 py-1.5"
                            >
                              {c.status === 'active' ? 'Suspend' : 'Activate'}
                            </button>
                          </div>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr className="bg-slate-50">
                          <td colSpan={7} className="p-4">
                            {c.addresses && c.addresses.length > 0 ? (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {c.addresses.map((addr) => (
                                  <div key={addr.id} className="rounded-lg border border-slate-200 bg-white p-3 text-xs">
                                    <p className="font-bold text-slate-900">
                                      {addr.label} {addr.isDefault ? '· Default' : ''}
                                    </p>
                                    <p className="text-slate-600 mt-1">
                                      {addr.address}, {addr.area ? `${addr.area}, ` : ''}{addr.city} {addr.postalCode || ''}
                                    </p>
                                    <p className="text-slate-500 font-mono mt-1">{addr.phone}</p>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-xs text-slate-500">No saved delivery addresses.</p>
                            )}
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
