import React from 'react'
import { useSelector } from 'react-redux'
import Container from './layout/Container'
import Logo from './Logo'
import cod from '../assets/images/payment/COD.webp'
import bkesh from '../assets/images/payment/bkesh.webp'
import nagad from '../assets/images/payment/nagad.webp'
import { Link } from 'react-router'
import { FaFacebookF, FaInstagram, FaYoutube, FaTiktok, FaMapMarkerAlt, FaEnvelope, FaPhoneAlt, FaWhatsapp } from 'react-icons/fa'
import { site, whatsappLink } from '../config/site'
import { categories as fallbackCategories } from '../data/products'
import { selectProductCategories } from '../slices/productSlice'
import { selectSiteSettings } from '../slices/storeDataSlice'
import { useTranslation } from '../hooks/useTranslation'
import { getLocalizedCategoryName } from '../data/siteTranslationsBn'

const socials = [
  { href: "https://www.facebook.com/fungearbd.official", icon: FaFacebookF, label: 'Facebook' },
  { href: site.social.instagram, icon: FaInstagram, label: 'Instagram' },
  { href: site.social.youtube, icon: FaYoutube, label: 'YouTube' },
  { href: site.social.tiktok, icon: FaTiktok, label: 'TikTok' },
]
const paymentLogos = { cod, bkash: bkesh, nagad }

