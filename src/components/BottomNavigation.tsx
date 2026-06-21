'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useLanguage } from '@/context/LanguageContext'
import { motion } from 'framer-motion'
import { 
  MapTrifold, 
  ShieldCheck, 
  House, 
  Bus, 
  ChatCircleText 
} from '@phosphor-icons/react'

const navigationItems = [
  {
    id: 'mapa',
    translationKey: 'nav.mapa',
    href: '/mapa',
    Icon: MapTrifold
  },
  {
    id: 'seguridad',
    translationKey: 'nav.seguridad',
    href: '/seguridad',
    Icon: ShieldCheck
  },
  {
    id: 'turismo',
    translationKey: 'nav.turismo',
    href: '/',
    Icon: House
  },
  {
    id: 'transporte',
    translationKey: 'nav.transporte',
    href: '/transporte',
    Icon: Bus
  },
  {
    id: 'contacto',
    translationKey: 'nav.contacto',
    href: '/contacto',
    Icon: ChatCircleText
  }
]

export default function BottomNavigation() {
  const pathname = usePathname()
  const { t } = useLanguage()

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-lg">
      {/* Outer shadow glow and premium layout */}
      <nav className="relative bg-gradient-to-r from-[#02021e]/90 via-[#000050]/90 to-[#02021e]/90 backdrop-blur-xl border border-white/10 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.5)] px-2 py-1">
        <div className="flex justify-around items-center h-14 relative">
          {navigationItems.map((item) => {
            // Match exact path, or root path
            const isActive = item.href === '/' 
              ? pathname === '/' 
              : pathname.startsWith(item.href)

            const { Icon } = item

            return (
              <Link
                key={item.id}
                href={item.href}
                className="relative flex flex-col items-center justify-center flex-1 h-full select-none"
              >
                {isActive && (
                  // Bubble Active Design with layoutId for sliding transition
                  <motion.div
                    layoutId="navbar-active-indicator"
                    transition={{ type: 'spring', stiffness: 350, damping: 26 }}
                    className="absolute -top-7 flex flex-col items-center z-20"
                  >
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#bb904d] to-[#814739] flex items-center justify-center shadow-lg shadow-[#bb904d]/40 border-2 border-[#000045] transform scale-110 animate-bounceSubtle">
                      <Icon size={24} weight="duotone" className="text-white" />
                    </div>
                    <span className="text-[10px] font-bold text-[#bb904d] mt-1 tracking-wider whitespace-nowrap">
                      {t(item.translationKey)}
                    </span>
                  </motion.div>
                )}

                {/* Always render the content, but hide or mute it depending on active state */}
                <div 
                  className={`flex flex-col items-center justify-center transition-all duration-300 ${
                    isActive ? 'opacity-0 scale-50 pointer-events-none' : 'text-slate-400 hover:text-white opacity-100 scale-100'
                  }`}
                >
                  <Icon size={22} weight="regular" className="mb-0.5" />
                  <span className="text-[9px] font-medium tracking-tight">
                    {t(item.translationKey)}
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
