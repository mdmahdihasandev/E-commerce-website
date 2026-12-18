import React, { useRef, useState } from 'react'
import Container from '../components/layout/Container'
import { Link, NavLink } from 'react-router'
import { useSelector } from 'react-redux'
import { FaBars, FaAngleDown, FaPhone } from 'react-icons/fa'
import { useOutsideClick } from '../hooks/useOutsideClick'
import { selectProductCategories } from '../slices/productSlice'
import { categories as fallbackCategories } from '../data/products'
import { site } from '../config/site'
import { useTranslation } from '../hooks/useTranslation'
import { getLocalizedCategoryName } from '../data/siteTranslationsBn'

const NavDropdown = ({ label, links }) => {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useOutsideClick(ref, () => setOpen(false), open)

  return (
    <div
      className="relative h-full"
      ref={ref}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 lg:gap-1.5 h-full px-2 lg:px-3.5 xl:px-4 text-[13px] lg:text-sm font-medium text-white/90 hover:text-accent transition-colors whitespace-nowrap cursor-pointer"
      >
        <span>{label}</span>
        <FaAngleDown className="text-[10px]" />
      </button>
      {open && (
        <div className="absolute left-0 top-full bg-white text-gray-800 py-2 rounded-b-lg shadow-xl border-t-2 border-accent min-w-[200px] z-50">
          <ul>
            {links.map(({ to, label: linkLabel }) => (
              <li key={to}>
                <Link
                  to={to}
                  onClick={() => setOpen(false)}
                  className="block px-4 py-2.5 text-sm hover:bg-gry hover:text-primary transition-colors"
                >
                  {linkLabel}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

const CategoriesDropdown = ({ categories, onNavigate, label, language }) => {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useOutsideClick(ref, () => setOpen(false), open)

  return (
    <div
      ref={ref}
      className="relative h-full w-[180px] min-[360px]:w-[220px] sm:w-[240px] md:w-[205px] lg:w-[240px] shrink-0"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center justify-between gap-2 w-full h-full px-4 lg:px-5 bg-[#FFC928] text-primary font-pop font-semibold text-sm lg:text-base hover:bg-[#FFC928] transition-colors cursor-pointer"
      >
        <span className="flex items-center gap-2 lg:gap-2.5 min-w-0">
          <FaBars className="hidden md:inline-block text-sm lg:text-base shrink-0" />
          <span className="whitespace-nowrap truncate">{label}</span>
        </span>
        <FaAngleDown className="text-[12px] shrink-0" />
      </button>
      {open && (
        <div className="absolute left-0 right-0 top-full w-full bg-white text-gray-800 py-2 rounded-b-lg shadow-xl border-t-2 border-accent max-h-[70vh] overflow-y-auto z-50">
          <ul>
            {categories.map((cat) => {
              const catName = getLocalizedCategoryName(cat.slug, cat.name, language)
              return (
                <li key={cat.slug}>
                  <Link
                    to={`/shop?category=${cat.slug}`}
                    onClick={() => {
                      setOpen(false)
                      onNavigate?.()
                    }}
                    className="flex items-center gap-2.5 lg:gap-3 px-3.5 lg:px-4 py-2.5 text-[13px] lg:text-sm hover:bg-gry hover:text-primary transition-colors"
                  >
                    {cat.image && (
                      <img
                        src={cat.image}
                        alt={catName}
                        loading="lazy"
                        className="w-5 h-5 lg:w-6 lg:h-6 object-contain shrink-0"
                      />
                    )}
                    <span className="truncate">{catName}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}

const Navbar = () => {
  const [mobileMenu, setMobileMenu] = useState(false)
  const dropdownRefMobileMenu = useRef(null)
  const { t, language } = useTranslation()

  const dynamicCategories = useSelector(selectProductCategories)
  const displayCategories =
    dynamicCategories?.length > 0 ? dynamicCategories : fallbackCategories

  useOutsideClick(dropdownRefMobileMenu, () => setMobileMenu(false), mobileMenu)

  const navLinks = [
    { to: '/', label: t('home') },
    { to: '/shop', label: t('shop') },
    { to: '/about', label: t('aboutUs') },
    { to: '/contact', label: t('contactUs') },
  ]

  const policyLinks = [
    { to: '/privacy-policy', label: t('privacy') },
    { to: '/terms', label: t('terms') },
    { to: '/return-refund', label: t('returnRefund') },
  ]

  const linkClass = ({ isActive }) =>
    `group relative flex items-center h-full px-2 lg:px-3.5 xl:px-4 text-[13px] lg:text-sm font-medium font-pop whitespace-nowrap transition-colors ${
      isActive ? 'text-[#FFC928]' : 'text-white/90 hover:text-[#FFC928]'
    }`

  return (
    <div className="bg-[#10265B] text-white shadow-md">
      <Container noMobileMargin className="px-0">
        <div className="flex items-stretch w-full h-14 lg:h-16">
          {/* All Categories (always visible) */}
          <CategoriesDropdown
            categories={displayCategories}
            label={t('allCategories')}
            language={language}
          />

          {/* Tablet & Desktop nav links (PC-like view on md+, compact spacing on md) */}
          <nav className="hidden md:flex flex-1 items-stretch justify-center md:gap-0.5 lg:gap-3 xl:gap-6 min-w-0">
            {navLinks.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={linkClass}
              >
                {({ isActive }) => (
                  <>
                    <span>{label}</span>
                    <span
                      className={`absolute left-1/2 -translate-x-1/2 bottom-0 h-0.5 bg-accent transition-all duration-300 ${
                        isActive ? 'w-1/2' : 'w-0 group-hover:w-1/2'
                      }`}
                    />
                  </>
                )}
              </NavLink>
            ))}
            <div className="flex items-stretch">
              <NavDropdown label={t('policies')} links={policyLinks} />
            </div>
          </nav>

          {/* Tablet & Desktop phone number */}
          <a
            href={site.contact.phoneHref}
            className="hidden md:flex items-center gap-1.5 lg:gap-2 px-2.5 lg:px-4 text-xs lg:text-sm font-medium text-white/90 hover:text-accent transition-colors font-pop whitespace-nowrap shrink-0"
          >
            <FaPhone className="text-accent text-[11px] lg:text-xs shrink-0" />
            <span>{site.contact.phone}</span>
          </a>

          {/* Mobile-only menu toggle (hidden on tablet md+ and desktop) */}
          <div className="md:hidden ml-auto flex items-center pr-4">
            <button
              onClick={() => setMobileMenu(true)}
              className="p-2 text-white hover:text-accent transition-colors"
              aria-label="Open navigation menu"
            >
              <FaBars className="text-xl" />
            </button>
          </div>
        </div>
      </Container>

      {/* Mobile-only slide-over menu (without All Categories) */}
      {mobileMenu && (
        <div className="fixed inset-0 bg-black/60 z-50 md:hidden">
          <div
            ref={dropdownRefMobileMenu}
            className="fixed top-0 left-0 h-full w-[280px] sm:w-[320px] bg-white text-gray-800 p-5 overflow-y-auto shadow-2xl flex flex-col justify-between"
          >
            <div>
              <div className="flex justify-between items-center pb-4 mb-4 border-b border-gray-200">
                <span className="font-bold font-pop text-lg text-primary">{t('menu')}</span>
                <button
                  onClick={() => setMobileMenu(false)}
                  className="text-gray-500 hover:text-black font-bold text-2xl"
                  aria-label="Close menu"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-5 font-pop">
                <div>
                  <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                    {t('browse')}
                  </h4>
                  <ul className="space-y-1.5 text-sm font-medium">
                    {navLinks.map((l) => (
                      <li key={l.to}>
                        <Link
                          to={l.to}
                          onClick={() => setMobileMenu(false)}
                          className="block py-1.5 hover:text-primary"
                        >
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-gray-200">
                  <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                    {t('policies')}
                  </h4>
                  <ul className="space-y-1.5 text-sm font-medium">
                    {policyLinks.map((l) => (
                      <li key={l.to}>
                        <Link
                          to={l.to}
                          onClick={() => setMobileMenu(false)}
                          className="block py-1.5 hover:text-primary"
                        >
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-gray-200">
                  <a
                    href={site.contact.phoneHref}
                    onClick={() => setMobileMenu(false)}
                    className="inline-flex items-center gap-2.5 py-1.5 text-sm font-semibold text-primary hover:text-primary-dark transition-colors"
                  >
                    <span className="w-8 h-8 rounded-full bg-accent text-primary flex items-center justify-center shrink-0">
                      <FaPhone className="text-xs" />
                    </span>
                    <span>{site.contact.phone}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Navbar
