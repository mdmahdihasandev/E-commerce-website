import React from 'react'
import { Link } from 'react-router'
import { FaArrowRight, FaTh } from 'react-icons/fa'
import { useTranslation } from '../../hooks/useTranslation'

/** Section heading with optional eyebrow, subtitle and "view all" link. */
export const SectionHeader = ({
  eyebrow,
  title,
  subtitle,
  viewAll,
  align = 'left',
  icon: Icon,
  accentWord,
}) => {
  const { t } = useTranslation()
  const isCenter = align === 'center'
  const titleWords = String(title).trim().split(' ')
  const renderTitle = () => {
    if (!accentWord) {
      const lastWord = titleWords[titleWords.length - 1]
      const beforeLast = titleWords.slice(0, -1).join(' ')
      return (
        <>
          {beforeLast} <span className="text-accent">{lastWord}</span>
        </>
      )
    }
    return titleWords.map((w, i) => {
      const cleaned = w.replace(/[^\w]/g, '')
      const isAccent = cleaned === accentWord.replace(/[^\w]/g, '')
      return (
        <React.Fragment key={i}>
          {isAccent ? <span className="text-accent">{w}</span> : w}
          {i < titleWords.length - 1 ? ' ' : ''}
        </React.Fragment>
      )
    })
  }

  return (
    <div
      className={`mb-6 sm:mb-10 ${
        isCenter ? '' : 'flex items-end justify-between gap-4'
      }`}
    >
      {isCenter ? (
        <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr_auto] sm:items-center gap-4">
          {/* Left: eyebrow pill */}
          {eyebrow ? (
            <div className="flex justify-center sm:justify-start">
              <span className="inline-flex items-center gap-2 bg-accent text-primary text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-full border border-accent-dark/30 shadow-sm">
                {Icon ? <Icon className="text-sm" /> : <FaTh className="text-sm" />}
                {eyebrow}
              </span>
            </div>
          ) : (
            <div />
          )}

          {/* Center: title + subtitle */}
          <div className="text-center mx-auto max-w-2xl">
            <h2 className="section-title">
              {renderTitle()}
            </h2>
            {subtitle && (
              <p className="font-pop text-sm sm:text-base text-gray-500 mt-3 max-w-xl mx-auto">
                {subtitle}
              </p>
            )}
          </div>

          {/* Right: view all button */}
          {viewAll ? (
            <div className="flex justify-center sm:justify-end">
              <Link
                to={viewAll}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition-colors group"
              >
                {t('viewAllProducts')}
                <span className="flex items-center justify-center w-5 h-5 rounded-full bg-accent text-primary group-hover:translate-x-1 transition-transform">
                  <FaArrowRight className="text-[9px]" />
                </span>
              </Link>
            </div>
          ) : (
            <div />
          )}
        </div>
      ) : (
        <>
          <div>
            {eyebrow && (
              <div>
                <span className="inline-flex items-center gap-2 bg-accent text-primary text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-full border border-accent-dark/30 shadow-sm">
                  {Icon ? <Icon className="text-sm" /> : <FaTh className="text-sm" />}
                  {eyebrow}
                </span>
              </div>
            )}
            <div className="flex items-center gap-4 mt-5">
              <h2 className="section-title relative inline-block">{renderTitle()}</h2>
            </div>
            {subtitle && (
              <p className="font-pop text-sm sm:text-base text-gray-500 mt-4 max-w-xl">
                {subtitle}
              </p>
            )}
          </div>
          {viewAll && (
            <Link
              to={viewAll}
              className="hidden sm:inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-accent transition-colors shrink-0 group"
            >
              {t('viewAllPlain')}
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-accent text-primary group-hover:translate-x-1 transition-transform">
                <FaArrowRight className="text-[10px]" />
              </span>
            </Link>
          )}
        </>
      )}
    </div>
  )
}

export default SectionHeader
