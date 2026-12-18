import React, { useEffect, useState } from 'react'
import { Plus, Edit3, Trash2, X, Save } from 'lucide-react'
import { useAdmin } from '../context/AdminContext'
import { ImageWithFallback } from '../components/common/ImageWithFallback'
import { ImagePickerField } from '../components/common/ImagePickerField'
import type { BlogPost, FaqItem, StaticPagesConfig } from '../types/admin'

type ContentTab = 'blogs' | 'faqs' | 'pages'

export const ContentPage: React.FC = () => {
  const { blogs, faqs, pages, saveBlog, deleteBlog, saveFaqs, savePages, canEdit } = useAdmin()
  const canEditSection = canEdit('content')
  const [tab, setTab] = useState<ContentTab>('blogs')

  const [editingBlog, setEditingBlog] = useState<{ post: BlogPost; isNew: boolean } | null>(null)
  const [faqDrafts, setFaqDrafts] = useState<FaqItem[]>(faqs)
  const [pagesDraft, setPagesDraft] = useState<StaticPagesConfig>(pages)
  const [activePageKey, setActivePageKey] = useState<keyof StaticPagesConfig>('about')
  const [saving, setSaving] = useState(false)

  useEffect(() => setFaqDrafts(faqs), [faqs])
  useEffect(() => setPagesDraft(pages), [pages])

  const openNewBlog = () => {
    const nextId = Math.max(0, ...blogs.map((b) => b.id)) + 1
    setEditingBlog({
      isNew: true,
      post: {
        id: nextId,
        title: '',
        category: 'Buying Guide',
        author: 'FunGearBD Team',
        readTime: '4 min read',
        date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        comments: 0,
        image: '',
        description: '',
        content: '',
        published: true,
      },
    })
  }

  const handleSaveBlog = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingBlog) return
    setSaving(true)
    try {
      await saveBlog(editingBlog.post, editingBlog.isNew)
      setEditingBlog(null)
    } finally {
      setSaving(false)
    }
  }

  const handleSaveFaqs = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await saveFaqs(faqDrafts)
    } finally {
      setSaving(false)
    }
  }

  const handleSaveActivePage = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await savePages(pagesDraft, activePageKey)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Blogs, FAQs & Storefront Pages</h2>
          <p className="text-xs text-slate-500">
            Edit blog articles, FAQ entries, About Us copy, and Privacy/Terms/Return policies.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          {(
            [
              { id: 'blogs', label: `Blogs (${blogs.length})` },
              { id: 'faqs', label: `FAQs (${faqDrafts.length})` },
              { id: 'pages', label: 'About & Legal Pages' },
            ] as Array<{ id: ContentTab; label: string }>
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap ${
                tab === t.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Blogs Tab */}
      {tab === 'blogs' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button type="button" onClick={openNewBlog} disabled={!canEditSection} className="btn-primary text-xs">
              <Plus className="w-4 h-4" />
              <span>Write Blog Post</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {blogs.map((post) => (
              <div key={post.id} className="rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col">
                <ImageWithFallback
                  src={post.image}
                  alt={post.title}
                  className="w-full h-36 object-cover bg-slate-100"
                />
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-medium text-slate-500">
                      {post.category} · {post.date} · {post.readTime}
                    </p>
                    <h3 className="text-sm font-bold text-slate-900 mt-1 line-clamp-2">{post.title}</h3>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">{post.description}</p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <span className={`text-xs font-semibold ${post.published ? 'text-emerald-700' : 'text-slate-400'}`}>
                      {post.published ? 'Published' : 'Draft'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingBlog({ post: { ...post }, isNew: false })}
                        disabled={!canEditSection}
                        className="btn-secondary text-xs px-2.5 py-1"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteBlog(post.id)}
                        disabled={!canEditSection}
                        className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                        aria-label="Delete blog post"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FAQs Tab */}
      {tab === 'faqs' && (
        <form onSubmit={handleSaveFaqs} className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-xs text-slate-500">Questions displayed on the /faq storefront page.</p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={!canEditSection}
                onClick={() =>
                  setFaqDrafts((prev) => [
                    ...prev,
                    { id: `faq-${Date.now()}`, question: '', answer: '', active: true },
                  ])
                }
                className="btn-secondary text-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                Add FAQ
              </button>
              <button type="submit" disabled={saving || !canEditSection} className="btn-primary text-xs">
                <Save className="w-3.5 h-3.5" />
                {saving ? 'Saving...' : 'Save All FAQs'}
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {faqDrafts.map((faq, idx) => (
              <div key={faq.id} className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">FAQ #{idx + 1}</span>
                  <div className="flex items-center gap-4">
                    <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={faq.active}
                        onChange={(e) =>
                          setFaqDrafts((prev) =>
                            prev.map((item) => (item.id === faq.id ? { ...item, active: e.target.checked } : item))
                          )
                        }
                        className="accent-brand"
                      />
                      Visible
                    </label>
                    <button
                      type="button"
                      onClick={() => setFaqDrafts((prev) => prev.filter((item) => item.id !== faq.id))}
                      disabled={!canEditSection}
                      className="text-xs text-red-600 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <div>
                  <label className="label-field">Question</label>
                  <input
                    required
                    value={faq.question}
                    onChange={(e) =>
                      setFaqDrafts((prev) =>
                        prev.map((item) => (item.id === faq.id ? { ...item, question: e.target.value } : item))
                      )
                    }
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">Answer</label>
                  <textarea
                    rows={2}
                    required
                    value={faq.answer}
                    onChange={(e) =>
                      setFaqDrafts((prev) =>
                        prev.map((item) => (item.id === faq.id ? { ...item, answer: e.target.value } : item))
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

      {/* About & Legal Pages Tab */}
      {tab === 'pages' && (
        <form onSubmit={handleSaveActivePage} className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  { id: 'about', label: 'About Us' },
                  { id: 'privacyPolicy', label: 'Privacy Policy' },
                  { id: 'terms', label: 'Terms & Conditions' },
                  { id: 'returnRefund', label: 'Return & Refund' },
                ] as Array<{ id: keyof StaticPagesConfig; label: string }>
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActivePageKey(p.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                    activePageKey === p.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <button type="submit" disabled={saving || !canEditSection} className="btn-primary text-xs">
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : 'Save Page'}
            </button>
          </div>

          {activePageKey === 'about' ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-field">Hero Badge</label>
                  <input
                    value={pagesDraft.about.badge}
                    onChange={(e) =>
                      setPagesDraft({ ...pagesDraft, about: { ...pagesDraft.about, badge: e.target.value } })
                    }
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">Hero Title</label>
                  <input
                    value={pagesDraft.about.heroTitle}
                    onChange={(e) =>
                      setPagesDraft({ ...pagesDraft, about: { ...pagesDraft.about, heroTitle: e.target.value } })
                    }
                    className="input-field"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-field">Hero Paragraph 1</label>
                  <textarea
                    rows={3}
                    value={pagesDraft.about.heroParagraph1}
                    onChange={(e) =>
                      setPagesDraft({ ...pagesDraft, about: { ...pagesDraft.about, heroParagraph1: e.target.value } })
                    }
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">Hero Paragraph 2</label>
                  <textarea
                    rows={3}
                    value={pagesDraft.about.heroParagraph2}
                    onChange={(e) =>
                      setPagesDraft({ ...pagesDraft, about: { ...pagesDraft.about, heroParagraph2: e.target.value } })
                    }
                    className="input-field"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-field">Our Mission</label>
                  <textarea
                    rows={2}
                    value={pagesDraft.about.mission}
                    onChange={(e) =>
                      setPagesDraft({ ...pagesDraft, about: { ...pagesDraft.about, mission: e.target.value } })
                    }
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">Our Vision</label>
                  <textarea
                    rows={2}
                    value={pagesDraft.about.vision}
                    onChange={(e) =>
                      setPagesDraft({ ...pagesDraft, about: { ...pagesDraft.about, vision: e.target.value } })
                    }
                    className="input-field"
                  />
                </div>
              </div>
            </div>
          ) : (
            (() => {
              const policy = pagesDraft[activePageKey]
              return (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="label-field">Last Updated Date</label>
                      <input
                        value={policy.updatedAt}
                        onChange={(e) =>
                          setPagesDraft({
                            ...pagesDraft,
                            [activePageKey]: { ...policy, updatedAt: e.target.value },
                          })
                        }
                        className="input-field"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="label-field">Page Intro</label>
                      <input
                        value={policy.intro}
                        onChange={(e) =>
                          setPagesDraft({
                            ...pagesDraft,
                            [activePageKey]: { ...policy, intro: e.target.value },
                          })
                        }
                        className="input-field"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    {policy.sections.map((sec, sIdx) => (
                      <div key={sec.id} className="rounded-lg border border-slate-200 p-4 space-y-2">
                        <label className="label-field">Section Heading</label>
                        <input
                          value={sec.heading}
                          onChange={(e) => {
                            const updated = policy.sections.map((item, idx) =>
                              idx === sIdx ? { ...item, heading: e.target.value } : item
                            )
                            setPagesDraft({
                              ...pagesDraft,
                              [activePageKey]: { ...policy, sections: updated },
                            })
                          }}
                          className="input-field"
                        />
                        <label className="label-field">Body Paragraphs (one per line)</label>
                        <textarea
                          rows={3}
                          value={sec.body.join('\n')}
                          onChange={(e) => {
                            const updated = policy.sections.map((item, idx) =>
                              idx === sIdx ? { ...item, body: e.target.value.split('\n') } : item
                            )
                            setPagesDraft({
                              ...pagesDraft,
                              [activePageKey]: { ...policy, sections: updated },
                            })
                          }}
                          className="input-field text-xs"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )
            })()
          )}
        </form>
      )}

      {/* Blog Modal */}
      {editingBlog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                {editingBlog.isNew ? 'Publish Blog Article' : 'Edit Blog Article'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingBlog(null)}
                className="p-1 text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveBlog} className="flex-1 overflow-y-auto p-6 space-y-4">
              <div>
                <label className="label-field">Article Title</label>
                <input
                  required
                  value={editingBlog.post.title}
                  onChange={(e) =>
                    setEditingBlog({ ...editingBlog, post: { ...editingBlog.post, title: e.target.value } })
                  }
                  className="input-field"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="label-field">Category</label>
                  <input
                    value={editingBlog.post.category}
                    onChange={(e) =>
                      setEditingBlog({ ...editingBlog, post: { ...editingBlog.post, category: e.target.value } })
                    }
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">Author</label>
                  <input
                    value={editingBlog.post.author}
                    onChange={(e) =>
                      setEditingBlog({ ...editingBlog, post: { ...editingBlog.post, author: e.target.value } })
                    }
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">Read Time</label>
                  <input
                    value={editingBlog.post.readTime}
                    onChange={(e) =>
                      setEditingBlog({ ...editingBlog, post: { ...editingBlog.post, readTime: e.target.value } })
                    }
                    className="input-field"
                  />
                </div>
              </div>
              <div>
                <label className="label-field">Cover Image</label>
                <ImagePickerField
                  value={editingBlog.post.image}
                  onChange={(image) => setEditingBlog({ ...editingBlog, post: { ...editingBlog.post, image } })}
                />
              </div>
              <div>
                <label className="label-field">Short Excerpt</label>
                <textarea
                  rows={2}
                  value={editingBlog.post.description}
                  onChange={(e) =>
                    setEditingBlog({ ...editingBlog, post: { ...editingBlog.post, description: e.target.value } })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">Full Article Content</label>
                <textarea
                  rows={5}
                  value={editingBlog.post.content}
                  onChange={(e) =>
                    setEditingBlog({ ...editingBlog, post: { ...editingBlog.post, content: e.target.value } })
                  }
                  className="input-field"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingBlog.post.published}
                  onChange={(e) =>
                    setEditingBlog({ ...editingBlog, post: { ...editingBlog.post, published: e.target.checked } })
                  }
                  className="accent-brand"
                />
                <span>Published on Storefront</span>
              </label>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button type="button" onClick={() => setEditingBlog(null)} className="btn-secondary text-xs">
                  Cancel
                </button>
                <button type="submit" disabled={saving || !canEditSection} className="btn-primary text-xs">
                  {saving ? 'Saving...' : 'Save Article'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
