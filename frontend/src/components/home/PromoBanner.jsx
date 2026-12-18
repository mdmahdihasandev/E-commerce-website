import React, { useMemo } from 'react'
import { useSelector } from 'react-redux'
import { useTranslation } from '../../hooks/useTranslation'
import { Link } from 'react-router'
import Container from '../layout/Container'
import useCountdown from '../../hooks/useCountdown'
import { FaBolt, FaArrowRight } from 'react-icons/fa'
import { selectStorePromoBanner } from '../../slices/storeDataSlice'
import { isSupabaseCatalogConfigured } from '../../services/supabaseProducts'

const PromoBanner = () => {
  const { t } = useTranslation()
  const promo = useSelector(selectStorePromoBanner)
  const target = useMemo(() => {
    const d = new Date()
    d.setDate(d.getDate() + 7)
    d.setHours(23, 59, 0, 0)
    return d.toISOString()
  }, [])

  const { days, hours, minutes, seconds } = useCountdown(promo?.targetDate || target)
  const units = [
    { label: t('days'), value: days },
    { label: t('hours'), value: hours },
    { label: t('minutes'), value: minutes },
    { label: t('seconds'), value: seconds },
  ]

  if (isSupabaseCatalogConfigured && (!promo || !promo.active)) return null

  return (
    <Container className="py-10 sm:py-14">
      <div className="relative overflow-hidden rounded-2xl bg-primary text-white">
        <div
          className="absolute inset-0 opacity-[0.08] pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, #FFC928 1px, transparent 0)', backgroundSize: '26px 26px' }}
        />
        <div className="absolute -right-16 -top-16 w-72 h-72 rounded-full bg-accent/10 blur-3xl" />

        <div className="relative z-10 grid md:grid-cols-2 items-center gap-8 p-6 sm:p-10 lg:p-12">
          <div className="order-2 md:order-1">
            <span className="inline-flex items-center gap-2 bg-accent text-primary rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider">
              <FaBolt /> {promo?.badge || t('dealOfWeek')}
            </span>
            <h2 className="font-pop font-extrabold text-2xl sm:text-3xl lg:text-4xl mt-5 text-white leading-tight">
              {promo ? <>{promo.headlineBefore} <span className="text-accent">{promo.headlineHighlight}</span> {promo.headlineAfter}</> : <>{t('promoHeadlineBefore')} <span className="text-accent">{t('promoHeadlineHighlight')}</span> {t('promoHeadlineAfter')}</>}
            </h2>
            <p className="font-pop text-white/70 text-sm sm:text-base mt-3 max-w-md">
              {promo?.description || t('promoDesc')}
            </p>

            {/* Countdown */}
            <div className="flex gap-2.5 sm:gap-3 mt-6">
              {units.map((u) => (
                <div key={u.label} className="bg-white/10 backdrop-blur rounded-xl px-3 sm:px-4 py-2.5 text-center min-w-[62px]">
                  <div className="font-pop font-bold text-xl sm:text-2xl text-accent leading-none">
                    {String(u.value ?? 0).padStart(2, '0')}
                  </div>
                  <div className="font-pop text-[10px] sm:text-xs text-white/60 mt-1 uppercase tracking-wide">{u.label}</div>
                </div>
              ))}
            </div>

            <Link
              to={promo?.ctaTo || '/shop?sale=true'}
              className="btn-accent px-7 py-3 text-sm mt-7 shadow-lg shadow-accent/20"
            >
              {promo?.ctaLabel || t('shopDeals')} <FaArrowRight className="text-xs" />
            </Link>
          </div>
          {promo?.image && <img src={promo.image} alt="" loading="lazy" className="order-1 md:order-2 w-full h-52 md:h-72 object-cover rounded-xl" />}
        </div>
      </div>
    </Container>
  )
}

export default PromoBanner
