'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { Globe } from '@phosphor-icons/react'
import { useLanguage } from '@/context/LanguageContext'
import { isMartesAppActive } from '@/types/martesApp'

export default function Header() {
  const { language, setLanguage, t } = useLanguage()
  const [showMartes, setShowMartes] = useState(false)

  useEffect(() => {
    setShowMartes(isMartesAppActive())
  }, [])

  const toggleLanguage = () => {
    setLanguage(language === 'es' ? 'en' : 'es')
  }

  return (
    <header className="sticky top-0 z-50 bg-gradient-to-r from-[#02021e] via-[#000050] to-[#02021e] backdrop-blur-md text-white shadow-md w-full border-b border-[#bb904d]/20 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)]">
      <div className="max-w-7xl mx-auto px-4 py-3.5 flex items-center justify-between gap-4">

        {/* Logo Canaco Izquierda */}
        <div className="flex items-center">
          <Image
            src="/pictures/canaco.png"
            alt="Logo Canaco"
            width={38}
            height={38}
            className="object-contain flex-shrink-0 opacity-90"
          />
        </div>

        {/* Contenedor central: mipapantla svg */}
        <div className="flex-1 flex justify-center max-w-xs md:max-w-md mx-auto">
          <img
            src="/icons/mipapantla.svg"
            alt="MiPapantla"
            className="h-8 sm:h-10 w-auto object-contain brightness-0 invert"
          />
        </div>

        {/* Acciones de la derecha: MartesApp + Idioma */}
        <div className="flex items-center gap-2">
          {showMartes && (
            <a
              href="/martes-app"
              className="flex items-center gap-1.5 bg-gradient-to-r from-[#bb904d] via-[#d4af37] to-[#bb904d] hover:brightness-110 text-[#02021e] px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all shadow-md animate-pulse"
            >
              <span>🔥</span>
              <span>MartesApp</span>
            </a>
          )}

          <button
            className="flex items-center gap-1.5 bg-[#814739] hover:bg-[#bb904d] px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shadow-[inset_0_1px_0_0_rgba(255,255,255,0.15)] border border-[#814739]/50"
            onClick={toggleLanguage}
          >
            <Globe size={14} weight="regular" />
            {t('btn.language')}
          </button>
        </div>
      </div>

      {/* Línea decorativa dorada */}
      <div className="h-[2px] bg-gradient-to-r from-transparent via-[#bb904d] to-transparent opacity-80" />
    </header>
  )
}
