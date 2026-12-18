import React, { useEffect, useState } from 'react'
import { Plus, Edit3, Trash2, X, Save } from 'lucide-react'
import { useAdmin } from '../context/AdminContext'
import { slugify } from '../utils/format'
import { ImageWithFallback } from '../components/common/ImageWithFallback'
import { ImagePickerField } from '../components/common/ImagePickerField'
import type { Category, FeaturedCollection } from '../types/admin'

export const CategoriesPage: React.FC = () => {
  const { categories, collections, products, saveCategory, deleteCategory, saveCollections, canEdit } = useAdmin()
  const canEditSection = canEdit('categories')
  const [tab, setTab] = useState<'categories' | 'collections'>('categories')

  const [editingCat, setEditingCat] = useState<{ cat: Category; isNew: boolean } | null>(null)
  const [collectionDrafts, setCollectionDrafts] = useState<FeaturedCollection[]>(collections)
  const [saving, setSaving] = useState(false)

  useEffect(() => setCollectionDrafts(collections), [collections])

  const openNewCat = () => {
    setEditingCat({
      isNew: true,
      cat: {
        slug: '',
        name: '',
        nameBn: '',
        image: '',
        active: true,
        order: categories.length + 1,
      },
    })
  }

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingCat) return
    setSaving(true)
    try {
      const slug = editingCat.cat.slug.trim() || slugify(editingCat.cat.name)
      await saveCategory({ ...editingCat.cat, slug }, editingCat.isNew)
      setEditingCat(null)
    } finally {
      setSaving(false)
    }
  }

  const handleSaveCollections = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await saveCollections(collectionDrafts)
    } finally {
      setSaving(false)
    }
  }

  const addCollection = () => {
    const firstSlug = categories[0]?.slug || 'electronics-gadgets'
    setCollectionDrafts((prev) => [
      ...prev,
      {
        id: `col-${Date.now()}`,
        slug: firstSlug,
        title: 'New Collection',
        titleBn: '',
        subtitle: 'Curated tech selection',
        subtitleBn: '',
        image: '',
        active: true,
      },
    ])
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Categories & Featured Collections</h2>
          <p className="text-xs text-slate-500">
            Control navigation dropdown categories, category strip cards, and homepage collection spotlights.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          <button
            type="button"
            onClick={() => setTab('categories')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              tab === 'categories' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            Categories ({categories.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setCollectionDrafts(collections)
              setTab('collections')
            }}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              tab === 'collections' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            Featured Collections ({collections.length})
          </button>
        </div>
      </div>

      {tab === 'categories' ? (
        <>
          <div className="flex justify-end">
            <button type="button" onClick={openNewCat} disabled={!canEditSection} className="btn-primary text-xs px-4 py-2">
              <Plus className="w-4 h-4" />
              <span>Add Category</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {categories.map((cat) => {
              const count = products.filter((p) => p.category === cat.slug).length
              return (
                <div
                  key={cat.slug}
                  className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start gap-3">
                    <ImageWithFallback
                      src={cat.image}
                      alt={cat.name}
                      className="w-12 h-12 rounded-lg object-contain bg-slate-50 border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-slate-900 truncate">{cat.name}</p>
                      {cat.nameBn && <p className="text-xs text-slate-500 truncate">{cat.nameBn}</p>}
                      <p className="text-[11px] font-mono text-slate-400 mt-1 truncate">
                        /{cat.slug} · {count} items
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <span className={`text-xs font-semibold ${cat.active ? 'text-emerald-700' : 'text-slate-400'}`}>
                      {cat.active ? 'Active' : 'Hidden'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingCat({ cat: { ...cat }, isNew: false })}
                        disabled={!canEditSection}
                        className="btn-secondary text-xs px-2.5 py-1"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCategory(cat.slug)}
                        disabled={!canEditSection}
                        className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                        aria-label={`Delete ${cat.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      ) : (
        <form onSubmit={handleSaveCollections} className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-xs text-slate-500">These 3 cards appear in the Homepage Featured Collections grid.</p>
            <div className="flex gap-2">
              <button type="button" onClick={addCollection} disabled={!canEditSection} className="btn-secondary text-xs">
                <Plus className="w-3.5 h-3.5" />
                Add Card
              </button>
              <button type="submit" disabled={saving || !canEditSection} className="btn-primary text-xs">
                <Save className="w-3.5 h-3.5" />
                {saving ? 'Saving...' : 'Save Collections'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {collectionDrafts.map((col, idx) => (
              <div key={col.id} className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">Collection Card #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => setCollectionDrafts((prev) => prev.filter((item) => item.id !== col.id))}
                    disabled={!canEditSection}
                    className="text-xs text-red-600 hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>

                <div>
                  <label className="label-field">Linked Category</label>
                  <select
                    value={col.slug}
                    onChange={(e) => {
                      const val = e.target.value
                      setCollectionDrafts((prev) =>
                        prev.map((item) => (item.id === col.id ? { ...item, slug: val } : item))
                      )
                    }}
                    className="input-field"
                  >
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="label-field">Title (EN)</label>
                  <input
                    value={col.title}
                    onChange={(e) =>
                      setCollectionDrafts((prev) =>
                        prev.map((item) => (item.id === col.id ? { ...item, title: e.target.value } : item))
                      )
                    }
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="label-field">Subtitle (EN)</label>
                  <input
                    value={col.subtitle}
                    onChange={(e) =>
                      setCollectionDrafts((prev) =>
                        prev.map((item) => (item.id === col.id ? { ...item, subtitle: e.target.value } : item))
                      )
                    }
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="label-field">Cover Image</label>
                  <ImagePickerField
                    heightClass="h-32"
                    value={col.image}
                    onChange={(image) =>
                      setCollectionDrafts((prev) =>
                        prev.map((item) => (item.id === col.id ? { ...item, image } : item))
                      )
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        </form>
      )}

      {/* Category Editor Modal */}
      {editingCat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                {editingCat.isNew ? 'Add Category' : 'Edit Category'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingCat(null)}
                className="p-1 text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="p-5 space-y-4">
              <div>
                <label className="label-field">Category Name (English)</label>
                <input
                  required
                  value={editingCat.cat.name}
                  onChange={(e) => {
                    const name = e.target.value
                    setEditingCat({
                      ...editingCat,
                      cat: {
                        ...editingCat.cat,
                        name,
                        slug: editingCat.isNew ? slugify(name) : editingCat.cat.slug,
                      },
                    })
                  }}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">Category Name (Bengali)</label>
                <input
                  value={editingCat.cat.nameBn || ''}
                  onChange={(e) =>
                    setEditingCat({ ...editingCat, cat: { ...editingCat.cat, nameBn: e.target.value } })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">URL Slug</label>
                <input
                  required
                  disabled={!editingCat.isNew}
                  value={editingCat.cat.slug}
                  onChange={(e) =>
                    setEditingCat({ ...editingCat, cat: { ...editingCat.cat, slug: slugify(e.target.value) } })
                  }
                  className="input-field font-mono disabled:bg-slate-100"
                />
              </div>
              <div>
                <label className="label-field">Icon / Thumbnail Image</label>
                <ImagePickerField
                  heightClass="h-32"
                  value={editingCat.cat.image}
                  onChange={(image) => setEditingCat({ ...editingCat, cat: { ...editingCat.cat, image } })}
                />
              </div>
              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingCat.cat.active}
                  onChange={(e) =>
                    setEditingCat({ ...editingCat, cat: { ...editingCat.cat, active: e.target.checked } })
                  }
                  className="accent-brand"
                />
                <span>Visible on Storefront</span>
              </label>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button type="button" onClick={() => setEditingCat(null)} className="btn-secondary text-xs">
                  Cancel
                </button>
                <button type="submit" disabled={saving || !canEditSection} className="btn-primary text-xs">
                  {saving ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
