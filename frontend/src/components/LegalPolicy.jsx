import React from 'react'
import Container from './layout/Container'
import { Link } from 'react-router'
import { site } from '../config/site'
import { useSEO } from '../hooks/useSEO'
import { useTranslation } from '../hooks/useTranslation'
import { FaFileContract, FaCheck, FaEnvelope, FaQuestionCircle } from 'react-icons/fa'

/**
 * Reusable renderer for legal / policy pages.
 *
 * `sections` is an array of { id, heading, body: string[] , list?: string[] }.
 */
const LegalPolicy = ({ title, updated, intro, sections }) => {
  const { t } = useTranslation()
  useSEO({ title, description: intro })

  return (
    <Container className="py-10 sm:py-14">
      {/* Hero banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-primary-dark px-6 sm:px-10 py-10 sm:py-14 text-white shadow-xl">
        <div className="pointer-events-none absolute -right-12 -top-12 w-52 h-52 rounded-full bg-accent/10" />
        <div className="pointer-events-none absolute -right-24 top-24 w-72 h-72 rounded-full bg-accent/5" />
        <div className="pointer-events-none absolute -left-16 -bottom-16 w-56 h-56 rounded-full bg-white/5" />
        <div className="relative max-w-3xl">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-accent text-xs font-semibold font-pop mb-5">
            <FaFileContract className="text-[11px]" />
            {t('legalPoliciesBadge')}
          </span>
          <h1 className="font-pop text-3xl sm:text-4xl font-bold text-white mb-3">{title}</h1>
          <p className="font-pop text-xs text-white/60">{t('lastUpdated')} {updated}</p>
          {intro && (
            <p className="font-pop text-sm sm:text-base text-white/80 mt-4 leading-relaxed">{intro}</p>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-[270px_1fr] gap-8 lg:gap-12 mt-10">
        {/* Table of contents */}
        <aside className="lg:sticky lg:top-28 self-start">
          <nav className="bg-gry rounded-2xl p-5 border border-gray-100 font-pop">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">
              {t('onThisPage')}
            </p>
            <ul className="space-y-1">
              {sections.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="block rounded-lg px-3 py-2 text-sm text-gray-600 hover:text-primary hover:bg-white transition-colors border-l-2 border-transparent hover:border-accent"
                  >
                    {s.heading}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        {/* Content */}
        <div className="space-y-6 font-pop min-w-0">
          {sections.map((s) => (
            <section
              key={s.id}
              id={s.id}
              className="scroll-mt-28 bg-white rounded-2xl border border-gray-100 p-6 sm:p-7 shadow-[0_1px_2px_rgba(16,38,91,0.05)] hover:shadow-md transition-shadow duration-300"
            >
              <h2 className="flex items-center gap-3 text-lg sm:text-xl font-bold text-gray-900 mb-4">
                <span className="w-1.5 h-6 rounded-full bg-accent shrink-0" />
                {s.heading}
              </h2>
              {s.body?.map((p, i) => (
                <p key={i} className="text-sm text-gray-600 leading-relaxed mb-3 last:mb-0">
                  {p}
                </p>
              ))}
              {s.list && (
                <ul className="space-y-2.5 mt-3">
                  {s.list.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm text-gray-600">
                      <span className="mt-0.5 w-5 h-5 rounded-full bg-accent/20 text-accent-dark flex items-center justify-center shrink-0">
                        <FaCheck className="text-[9px]" />
                      </span>
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </div>

      {/* Contact CTA */}
      <div className="mt-12 rounded-2xl bg-gry border border-gray-100 p-6 sm:p-8 font-pop flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <span className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xl shrink-0">
          <FaQuestionCircle />
        </span>
        <div className="flex-1">
          <h3 className="text-base font-bold text-gray-900 mb-1">{t('stillHaveQuestion')}</h3>
          <p className="text-sm text-gray-600">
            {t('policySupportHint')}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href={`mailto:${site.contact.email}`}
            className="btn-primary px-5 py-2.5 text-sm"
          >
            <FaEnvelope className="text-xs" /> {t('emailUs')}
          </a>
          <Link to="/contact" className="btn-outline px-5 py-2.5 text-sm">
            {t('contactPage')}
          </Link>
        </div>
      </div>
    </Container>
  )
}

export default LegalPolicy
