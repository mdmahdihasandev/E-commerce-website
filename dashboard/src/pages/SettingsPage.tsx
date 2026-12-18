import React, { useState } from 'react'
import { Save, Server, Download, RotateCcw, Wifi } from 'lucide-react'
import { useAdmin } from '../context/AdminContext'
import { testBackendConnection } from '../services/apiClient'
import type { BackendConfig, StoreSettings } from '../types/admin'

type SettingsTab = 'general' | 'contact' | 'shipping' | 'api'

const BACKEND_ENDPOINTS = [
  { method: 'PATCH', path: '/admin/orders/:id', purpose: 'Update order status, paymentStatus, trackingNumber, timeline note' },
  { method: 'POST', path: '/admin/products', purpose: 'Create a new product in catalog' },
  { method: 'PATCH', path: '/admin/products/:id', purpose: 'Update product price, stock, details, sale flag' },
  { method: 'DELETE', path: '/admin/products/:id', purpose: 'Delete a product' },
  { method: 'POST / PUT', path: '/admin/categories', purpose: 'Create or update category metadata' },
  { method: 'PUT', path: '/admin/collections', purpose: 'Save homepage featured collection cards' },
  { method: 'PUT', path: '/admin/banners', purpose: 'Save hero slider banners & order' },
  { method: 'PUT', path: '/admin/promo-banner', purpose: 'Update weekly countdown promo banner' },
  { method: 'PUT', path: '/admin/trust-features', purpose: 'Update 4 trust strip cards on Home' },
  { method: 'PUT', path: '/admin/testimonials', purpose: 'Save customer testimonials list' },
  { method: 'POST / PATCH', path: '/admin/coupons', purpose: 'Create or update promo coupon rules' },
  { method: 'PATCH', path: '/admin/reviews/:id', purpose: 'Approve or reject product review' },
  { method: 'PATCH', path: '/admin/questions/:id', purpose: 'Publish official answer to customer Q&A' },
  { method: 'POST / PUT', path: '/admin/blogs', purpose: 'Publish or update blog article' },
  { method: 'PUT', path: '/admin/faqs', purpose: 'Update FAQ items' },
  { method: 'PUT', path: '/admin/pages/:slug', purpose: 'Update About Us, Privacy Policy, Terms, Return Policy' },
  { method: 'PATCH', path: '/admin/customers/:id/status', purpose: 'Activate or suspend customer account' },
  { method: 'PUT', path: '/admin/settings', purpose: 'Update brand, contact, social, shipping, and payment settings' },
]

