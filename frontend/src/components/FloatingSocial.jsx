import React, { useState } from 'react'
import { FaWhatsapp, FaTimes, FaCommentAlt } from 'react-icons/fa'
import { FaFacebookMessenger } from 'react-icons/fa6'
import { whatsappLink, site } from '../config/site'
import { useTranslation } from '../hooks/useTranslation'

const messengerHandle = site.social.facebook
  ? site.social.facebook.replace(/^https?:\/\/(www\.)?facebook\.com\//, '')
  : 'fungearbd'

const FloatingSocial = () => {
  const [open, setOpen] = useState(false)
  const { language } = useTranslation()

  const socials = [
    {
      name: language === 'bn' ? 'হোয়াটসঅ্যাপ' : 'WhatsApp',
      href: whatsappLink(),
      icon: FaWhatsapp,
      hoverColor: 'hover:bg-[#25D366]',
    },
    {
      name: language === 'bn' ? 'মেসেঞ্জার' : 'Messenger',
      href: `https://m.me/${messengerHandle}`,
      icon: FaFacebookMessenger,
      hoverColor: 'hover:bg-[#0084FF]',
    },
  ]

  return (
    <div className="fixed bottom-5 right-4 sm:bottom-7 sm:right-6 z-50 flex flex-col items-end gap-3">
      {/* Expanded social icons */}
      <div
        className={`flex flex-col items-center gap-2.5 transition-all duration-300 ${
          open ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        {socials.map((s) => (
          <a
            key={s.name}
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${s.name} FunGearBD`}
            title={s.name}
            className={`relative group flex items-center justify-center w-11 h-11 rounded-full bg-white text-gray-700
                        shadow-md hover:text-white ${s.hoverColor}
                        transition-all duration-200 hover:scale-110`}
          >
            <s.icon className="text-lg" />
            <span className="absolute right-14 bg-gray-900 text-white text-xs font-pop font-medium px-2.5 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              {s.name}
            </span>
          </a>
        ))}
      </div>

      {/* Main toggle button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Close social menu' : 'Open social menu'}
        className="relative flex items-center justify-center w-14 h-14 rounded-full
                   bg-[#25D366] text-white shadow-lg shadow-[#25D366]/40
                   hover:bg-[#1ebe5b] transition-all duration-300"
      >
        <span className="absolute inset-0 rounded-full bg-[#25D366] animate-ping opacity-25" />
        <span className="relative transition-transform duration-300" style={{ transform: open ? 'rotate(90deg)' : 'rotate(0deg)' }}>
          {open ? <FaTimes className="text-xl" /> : <FaCommentAlt className="text-xl" />}
        </span>
      </button>
    </div>
  )
}

export default FloatingSocial
