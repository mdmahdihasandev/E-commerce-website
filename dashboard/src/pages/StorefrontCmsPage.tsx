import React, { useState } from 'react'
import { Plus, Trash2, ArrowUp, ArrowDown, Save, Edit3, X } from 'lucide-react'
import { useAdmin } from '../context/AdminContext'
import { ImageWithFallback } from '../components/common/ImageWithFallback'
import { ImagePickerField } from '../components/common/ImagePickerField'
import type { HeroBanner, PromoBannerConfig, Testimonial, TrustFeature } from '../types/admin'

type CmsTab = 'hero' | 'promo' | 'trust' | 'testimonials'

export const StorefrontCmsPage: React.FC = () => {
  const {
    canEdit,
    banners,
    promoBanner,
    trustFeatures,
    testimonials,
    saveBanners,
    savePromoBanner,
    saveTrustFeatures,
    saveTestimonials,
  } = useAdmin()

  const canEditSection = canEdit('storefront')

  const [tab, setTab] = useState<CmsTab>('hero')
  const [editingBanner, setEditingBanner] = useState<{ banner: HeroBanner; isNew: boolean } | null>(null)
  const [promoDraft, setPromoDraft] = useState<PromoBannerConfig>(promoBanner)
  const [trustDraft, setTrustDraft] = useState<TrustFeature[]>(trustFeatures)
  const [testimonialDraft, setTestimonialDraft] = useState<Testimonial[]>(testimonials)
  const [saving, setSaving] = useState(false)

  const openNewBanner = () => {
    setEditingBanner({
      isNew: true,
      banner: {
        id: `bnr-${Date.now()}`,
        placement: 'hero',
        eyebrow: 'New Drop',
        title: 'Discover',
        highlight: 'Next-Gen Gear',
        subtitle: 'Genuine gadgets and accessories delivered fast across Bangladesh.',
        ctaLabel: 'Shop Now',
        ctaTo: '/shop',
        secondaryLabel: 'View Deals',
        secondaryTo: '/shop?sale=true',
        image: '',
        active: true,
      },
    })
  }

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingBanner) return
    setSaving(true)
    try {
      const next = editingBanner.isNew
        ? [...banners, editingBanner.banner]
        : banners.map((b) => (b.id === editingBanner.banner.id ? editingBanner.banner : b))
      await saveBanners(next)
      setEditingBanner(null)
    } finally {
      setSaving(false)
    }
  }

  const moveBanner = async (index: number, dir: -1 | 1) => {
    const target = index + dir
    if (target < 0 || target >= banners.length) return
    const copy = [...banners]
    const [moved] = copy.splice(index, 1)
    copy.splice(target, 0, moved)
    await saveBanners(copy, '/reorder')
  }

  const toggleBannerActive = async (id: string) => {
    const next = banners.map((b) => (b.id === id ? { ...b, active: !b.active } : b))
    await saveBanners(next)
  }

  const removeBanner = async (id: string) => {
    await saveBanners(banners.filter((b) => b.id !== id))
  }

  const handleSavePromo = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await savePromoBanner(promoDraft)
    } finally {
      setSaving(false)
    }
  }

  const handleSaveTrust = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await saveTrustFeatures(trustDraft)
    } finally {
      setSaving(false)
    }
  }

  const handleSaveTestimonials = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await saveTestimonials(testimonialDraft)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Homepage Banners & Merchandising</h2>
          <p className="text-xs text-slate-500">
            Manage Hero Slider slides, Deal of the Week countdown banner, Trust Strip, and Customer Testimonials.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          {(
            [
              { id: 'hero', label: `Hero Slider (${banners.length})` },
              { id: 'promo', label: 'Promo Deal Banner' },
              { id: 'trust', label: 'Trust Features' },
              { id: 'testimonials', label: `Testimonials (${testimonialDraft.length})` },
            ] as Array<{ id: CmsTab; label: string }>
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                tab === item.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Hero Slider Tab */}
      {tab === 'hero' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button type="button" disabled={!canEditSection} onClick={openNewBanner} className="btn-primary text-xs">
              <Plus className="w-4 h-4" />
              <span>Add Hero Slide</span>
            </button>
          </div>

          <div className="space-y-3">
            {banners.map((b, idx) => (
              <div
                key={b.id}
                className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <ImageWithFallback
                    src={b.image}
                    alt={b.title}
                    className="w-20 h-20 rounded-xl object-contain bg-brand/5 border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-500">
                      Slide #{idx + 1} · {b.eyebrow} · {b.active ? 'Active' : 'Hidden'}
                    </p>
                    <h3 className="text-base font-bold text-slate-900 mt-0.5">
                      {b.title} <span className="text-brand">{b.highlight}</span>
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2 max-w-xl">{b.subtitle}</p>
                    <p className="text-[11px] font-mono text-slate-400 mt-1.5">
                      Primary: [{b.ctaLabel} → {b.ctaTo}] · Secondary: [{b.secondaryLabel} → {b.secondaryTo}]
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0 || !canEditSection}
                    onClick={() => moveBanner(idx, -1)}
                    className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                    aria-label="Move slide up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === banners.length - 1 || !canEditSection}
                    onClick={() => moveBanner(idx, 1)}
                    className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                    aria-label="Move slide down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={!canEditSection}
                    onClick={() => toggleBannerActive(b.id)}
                    className="btn-secondary text-xs px-3 py-1.5"
                  >
                    {b.active ? 'Hide' : 'Activate'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingBanner({ banner: { ...b }, isNew: false })}
                    className="btn-secondary text-xs px-3 py-1.5"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={!canEditSection}
                    onClick={() => removeBanner(b.id)}
                    className="p-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                    aria-label="Delete slide"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Promo Banner Tab */}
      {tab === 'promo' && (
        <form onSubmit={handleSavePromo} className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Weekly Countdown Promo Banner</h3>
              <p className="text-xs text-slate-500">Controls the mid-page countdown promotion section on Home.</p>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={promoDraft.active}
                onChange={(e) => setPromoDraft({ ...promoDraft, active: e.target.checked })}
                className="accent-brand"
              />
              <span>Show Promo Banner</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="label-field">Badge Label</label>
              <input
                value={promoDraft.badge}
                onChange={(e) => setPromoDraft({ ...promoDraft, badge: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Headline Prefix</label>
              <input
                value={promoDraft.headlineBefore}
                onChange={(e) => setPromoDraft({ ...promoDraft, headlineBefore: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Highlighted Text</label>
              <input
                value={promoDraft.headlineHighlight}
                onChange={(e) => setPromoDraft({ ...promoDraft, headlineHighlight: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Headline Suffix</label>
              <input
                value={promoDraft.headlineAfter}
                onChange={(e) => setPromoDraft({ ...promoDraft, headlineAfter: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="label-field">Description</label>
            <textarea
              rows={2}
              value={promoDraft.description}
              onChange={(e) => setPromoDraft({ ...promoDraft, description: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="label-field">Countdown Target Date/Time</label>
              <input
                type="datetime-local"
                value={promoDraft.targetDate}
                onChange={(e) => setPromoDraft({ ...promoDraft, targetDate: e.target.value })}
                className="input-field font-mono text-xs"
              />
            </div>
            <div>
              <label className="label-field">CTA Button Label</label>
              <input
                value={promoDraft.ctaLabel}
                onChange={(e) => setPromoDraft({ ...promoDraft, ctaLabel: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">CTA Route</label>
              <input
                value={promoDraft.ctaTo}
                onChange={(e) => setPromoDraft({ ...promoDraft, ctaTo: e.target.value })}
                className="input-field font-mono text-xs"
              />
            </div>
            <div>
              <label className="label-field">Product Image</label>
              <ImagePickerField
                value={promoDraft.image}
                onChange={(image) => setPromoDraft({ ...promoDraft, image })}
              />
            </div>
          </div>

          <div className="flex justify-end pt-3 border-t border-slate-200">
            <button type="submit" disabled={saving || !canEditSection} className="btn-primary text-xs">
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : 'Save Promo Banner'}
            </button>
          </div>
        </form>
      )}

      {/* Trust Features Tab */}
      {tab === 'trust' && (
        <form onSubmit={handleSaveTrust} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {trustDraft.map((item, idx) => (
              <div key={item.id} className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">Trust Feature #{idx + 1}</span>
                  <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.active}
                      onChange={(e) =>
                        setTrustDraft((prev) =>
                          prev.map((f) => (f.id === item.id ? { ...f, active: e.target.checked } : f))
                        )
                      }
                      className="accent-brand"
                    />
                    Visible
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="label-field">Title (EN)</label>
                    <input
                      value={item.title}
                      onChange={(e) =>
                        setTrustDraft((prev) =>
                          prev.map((f) => (f.id === item.id ? { ...f, title: e.target.value } : f))
                        )
                      }
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-field">Title (BN)</label>
                    <input
                      value={item.titleBn || ''}
                      onChange={(e) =>
                        setTrustDraft((prev) =>
                          prev.map((f) => (f.id === item.id ? { ...f, titleBn: e.target.value } : f))
                        )
                      }
                      className="input-field"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="label-field">Subtitle (EN)</label>
                    <input
                      value={item.description}
                      onChange={(e) =>
                        setTrustDraft((prev) =>
                          prev.map((f) => (f.id === item.id ? { ...f, description: e.target.value } : f))
                        )
                      }
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-field">Subtitle (BN)</label>
                    <input
                      value={item.descriptionBn || ''}
                      onChange={(e) =>
                        setTrustDraft((prev) =>
                          prev.map((f) => (f.id === item.id ? { ...f, descriptionBn: e.target.value } : f))
                        )
                      }
                      className="input-field"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={saving || !canEditSection} className="btn-primary text-xs">
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : 'Save Trust Strip'}
            </button>
          </div>
        </form>
      )}

      {/* Testimonials Tab */}
      {tab === 'testimonials' && (
        <form onSubmit={handleSaveTestimonials} className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-xs text-slate-500">Customer quotes shown on the Homepage Testimonials carousel.</p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={!canEditSection}
                onClick={() =>
                  setTestimonialDraft((prev) => [
                    ...prev,
                    {
                      id: `test-${Date.now()}`,
                      name: 'New Customer',
                      role: 'Dhaka',
                      initials: 'NC',
                      rating: 5,
                      text: '',
                      active: true,
                    },
                  ])
                }
                className="btn-secondary text-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Testimonial
              </button>
              <button type="submit" disabled={saving || !canEditSection} className="btn-primary text-xs">
                <Save className="w-3.5 h-3.5" />
                {saving ? 'Saving...' : 'Save Testimonials'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {testimonialDraft.map((item) => (
              <div key={item.id} className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.active}
                      onChange={(e) =>
                        setTestimonialDraft((prev) =>
                          prev.map((t) => (t.id === item.id ? { ...t, active: e.target.checked } : t))
                        )
                      }
                      className="accent-brand"
                    />
                    Show on Homepage
                  </label>
                  <button
                    type="button"
                    disabled={!canEditSection}
                    onClick={() => setTestimonialDraft((prev) => prev.filter((t) => t.id !== item.id))}
                    className="text-xs text-red-600 hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="label-field">Customer Name</label>
                    <input
                      value={item.name}
                      onChange={(e) =>
                        setTestimonialDraft((prev) =>
                          prev.map((t) => (t.id === item.id ? { ...t, name: e.target.value } : t))
                        )
                      }
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-field">City / Role</label>
                    <input
                      value={item.role}
                      onChange={(e) =>
                        setTestimonialDraft((prev) =>
                          prev.map((t) => (t.id === item.id ? { ...t, role: e.target.value } : t))
                        )
                      }
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-field">Initials</label>
                    <input
                      maxLength={3}
                      value={item.initials}
                      onChange={(e) =>
                        setTestimonialDraft((prev) =>
                          prev.map((t) => (t.id === item.id ? { ...t, initials: e.target.value.toUpperCase() } : t))
                        )
                      }
                      className="input-field font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="label-field">Quote Text</label>
                  <textarea
                    rows={3}
                    value={item.text}
                    onChange={(e) =>
                      setTestimonialDraft((prev) =>
                        prev.map((t) => (t.id === item.id ? { ...t, text: e.target.value } : t))
                      )
                    }
                    className="input-field"
                  />
                </div>
              </div>
            ))}
          </div>
        </form>
      )}

      {/* Hero Slide Modal */}
      {editingBanner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                {editingBanner.isNew ? 'Add Hero Banner Slide' : 'Edit Hero Banner Slide'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingBanner(null)}
                className="p-1 text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveBanner} className="flex-1 overflow-y-auto p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="label-field">Eyebrow Tag</label>
                  <input
                    required
                    value={editingBanner.banner.eyebrow}
                    onChange={(e) =>
                      setEditingBanner({ ...editingBanner, banner: { ...editingBanner.banner, eyebrow: e.target.value } })
                    }
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">Headline Title</label>
                  <input
                    required
                    value={editingBanner.banner.title}
                    onChange={(e) =>
                      setEditingBanner({ ...editingBanner, banner: { ...editingBanner.banner, title: e.target.value } })
                    }
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">Accent Highlight</label>
                  <input
                    required
                    value={editingBanner.banner.highlight}
                    onChange={(e) =>
                      setEditingBanner({ ...editingBanner, banner: { ...editingBanner.banner, highlight: e.target.value } })
                    }
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="label-field">Subtitle</label>
                <textarea
                  rows={2}
                  value={editingBanner.banner.subtitle}
                  onChange={(e) =>
                    setEditingBanner({ ...editingBanner, banner: { ...editingBanner.banner, subtitle: e.target.value } })
                  }
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-field">Primary CTA Label</label>
                  <input
                    value={editingBanner.banner.ctaLabel}
                    onChange={(e) =>
                      setEditingBanner({ ...editingBanner, banner: { ...editingBanner.banner, ctaLabel: e.target.value } })
                    }
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">Primary CTA Route</label>
                  <input
                    value={editingBanner.banner.ctaTo}
                    onChange={(e) =>
                      setEditingBanner({ ...editingBanner, banner: { ...editingBanner.banner, ctaTo: e.target.value } })
                    }
                    className="input-field font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="label-field">Secondary CTA Label</label>
                  <input
                    value={editingBanner.banner.secondaryLabel}
                    onChange={(e) =>
                      setEditingBanner({
                        ...editingBanner,
                        banner: { ...editingBanner.banner, secondaryLabel: e.target.value },
                      })
                    }
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">Secondary CTA Route</label>
                  <input
                    value={editingBanner.banner.secondaryTo}
                    onChange={(e) =>
                      setEditingBanner({ ...editingBanner, banner: { ...editingBanner.banner, secondaryTo: e.target.value } })
                    }
                    className="input-field font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="label-field">Banner Image</label>
                <ImagePickerField
                  value={editingBanner.banner.image}
                  onChange={(image) =>
                    setEditingBanner({ ...editingBanner, banner: { ...editingBanner.banner, image } })
                  }
                />
              </div>

              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingBanner.banner.active}
                  onChange={(e) =>
                    setEditingBanner({ ...editingBanner, banner: { ...editingBanner.banner, active: e.target.checked } })
                  }
                  className="accent-brand"
                />
                <span>Active on Storefront Slider</span>
              </label>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button type="button" onClick={() => setEditingBanner(null)} className="btn-secondary text-xs">
                  Cancel
                </button>
                <button type="submit" disabled={saving || !canEditSection} className="btn-primary text-xs">
                  {saving ? 'Saving...' : 'Save Slide'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
