import React, { useState } from 'react'
import { useSearchParams } from 'react-router'
import { Check, Trash2, X, Star, Send } from 'lucide-react'
import { useAdmin } from '../context/AdminContext'
import { formatShortDate } from '../utils/format'
import { ReviewStatusBadge } from '../components/common/StatusBadge'

export const ReviewsQnaPage: React.FC = () => {
  const { reviews, questions, updateReviewStatus, deleteReview, answerQuestion, deleteQuestion, canEdit } = useAdmin()
  const canEditSection = canEdit('reviews')
  const [searchParams] = useSearchParams()
  const [tab, setTab] = useState<'reviews' | 'qna'>(
    searchParams.get('tab') === 'qna' ? 'qna' : 'reviews'
  )
  const [reviewFilter, setReviewFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all')
  const [qnaFilter, setQnaFilter] = useState<'all' | 'unanswered'>('all')
  const [answerDrafts, setAnswerDrafts] = useState<Record<string, string>>({})

  const filteredReviews = reviews.filter((r) => (reviewFilter === 'all' ? true : r.status === reviewFilter))
  const filteredQuestions = questions.filter((q) =>
    qnaFilter === 'unanswered' ? !q.answer?.trim() : true
  )

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Reviews & Customer Q&A</h2>
          <p className="text-xs text-slate-500">
            Moderate product reviews and publish official answers to pre-purchase questions.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          <button
            type="button"
            onClick={() => setTab('reviews')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              tab === 'reviews' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            Reviews ({reviews.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('qna')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              tab === 'qna' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            Product Q&A ({questions.length})
          </button>
        </div>
      </div>

      {tab === 'reviews' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
            {(['all', 'pending', 'approved', 'rejected'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setReviewFilter(st)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md capitalize cursor-pointer ${
                  reviewFilter === st ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredReviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-slate-900">{rev.customerName}</span>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-600">{rev.productName}</span>
                    <span className="text-slate-400">·</span>
                    <span className="font-mono text-slate-500">{formatShortDate(rev.createdAt)}</span>
                    <ReviewStatusBadge status={rev.status} />
                  </div>
                  <div className="flex items-center gap-1 text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`}
                      />
                    ))}
                    <span className="ml-1.5 text-sm font-semibold text-slate-900">{rev.title}</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{rev.body}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {rev.status !== 'approved' && (
                    <button
                      type="button"
                      onClick={() => updateReviewStatus(rev.id, 'approved')}
                      disabled={!canEditSection}
                      className="btn-secondary text-xs px-3 py-1.5 text-emerald-700 border-emerald-200 hover:bg-emerald-50"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Approve
                    </button>
                  )}
                  {rev.status !== 'rejected' && (
                    <button
                      type="button"
                      onClick={() => updateReviewStatus(rev.id, 'rejected')}
                      disabled={!canEditSection}
                      className="btn-secondary text-xs px-3 py-1.5"
                    >
                      <X className="w-3.5 h-3.5" />
                      Reject
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => deleteReview(rev.id)}
                    disabled={!canEditSection}
                    className="p-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                    aria-label="Delete review"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
            <button
              type="button"
              onClick={() => setQnaFilter('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                qnaFilter === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              All Questions
            </button>
            <button
              type="button"
              onClick={() => setQnaFilter('unanswered')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                qnaFilter === 'unanswered' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Unanswered ({questions.filter((q) => !q.answer?.trim()).length})
            </button>
          </div>

          <div className="space-y-3">
            {filteredQuestions.map((q) => {
              const draft = answerDrafts[q.id] ?? q.answer ?? ''
              return (
                <div key={q.id} className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-500">
                        <span className="font-semibold text-slate-900">{q.customerName}</span> · Product #{q.productId}
                        {q.productName ? ` (${q.productName})` : ''} · {formatShortDate(q.createdAt)}
                      </p>
                      <p className="text-sm font-semibold text-slate-900 mt-1">{q.question}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteQuestion(q.id)}
                      disabled={!canEditSection}
                      className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
                      aria-label="Delete question"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      value={draft}
                      onChange={(e) => setAnswerDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))}
                      placeholder="Write official FunGearBD answer..."
                      className="input-field flex-1"
                    />
                    <button
                      type="button"
                      disabled={!draft.trim() || !canEditSection}
                      onClick={() => answerQuestion(q.id, draft.trim())}
                      className="btn-primary text-xs px-4"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {q.answer ? 'Update Answer' : 'Publish Answer'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