const Footer = () => {
  const dynamicCategories = useSelector(selectProductCategories)
  const settings = useSelector(selectSiteSettings)
  const { t, language } = useTranslation()
  const paymentMethods = (settings?.paymentMethods?.length
    ? settings.paymentMethods
    : [
        { id: 'cod', name: 'Cash on Delivery', enabled: true },
        { id: 'bkash', name: 'bKash', enabled: true },
        { id: 'nagad', name: 'Nagad', enabled: true },
        { id: 'bank', name: 'Bank transfer', enabled: true },
      ]).filter((method) => method.enabled && ['cod', 'bkash', 'nagad', 'bank'].includes(method.id))
  const displayCategories = dynamicCategories?.length > 0 ? dynamicCategories : fallbackCategories
  const contactPhone = settings?.contactPhone || site.contact.phone
  const contactEmail = settings?.contactEmail || site.contact.email
  const contactAddress =
    language === 'bn'
      ? t('contactAddressVal')
      : settings?.contactAddress || site.contact.address
  const shortDescription =
    language === 'bn'
      ? t('footerShortDesc')
      : settings?.shortDescription || site.shortDescription

  return (
    <footer className="bg-primary text-white mt-16">
      {/* Top strip */}
      <div className="border-b border-white/10">
        <Container>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 py-8">
            {[
              { icon: FaPhoneAlt, title: t('callSupport'), value: contactPhone, href: `tel:${contactPhone.replace(/[^+\d]/g, '')}` },
              { icon: FaEnvelope, title: t('emailUs'), value: contactEmail, href: `mailto:${contactEmail}` },
              { icon: FaMapMarkerAlt, title: t('visitStore'), value: contactAddress },
              { icon: FaWhatsapp, title: t('whatsappOrder'), value: t('messageUsAnytime'), href: whatsappLink() },
            ].map(({ icon: Icon, title, value, href }) => {
              const inner = (
                <div className="flex items-start gap-3">
                  <span className="w-11 h-11 rounded-full bg-accent text-primary flex items-center justify-center shrink-0">
                    <Icon className="text-lg" />
                  </span>
                  <span className="font-pop">
                    <span className="block text-xs uppercase tracking-wider text-white/50">{title}</span>
                    <span className="block text-sm text-white/90 mt-0.5">{value}</span>
                  </span>
                </div>
              )
              return href ? (
                <a key={title} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className="hover:opacity-90 transition-opacity">
                  {inner}
                </a>
              ) : (
                <div key={title}>{inner}</div>
              )
            })}
          </div>
        </Container>
      </div>

      {/* Main footer */}
      <Container>
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-10 sm:gap-10 py-12">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-4">
            <Link
              to="/"
              onClick={() => window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })}
              className="inline-block cursor-pointer"
              aria-label="FunGearBD home"
            >
              <Logo variant="light" />
            </Link>
            <p className="max-w-[340px] text-sm text-white/60 my-5 leading-6 font-pop">
              {shortDescription}
            </p>
            <div className="flex items-center gap-3">
              {socials.map(({ href, icon: Icon, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white/80 hover:bg-accent hover:text-primary transition-colors"
                >
                  <Icon className="text-sm" />
                </a>
              ))}
            </div>
          </div>

          {/* Shop */}
          <div className="lg:col-span-2">
            <h5 className="font-semibold text-white mb-5 font-pop">{t('shop')}</h5>
            <ul className="text-sm text-white/60 space-y-3 font-pop">
              <li><Link to="/shop" className="hover:text-accent transition-colors">{t('allProducts')}</Link></li>
              <li><Link to="/shop?sale=true" className="hover:text-accent transition-colors">{t('hotDeals')}</Link></li>
              <li><Link to="/wishlist" className="hover:text-accent transition-colors">{t('wishlist')}</Link></li>
              <li><Link to="/cart" className="hover:text-accent transition-colors">{t('shoppingCart')}</Link></li>
              <li><Link to="/checkout" className="hover:text-accent transition-colors">{t('checkout')}</Link></li>
            </ul>
          </div>

          {/* Help */}
          <div className="lg:col-span-2">
            <h5 className="font-semibold text-white mb-5 font-pop">{t('help')}</h5>
            <ul className="text-sm text-white/60 space-y-3 font-pop">
              <li><Link to="/about" className="hover:text-accent transition-colors">{t('aboutUs')}</Link></li>
              <li><Link to="/contact" className="hover:text-accent transition-colors">{t('contactUs')}</Link></li>
              <li><Link to="/faq" className="hover:text-accent transition-colors">{t('faqs')}</Link></li>
              <li><Link to="/blog" className="hover:text-accent transition-colors">{t('blog')}</Link></li>
              <li><Link to="/return-refund" className="hover:text-accent transition-colors">{t('returnRefund')}</Link></li>
              <li><Link to="/account/tracking" className="hover:text-accent transition-colors">{t('trackOrder')}</Link></li>
            </ul>
          </div>

          {/* Categories */}
          <div className="lg:col-span-2">
            <h5 className="font-semibold text-white mb-5 font-pop">{t('categories')}</h5>
            <ul className="text-sm text-white/60 space-y-3 font-pop">
              {displayCategories.slice(0, 8).map((c) => (
                <li key={c.slug}>
                  <Link to={`/shop?category=${c.slug}`} className="hover:text-accent transition-colors">
                    {getLocalizedCategoryName(c.slug, c.name, language)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal + payment */}
          <div className="lg:col-span-2">
            <h5 className="font-semibold text-white mb-5 font-pop">{t('legal')}</h5>
            <ul className="text-sm text-white/60 space-y-3 font-pop">
              <li><Link to="/privacy-policy" className="hover:text-accent transition-colors">{t('privacy')}</Link></li>
              <li><Link to="/terms" className="hover:text-accent transition-colors">{t('termsConditions')}</Link></li>
              <li><Link to="/return-refund" className="hover:text-accent transition-colors">{t('returnRefund')}</Link></li>
            </ul>
          </div>
        </div>
      </Container>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <Container>
          <div className="py-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-white/50 font-pop text-center md:text-left">
              © {new Date().getFullYear()} {site.name}. {t('allRightsReservedFull')}
            </p>
            <div className="flex items-center justify-center gap-1.5 flex-wrap mt-4">
              {paymentMethods.map((method) => paymentLogos[method.id]
                ? <img key={method.id} src={paymentLogos[method.id]} alt={method.name} className="h-10 w-16 object-contain" />
                : <span key={method.id} className="px-2.5 py-1.5 rounded-md bg-white/10 border border-white/15 text-[10px] font-semibold text-white/80">{method.name}</span>)}
            </div>
          </div>
        </Container>
      </div>
    </footer>
  )
}

export default Footer
