import React from 'react'
import { Link } from 'react-router'
import { useSelector } from 'react-redux'
import { useTranslation } from '../../hooks/useTranslation'
import Container from '../layout/Container'
import { Swiper, SwiperSlide } from 'swiper/react'
import 'swiper/css'
import 'swiper/css/pagination'
import { Autoplay, Pagination } from 'swiper/modules'
import { FaArrowRight, FaStar } from 'react-icons/fa'
import { HiOutlineBadgeCheck } from 'react-icons/hi'
import { selectActiveHeroBanners } from '../../slices/storeDataSlice'
import { HERO_BANNERS_BN } from '../../data/siteTranslationsBn'

const HeroSlider = () => {
  const activeBanners = useSelector(selectActiveHeroBanners)
  const slides = activeBanners
  const { t, language } = useTranslation()
  if (!slides.length) return null

  return (
    <section className="bg-primary relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.07] pointer-events-none"
        style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, #FFC928 1px, transparent 0)', backgroundSize: '28px 28px' }}
      />
      <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-accent/10 blur-3xl" />
      <div className="absolute -bottom-32 -left-24 w-96 h-96 rounded-full bg-primary-light/40 blur-3xl" />

      <Container noMobileMargin>
        <Swiper
          modules={[Pagination]}
          pagination={{ clickable: true, el: '.hero-pagination' }}
          autoplay={{ delay: 5500, disableOnInteraction: false }}
          loop={slides.length > 1}
          className="relative z-10"
        >
          {slides.map((s, idx) => {
            const bn = language === 'bn' ? HERO_BANNERS_BN[s.id] : null
            const eyebrow = bn?.eyebrow || s.eyebrow
            const title = bn?.title || s.title
            const highlight = bn?.highlight || s.highlight
            const subtitle = bn?.subtitle || s.subtitle
            const ctaLabel = bn?.ctaLabel || s.ctaLabel || s.cta?.label || t('shopNow')
            const secondaryLabel = bn?.secondaryLabel || s.secondaryLabel || s.secondary?.label

            return (
              <SwiperSlide key={s.id || s.highlight}>
                <div className="grid md:grid-cols-2 items-center gap-8 md:gap-6 py-12 md:py-16 lg:py-20">
                  <div className="text-white text-center md:text-left order-2 md:order-1">
                    <span className="inline-flex items-center gap-2 bg-accent/15 text-accent border border-accent/30 rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider">
                      <HiOutlineBadgeCheck /> {eyebrow}
                    </span>
                    <h1 className="font-pop font-extrabold text-3xl sm:text-4xl lg:text-5xl xl:text-[56px] leading-[1.1] text-white mt-5">
                      {title}{' '}
                      <span className="text-accent">{highlight}</span>
                    </h1>
                    <p className="font-pop text-white/70 text-sm sm:text-base mt-4 max-w-lg mx-auto md:mx-0 leading-relaxed">
                      {subtitle}
                    </p>
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mt-7">
                      <Link
                        to={s.ctaTo || s.cta?.to || '/shop'}
                        className="btn-accent px-7 py-3 text-sm shadow-lg shadow-accent/20"
                      >
                        {ctaLabel} <FaArrowRight className="text-xs" />
                      </Link>
                      {secondaryLabel && (
                        <Link
                          to={s.secondaryTo || s.secondary?.to || '/shop'}
                          className="inline-flex items-center gap-2 border border-white/30 text-white font-semibold rounded-full px-7 py-3 text-sm hover:bg-white hover:text-primary transition-all duration-300"
                        >
                          {secondaryLabel}
                        </Link>
                      )}
                    </div>

                    <div className="flex items-center justify-center md:justify-start gap-6 mt-8 text-white/70">
                      <div className="flex items-center gap-2">
                        <div className="flex text-amber-300">
                          {[...Array(5)].map((_, i) => <FaStar key={i} size={12} />)}
                        </div>
                        <span className="text-xs font-pop">{t('heroRatedBadge')}</span>
                      </div>
                    </div>
                  </div>

                  <div className="order-1 md:order-2 flex justify-center">
                    <div className="relative w-64 sm:w-80 lg:w-[26rem] aspect-square">
                      <div className="absolute inset-0 rounded-full bg-accent/20 blur-2xl" />
                      {s.image && <img
                        src={s.image}
                        alt={`${title} ${highlight}`}
                        loading={idx === 0 ? 'eager' : 'lazy'}
                        decoding="async"
                        fetchPriority={idx === 0 ? 'high' : undefined}
                        className="relative z-10 w-full h-full object-contain animate-[float_5s_ease-in-out_infinite] drop-shadow-2xl"
                      />}
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            )
          })}
          <div className="hero-pagination flex justify-center gap-2 pb-6 relative z-10" />
        </Swiper>
      </Container>
    </section>
  )
}

export default HeroSlider
