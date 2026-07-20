'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Fire, Clock, Tag, ArrowRight, Sparkle } from '@phosphor-icons/react'
import { isMartesAppActive } from '@/types/martesApp'

interface MartesHeaderBannerProps {
  forceActive?: boolean
}

export default function MartesHeaderBanner({ forceActive }: MartesHeaderBannerProps) {
  const [timeLeft, setTimeLeft] = useState<{ hours: number; minutes: number; seconds: number }>({
    hours: 0,
    minutes: 0,
    seconds: 0,
  })
  const [active, setActive] = useState<boolean>(false)

  useEffect(() => {
    const isActive = forceActive === true || isMartesAppActive()
    setActive(isActive)

    if (!isActive) return

    const calculateTimeLeft = () => {
      const now = new Date()
      const endOfDay = new Date()
      endOfDay.setHours(23, 59, 59, 999)

      const diff = Math.max(0, endOfDay.getTime() - now.getTime())
      if (diff <= 0 && forceActive !== true) {
        setActive(false)
        return
      }

      const hours = Math.floor(diff / (1000 * 60 * 60))
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((diff % (1000 * 60)) / 1000)

      setTimeLeft({ hours, minutes, seconds })
    }

    calculateTimeLeft()
    const timer = setInterval(calculateTimeLeft, 1000)
    return () => clearInterval(timer)
  }, [forceActive])

  if (!active) return null

  const formatDigits = (val: number) => String(val).padStart(2, '0')

  return (
    <div className="relative w-full overflow-hidden bg-gradient-to-r from-[#02021e] via-[#000050] to-[#02021e] border-b border-[#bb904d]/30 shadow-md text-white">
      {/* Subtle radial gold glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-24 bg-[#bb904d]/10 blur-3xl pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm relative z-10">
        
        {/* Left side: Tag & Title */}
        <div className="flex items-center gap-2.5 flex-wrap justify-center sm:justify-start">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gradient-to-r from-[#bb904d] to-[#d4af37] text-[#02021e] font-extrabold uppercase tracking-wider text-[11px] shadow-sm animate-pulse">
            <Fire size={14} weight="fill" />
            MartesApp Activo
          </span>

          <span className="font-semibold text-amber-100/90 flex items-center gap-1">
            <Sparkle size={14} className="text-[#bb904d]" />
            ¡Descuentos y Ofertas Exclusivas en Papantla hoy!
          </span>
        </div>

        {/* Right side: Countdown & CTA */}
        <div className="flex items-center gap-3.5 flex-wrap justify-center sm:justify-end">
          {/* Temporizador */}
          <div className="flex items-center gap-1.5 bg-[#02021e]/80 border border-[#bb904d]/30 px-3 py-1 rounded-lg text-amber-200/90 font-mono text-xs shadow-inner">
            <Clock size={14} className="text-[#d4af37]" />
            <span>Quedan:</span>
            <span className="font-bold text-white">
              {formatDigits(timeLeft.hours)}h {formatDigits(timeLeft.minutes)}m {formatDigits(timeLeft.seconds)}s
            </span>
          </div>

          {/* Botón Explorar */}
          <Link
            href="/martes-app"
            className="inline-flex items-center gap-1.5 bg-[#814739] hover:bg-[#bb904d] text-white px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shadow-md border border-white/10 group"
          >
            <Tag size={14} weight="bold" />
            Ver Ofertas
            <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

      </div>
    </div>
  )
}