export const SettingsPage: React.FC = () => {
  const {
    canEdit,
    settings,
    backendConfig,
    saveSettings,
    updateBackendConfig,
    resetDemoData,
    notify,
    orders,
    products,
    categories,
    banners,
    coupons,
  } = useAdmin()

  const canEditSection = canEdit('settings')

  const [tab, setTab] = useState<SettingsTab>('general')
  const [draft, setDraft] = useState<StoreSettings>(settings)
  const [apiDraft, setApiDraft] = useState<BackendConfig>(backendConfig)
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null)

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await saveSettings({
        ...draft,
        freeShippingThreshold: Number(draft.freeShippingThreshold) || 0,
        flatShippingRate: Number(draft.flatShippingRate) || 0,
        outsideDhakaRate: Number(draft.outsideDhakaRate) || 0,
        taxRate: Number(draft.taxRate) || 0,
        bdtToUsdRate: Number(draft.bdtToUsdRate) || 119.5,
      })
    } finally {
      setSaving(false)
    }
  }

  const handleSaveApiConfig = (e: React.FormEvent) => {
    e.preventDefault()
    updateBackendConfig(apiDraft)
  }

  const handleTestConnection = async () => {
    setTesting(true)
    setTestResult(null)
    try {
      const res = await testBackendConnection(apiDraft.apiBaseUrl, apiDraft.authToken)
      setTestResult({ ok: res.ok, message: res.message })
    } finally {
      setTesting(false)
    }
  }

  const exportSnapshot = () => {
    const snapshot = {
      exportedAt: new Date().toISOString(),
      settings: draft,
      categories,
      products,
      banners,
      coupons,
      orders,
    }
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `fungearbd-store-snapshot-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    notify('info', 'Snapshot exported', 'Full store JSON downloaded.')
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Storefront Settings & Backend Sync</h2>
          <p className="text-xs text-slate-500">
            Configure site identity, contact info, shipping fees, payment gateways, and backend REST API connection.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          {(
            [
              { id: 'general', label: 'Branding & General' },
              { id: 'contact', label: 'Contact & Social' },
              { id: 'shipping', label: 'Shipping & Payments' },
              { id: 'api', label: 'Backend API Sync' },
            ] as Array<{ id: SettingsTab; label: string }>
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap ${
                tab === t.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab !== 'api' ? (
        <form onSubmit={handleSaveSettings} className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
          {tab === 'general' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="label-field">Store Name</label>
                  <input
                    value={draft.name}
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">Legal Entity Name</label>
                  <input
                    value={draft.legalName}
                    onChange={(e) => setDraft({ ...draft, legalName: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">Logo Prefix</label>
                  <input
                    value={draft.logoText}
                    onChange={(e) => setDraft({ ...draft, logoText: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">Logo Accent</label>
                  <input
                    value={draft.logoTextAccent}
                    onChange={(e) => setDraft({ ...draft, logoTextAccent: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-field">Tagline</label>
                  <input
                    value={draft.tagline}
                    onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">Site URL</label>
                  <input
                    value={draft.siteUrl}
                    onChange={(e) => setDraft({ ...draft, siteUrl: e.target.value })}
                    className="input-field font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="label-field">Short Store Description (Footer & Meta)</label>
                <textarea
                  rows={2}
                  value={draft.shortDescription}
                  onChange={(e) => setDraft({ ...draft, shortDescription: e.target.value })}
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="label-field">Top Announcement Bar Text</label>
                  <input
                    value={draft.announcementBar}
                    onChange={(e) => setDraft({ ...draft, announcementBar: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">BDT to USD Rate</label>
                  <input
                    type="number"
                    step="0.1"
                    value={draft.bdtToUsdRate}
                    onChange={(e) => setDraft({ ...draft, bdtToUsdRate: Number(e.target.value) })}
                    className="input-field font-mono"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-2">
                <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.announcementActive}
                    onChange={(e) => setDraft({ ...draft, announcementActive: e.target.checked })}
                    className="accent-brand"
                  />
                  <span>Show Announcement Bar</span>
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-medium text-red-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.maintenanceMode}
                    onChange={(e) => setDraft({ ...draft, maintenanceMode: e.target.checked })}
                    className="accent-red-600"
                  />
                  <span>Enable Storefront Maintenance Mode</span>
                </label>
              </div>
            </div>
          )}

          {tab === 'contact' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="label-field">Support Phone</label>
                  <input
                    value={draft.contactPhone}
                    onChange={(e) => setDraft({ ...draft, contactPhone: e.target.value })}
                    className="input-field font-mono"
                  />
                </div>
                <div>
                  <label className="label-field">Support Email</label>
                  <input
                    type="email"
                    value={draft.contactEmail}
                    onChange={(e) => setDraft({ ...draft, contactEmail: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">WhatsApp Number (digits only)</label>
                  <input
                    value={draft.whatsappNumber}
                    onChange={(e) => setDraft({ ...draft, whatsappNumber: e.target.value })}
                    className="input-field font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-field">Store Address</label>
                  <input
                    value={draft.contactAddress}
                    onChange={(e) => setDraft({ ...draft, contactAddress: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">Business Hours</label>
                  <input
                    value={draft.contactHours}
                    onChange={(e) => setDraft({ ...draft, contactHours: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="label-field">Default WhatsApp Pre-filled Message</label>
                <input
                  value={draft.whatsappDefaultMessage}
                  onChange={(e) => setDraft({ ...draft, whatsappDefaultMessage: e.target.value })}
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-field">Facebook URL</label>
                  <input
                    value={draft.facebook}
                    onChange={(e) => setDraft({ ...draft, facebook: e.target.value })}
                    className="input-field font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="label-field">Instagram URL</label>
                  <input
                    value={draft.instagram}
                    onChange={(e) => setDraft({ ...draft, instagram: e.target.value })}
                    className="input-field font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="label-field">YouTube URL</label>
                  <input
                    value={draft.youtube}
                    onChange={(e) => setDraft({ ...draft, youtube: e.target.value })}
                    className="input-field font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="label-field">TikTok URL</label>
                  <input
                    value={draft.tiktok}
                    onChange={(e) => setDraft({ ...draft, tiktok: e.target.value })}
                    className="input-field font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="label-field">Google Maps Embed URL</label>
                <input
                  value={draft.mapEmbedUrl}
                  onChange={(e) => setDraft({ ...draft, mapEmbedUrl: e.target.value })}
                  className="input-field font-mono text-xs"
                />
              </div>
            </div>
          )}

          {tab === 'shipping' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="label-field">Free Shipping Threshold (BDT)</label>
                  <input
                    type="number"
                    min={0}
                    value={draft.freeShippingThreshold}
                    onChange={(e) => setDraft({ ...draft, freeShippingThreshold: Number(e.target.value) })}
                    className="input-field font-mono"
                  />
                </div>
                <div>
                  <label className="label-field">Inside Dhaka Rate (BDT)</label>
                  <input
                    type="number"
                    min={0}
                    value={draft.flatShippingRate}
                    onChange={(e) => setDraft({ ...draft, flatShippingRate: Number(e.target.value) })}
                    className="input-field font-mono"
                  />
                </div>
                <div>
                  <label className="label-field">Outside Dhaka Rate (BDT)</label>
                  <input
                    type="number"
                    min={0}
                    value={draft.outsideDhakaRate}
                    onChange={(e) => setDraft({ ...draft, outsideDhakaRate: Number(e.target.value) })}
                    className="input-field font-mono"
                  />
                </div>
                <div>
                  <label className="label-field">Tax / VAT (%)</label>
                  <input
                    type="number"
                    min={0}
                    step="0.5"
                    value={draft.taxRate}
                    onChange={(e) => setDraft({ ...draft, taxRate: Number(e.target.value) })}
                    className="input-field font-mono"
                  />
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-3">Checkout Payment Gateways</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {draft.paymentMethods.map((pm) => (
                    <div key={pm.id} className="rounded-xl border border-slate-200 p-4 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-900">{pm.name}</span>
                        <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={pm.enabled}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                paymentMethods: draft.paymentMethods.map((item) =>
                                  item.id === pm.id ? { ...item, enabled: e.target.checked } : item
                                ),
                              })
                            }
                            className="accent-brand"
                          />
                          Enabled
                        </label>
                      </div>
                      <input
                        value={pm.note}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            paymentMethods: draft.paymentMethods.map((item) =>
                              item.id === pm.id ? { ...item, note: e.target.value } : item
                            ),
                          })
                        }
                        placeholder="Checkout note shown to customer"
                        className="input-field text-xs"
                      />
                      {(pm.id === 'bkash' || pm.id === 'nagad' || pm.id === 'bank') && (
                        <textarea
                          value={pm.accountHint || ''}
                          onChange={(e) => setDraft({
                            ...draft,
                            paymentMethods: draft.paymentMethods.map((item) =>
                              item.id === pm.id ? { ...item, accountHint: e.target.value } : item
                            ),
                          })}
                          placeholder="Payment account details shown at checkout"
                          rows={pm.id === 'bank' ? 5 : 1}
                          className="input-field text-xs"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end pt-4 border-t border-slate-200">
            <button type="submit" disabled={saving || !canEditSection} className="btn-primary text-xs px-5 py-2.5">
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-6">
          <form onSubmit={handleSaveApiConfig} className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
              <div className="flex items-center gap-2.5">
                <Server className="w-5 h-5 text-brand" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Backend API Connection</h3>
                  <p className="text-xs text-slate-500">
                    Connect this dashboard frontend to your custom backend server when ready.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button type="button" onClick={exportSnapshot} className="btn-secondary text-xs">
                  <Download className="w-3.5 h-3.5" />
                  Export JSON
                </button>
                <button type="button" disabled={!canEditSection} onClick={resetDemoData} className="btn-danger text-xs">
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Demo Data
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="label-field">Sync Mode</label>
                <select
                  value={apiDraft.mode}
                  onChange={(e) => setApiDraft({ ...apiDraft, mode: e.target.value as 'demo' | 'api' })}
                  className="input-field"
                >
                  <option value="demo">Local Sync (localStorage + Payload Log)</option>
                  <option value="api">Live Backend REST API</option>
                </select>
              </div>
              <div>
                <label className="label-field">Backend API Base URL</label>
                <input
                  value={apiDraft.apiBaseUrl}
                  onChange={(e) => setApiDraft({ ...apiDraft, apiBaseUrl: e.target.value })}
                  placeholder="http://localhost:5000/api"
                  className="input-field font-mono text-xs"
                />
              </div>
              <div>
                <label className="label-field">Storefront Base URL</label>
                <input
                  value={apiDraft.storefrontUrl}
                  onChange={(e) => setApiDraft({ ...apiDraft, storefrontUrl: e.target.value })}
                  placeholder="http://localhost:5173"
                  className="input-field font-mono text-xs"
                />
              </div>
            </div>

            <div>
              <label className="label-field">Admin Bearer Token (optional Authorization header)</label>
              <input
                type="password"
                value={apiDraft.authToken}
                onChange={(e) => setApiDraft({ ...apiDraft, authToken: e.target.value })}
                placeholder="eyJhbGciOiJIUzI1NiIs..."
                className="input-field font-mono text-xs"
              />
            </div>

            {testResult && (
              <div
                className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${
                  testResult.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-amber-50 border-amber-200 text-amber-800'
                }`}
              >
                {testResult.message}
              </div>
            )}

            <div className="flex flex-wrap justify-between items-center gap-3 pt-3 border-t border-slate-200">
              <button
                type="button"
                disabled={testing || !canEditSection}
                onClick={handleTestConnection}
                className="btn-secondary text-xs"
              >
                <Wifi className="w-3.5 h-3.5" />
                {testing ? 'Testing /health...' : 'Test Backend /health'}
              </button>
              <button type="submit" disabled={!canEditSection} className="btn-primary text-xs">
                <Save className="w-3.5 h-3.5" />
                Save API Configuration
              </button>
            </div>
          </form>

          {/* Backend Endpoint Reference Table */}
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <h3 className="text-sm font-bold text-slate-900">Backend REST Endpoints Expected by Dashboard</h3>
              <p className="text-xs text-slate-500">
                Implement these routes in your backend server. Open "API Payloads" in the top bar to inspect exact JSON bodies.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600">
                    <th className="py-2.5 px-4">Method</th>
                    <th className="py-2.5 px-4">Endpoint</th>
                    <th className="py-2.5 px-4">Purpose</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {BACKEND_ENDPOINTS.map((ep) => (
                    <tr key={ep.path} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-4 font-mono font-bold text-brand whitespace-nowrap">{ep.method}</td>
                      <td className="py-2.5 px-4 font-mono text-slate-800 whitespace-nowrap">{ep.path}</td>
                      <td className="py-2.5 px-4 text-slate-600">{ep.purpose}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
