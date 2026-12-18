import React, { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  X,
  Package,
  Minus,
} from 'lucide-react'
import { useAdmin } from '../context/AdminContext'
import { formatBDT } from '../utils/format'
import { ImageWithFallback } from '../components/common/ImageWithFallback'
import { GalleryImageField, ImagePickerField } from '../components/common/ImagePickerField'
import { prepareImageForUpload } from '../utils/imageOptimization'
import type { Product } from '../types/admin'

type StockFilter = 'all' | 'in' | 'low' | 'out' | 'sale'

const createEmptyProduct = (defaultCategorySlug: string, defaultCategoryName: string): Omit<Product, 'id'> => ({
  name: '',
  nameBn: '',
  brand: '',
  price: 0,
  oldPrice: null,
  rating: 5,
  ratingCount: 0,
  sale: false,
  inStock: true,
  stock: 20,
  sold: 0,
  category: defaultCategorySlug,
  categoryName: defaultCategoryName,
  tags: ['Genuine'],
  highlights: ['100% Genuine Product', 'Fast Delivery in Bangladesh'],
  description: '',
  descriptionBn: '',
  specs: {
    Brand: '',
    Category: defaultCategoryName,
    SKU: '',
    Warranty: '1 Year Official Warranty',
    Shipping: '2-4 business days',
    Return: '7 Days Replacement',
  },
  image: '',
  images: [],
  showInNewArrivals: true,
  showInTrending: false,
  showInBestSelling: false,
  showInFeaturedCollections: false,
})

export const ProductsPage: React.FC = () => {
  const { products, categories, createProduct, updateProduct, deleteProduct, canEdit } = useAdmin()
  const canEditSection = canEdit('products')
  const [searchParams] = useSearchParams()

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [stockFilter, setStockFilter] = useState<StockFilter>(
    (searchParams.get('filter') as StockFilter) || 'all'
  )

  const [editingProduct, setEditingProduct] = useState<Omit<Product, 'id'> & { id?: number } | null>(null)
  const [highlightsText, setHighlightsText] = useState('')
  const [tagsText, setTagsText] = useState('')
  const [galleryText, setGalleryText] = useState('')
  const [saving, setSaving] = useState(false)

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase()
    return products
      .filter((p) => (categoryFilter === 'all' ? true : p.category === categoryFilter))
      .filter((p) => {
        if (stockFilter === 'in') return p.inStock && p.stock > 0
        if (stockFilter === 'low') return p.stock > 0 && p.stock <= 10
        if (stockFilter === 'out') return !p.inStock || p.stock <= 0
        if (stockFilter === 'sale') return p.sale
        return true
      })
      .filter((p) => {
        if (!q) return true
        return (
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          (p.specs?.SKU || '').toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q)
        )
      })
  }, [products, categoryFilter, stockFilter, search])

  const openAddModal = () => {
    const firstCat = categories[0] || { slug: 'electronics-gadgets', name: 'Electronics & Gadgets' }
    const empty = createEmptyProduct(firstCat.slug, firstCat.name)
    setEditingProduct(empty)
    setHighlightsText(empty.highlights.join('\n'))
    setTagsText(empty.tags.join(', '))
    setGalleryText('')
  }

  const openEditModal = (product: Product) => {
    setEditingProduct({ ...product, specs: { ...(product.specs || {}) } })
    setHighlightsText((product.highlights || []).join('\n'))
    setTagsText((product.tags || []).join(', '))
    setGalleryText((product.images || []).join('\n'))
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingProduct) return
    setSaving(true)
    try {
      const cat = categories.find((c) => c.slug === editingProduct.category)
      const parsedHighlights = highlightsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
      const parsedTags = tagsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
      const parsedGallery = galleryText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)

      const rawPrimaryImage = editingProduct.image.trim() || parsedGallery[0] || ''
      const primaryImage = await prepareImageForUpload(rawPrimaryImage)
      const images = parsedGallery.length > 0
        ? await Promise.all(parsedGallery.map(prepareImageForUpload))
        : primaryImage ? [primaryImage] : []

      const payload: Omit<Product, 'id'> = {
        ...editingProduct,
        categoryName: cat?.name || editingProduct.categoryName,
        price: Math.max(0, Number(editingProduct.price) || 0),
        oldPrice: editingProduct.oldPrice ? Number(editingProduct.oldPrice) : null,
        stock: Math.max(0, Number(editingProduct.stock) || 0),
        inStock: Number(editingProduct.stock) > 0 && editingProduct.inStock,
        highlights: parsedHighlights,
        tags: parsedTags,
        image: primaryImage,
        images,
        specs: {
          ...editingProduct.specs,
          Brand: editingProduct.brand,
          Category: cat?.name || editingProduct.categoryName,
        },
      }

      if (editingProduct.id) {
        await updateProduct(editingProduct.id, payload)
      } else {
        await createProduct(payload)
      }
      setEditingProduct(null)
    } finally {
      setSaving(false)
    }
  }

  const adjustStock = async (product: Product, delta: number) => {
    const nextStock = Math.max(0, Number(product.stock || 0) + delta)
    await updateProduct(product.id, {
      stock: nextStock,
      inStock: nextStock > 0,
    })
  }

  return (
    <div className="space-y-5">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Products & Inventory ({products.length})</h2>
          <p className="text-xs text-slate-500">
            Add products, adjust stock quantities, update prices, and toggle sale badges.
          </p>
        </div>
        <button type="button" onClick={openAddModal} disabled={!canEditSection} className="btn-primary text-xs px-4 py-2.5">
          <Plus className="w-4 h-4" />
          <span>Add Product</span>
        </button>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, brand, SKU..."
              className="input-field pl-9"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="input-field sm:w-52"
            aria-label="Filter by category"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'in', label: 'In Stock' },
              { id: 'low', label: 'Low Stock' },
              { id: 'out', label: 'Out of Stock' },
              { id: 'sale', label: 'On Sale' },
            ] as Array<{ id: StockFilter; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStockFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                stockFilter === tab.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Product Table */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {filteredProducts.length === 0 ? (
          <div className="p-12 text-center">
            <Package className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-800">No products match your filters</p>
            <button type="button" onClick={openAddModal} disabled={!canEditSection} className="btn-secondary text-xs mt-3">
              Add First Product
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4 text-right">Price</th>
                  <th className="py-3 px-4">Stock Control</th>
                  <th className="py-3 px-4 text-right">Sold</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <ImageWithFallback
                          src={product.image}
                          alt={product.name}
                          className="w-11 h-11 rounded-lg object-contain bg-slate-50 border border-slate-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 truncate max-w-[260px]">{product.name}</p>
                          <p className="text-[11px] text-slate-500">
                            {product.brand || 'Original'} · {product.specs?.SKU || `ID-${product.id}`}
                            {product.sale && ' · On Sale'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700">{product.categoryName}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">
                      <div className="font-bold text-slate-900">{formatBDT(product.price)}</div>
                      {product.oldPrice && (
                        <div className="text-[11px] text-slate-400 line-through">{formatBDT(product.oldPrice)}</div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="inline-flex items-center gap-1.5 border border-slate-200 rounded-lg p-1 bg-white">
                        <button
                          type="button"
                          onClick={() => adjustStock(product, -1)}
                          disabled={!canEditSection}
                          className="w-6 h-6 rounded flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
                          aria-label="Decrease stock"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span
                          className={`w-10 text-center font-mono text-xs font-bold tabular-nums ${
                            product.stock === 0
                              ? 'text-red-600'
                              : product.stock <= 10
                              ? 'text-amber-700'
                              : 'text-slate-900'
                          }`}
                        >
                          {product.stock}
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustStock(product, 1)}
                          disabled={!canEditSection}
                          className="w-6 h-6 rounded flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
                          aria-label="Increase stock"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-slate-700 tabular-nums">
                      {product.sold || 0}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          disabled={!canEditSection}
                          className="btn-secondary text-xs px-2.5 py-1.5"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProduct(product.id)}
                          disabled={!canEditSection}
                          className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                          aria-label={`Delete ${product.name}`}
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

      {/* Add / Edit Product Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                {editingProduct.id ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-field">Product Name (English)</label>
                  <input
                    required
                    value={editingProduct.name}
                    onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">Product Name (Bengali - optional)</label>
                  <input
                    value={editingProduct.nameBn || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, nameBn: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">Brand</label>
                  <input
                    required
                    value={editingProduct.brand}
                    onChange={(e) => setEditingProduct({ ...editingProduct, brand: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">Category</label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                    className="input-field"
                  >
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="label-field">Price (BDT)</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={editingProduct.price}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                    className="input-field font-mono"
                  />
                </div>
                <div>
                  <label className="label-field">Compare / Old Price</label>
                  <input
                    type="number"
                    min={0}
                    value={editingProduct.oldPrice ?? ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        oldPrice: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                    className="input-field font-mono"
                  />
                </div>
                <div>
                  <label className="label-field">Stock Qty</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={editingProduct.stock}
                    onChange={(e) => setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })}
                    className="input-field font-mono"
                  />
                </div>
                <div>
                  <label className="label-field">SKU</label>
                  <input
                    value={editingProduct.specs?.SKU || ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        specs: { ...editingProduct.specs, SKU: e.target.value },
                      })
                    }
                    className="input-field font-mono"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6">
                <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.sale}
                    onChange={(e) => setEditingProduct({ ...editingProduct, sale: e.target.checked })}
                    className="rounded accent-brand"
                  />
                  <span>Show Sale / Discount Badge</span>
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.inStock}
                    onChange={(e) => setEditingProduct({ ...editingProduct, inStock: e.target.checked })}
                    className="rounded accent-brand"
                  />
                  <span>Available for Purchase</span>
                </label>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                <div>
                  <p className="text-sm font-semibold text-slate-800">Show this product in</p>
                  <p className="text-xs text-slate-500">Choose every homepage section where this product should appear.</p>
                </div>
                <div className="flex flex-wrap gap-x-6 gap-y-3">
                  {([
                    ['showInNewArrivals', 'New Arrivals'],
                    ['showInTrending', 'Trending Products'],
                    ['showInBestSelling', 'Best Selling Products'],
                    ['showInFeaturedCollections', 'Featured Collections'],
                  ] as const).map(([key, label]) => (
                    <label key={key} className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingProduct[key])}
                        onChange={(e) => setEditingProduct({ ...editingProduct, [key]: e.target.checked })}
                        className="rounded accent-brand"
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-field">Primary Image</label>
                  <ImagePickerField
                    value={editingProduct.image}
                    onChange={(image) => setEditingProduct({ ...editingProduct, image })}
                  />
                </div>
                <div>
                  <label className="label-field">Tags (comma separated: Best Seller, New Arrival)</label>
                  <input
                    value={tagsText}
                    onChange={(e) => setTagsText(e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="label-field">Description</label>
                <textarea
                  rows={3}
                  value={editingProduct.description}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-field">Key Highlights (one per line)</label>
                  <textarea
                    rows={3}
                    value={highlightsText}
                    onChange={(e) => setHighlightsText(e.target.value)}
                    className="input-field text-xs"
                  />
                </div>
                <div>
                  <label className="label-field">Gallery Images</label>
                  <GalleryImageField
                    values={galleryText ? galleryText.split('\n').map((s) => s.trim()).filter(Boolean) : []}
                    onChange={(imgs) => setGalleryText(imgs.join('\n'))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="label-field">Warranty</label>
                  <input
                    value={editingProduct.specs?.Warranty || ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        specs: { ...editingProduct.specs, Warranty: e.target.value },
                      })
                    }
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">Shipping Info</label>
                  <input
                    value={editingProduct.specs?.Shipping || ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        specs: { ...editingProduct.specs, Shipping: e.target.value },
                      })
                    }
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">Return Policy</label>
                  <input
                    value={editingProduct.specs?.Return || ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        specs: { ...editingProduct.specs, Return: e.target.value },
                      })
                    }
                    className="input-field"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-200">
                <button type="button" onClick={() => setEditingProduct(null)} className="btn-secondary text-xs">
                  Cancel
                </button>
                <button type="submit" disabled={saving || !canEditSection} className="btn-primary text-xs px-5">
                  {saving ? 'Saving...' : editingProduct.id ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
