'use client'

import { useState, useEffect, useMemo } from 'react'
import Header from '@/components/Header'
import BottomNavigation from '@/components/BottomNavigation'
import MartesHeaderBanner from '@/components/martes-app/MartesHeaderBanner'
import Breadcrumbs from '@/components/Breadcrumbs'
import promotionsData from '@/data/promotions.json'
import type { MartesPromotion, DiscountType } from '@/types/martesApp'
import { isMartesAppActive } from '@/types/martesApp'
import {
  Fire,
  Copy,
  Check,
  WhatsappLogo,
  Storefront,
  MagnifyingGlass,
  Funnel,
  Gift,
  Ticket,
  Info
} from '@phosphor-icons/react'
import { toast } from 'sonner'

export default function MartesAppPage() {
  const [promotions] = useState<MartesPromotion[]>(promotionsData as MartesPromotion[])
  const [selectedFilter, setSelectedFilter] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const [isTuesdayActive, setIsTuesdayActive] = useState<boolean>(false)

  useEffect(() => {
    setIsTuesdayActive(isMartesAppActive())
  }, [])

  const categories = useMemo(() => {
    const set = new Set(promotions.map((p) => p.category))
    return ['all', ...Array.from(set)]
  }, [promotions])

  const filteredPromotions = useMemo(() => {
    return promotions.filter((p) => {
      const matchCategory = selectedFilter === 'all' || p.category === selectedFilter
      const matchQuery =
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase())
      return matchCategory && matchQuery
    })
  }, [promotions, selectedFilter, searchQuery])

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code)
    setCopiedCode(code)
    toast.success(`Código ${code} copiado al portapapeles`)
    setTimeout(() => setCopiedCode(null), 3000)
  }

  const getDiscountBadgeColor = (type: DiscountType) => {
    switch (type) {
      case '2x1':
        return 'bg-[#bb904d]/15 text-[#814739] border-[#bb904d]/40'
      case 'percentage':
        return 'bg-emerald-500/15 text-emerald-800 border-emerald-500/30'
      case 'free_shipping':
        return 'bg-sky-500/15 text-sky-800 border-sky-500/30'
      case 'special_combo':
        return 'bg-purple-500/15 text-purple-800 border-purple-500/30'
      default:
        return 'bg-[#bb904d]/15 text-[#814739] border-[#bb904d]/40'
    }
  }

  return (
    <div className="min-h-screen bg-transparent text-[#2c363b] flex flex-col">
      <Header />
      <MartesHeaderBanner />

      <main className="container mx-auto px-4 py-4 pb-24 space-y-6">
        
        {/* Breadcrumbs homologado */}
        <Breadcrumbs steps={[{ label: 'MartesApp Promociones' }]} />

        {/* Notificación informativa si NO es martes */}
        {!isTuesdayActive && (
          <div className="flex items-center gap-3 bg-[#bb904d]/10 border border-[#bb904d]/30 text-[#814739] p-4 rounded-xl text-xs sm:text-sm">
            <Info size={20} className="shrink-0 text-[#bb904d]" />
            <div>
              <strong>MartesApp se activa automáticamente cada martes.</strong> Revisa el catálogo a continuación para conocer las promociones de la semana. Puedes probar la vista previa activada con <code className="bg-[#bb904d]/20 px-1 rounded font-mono">?testMartes=true</code> en la URL.
            </div>
          </div>
        )}

        {/* Hero Header Homologado con MiPapantla */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#02021e] via-[#000050] to-[#02021e] p-6 sm:p-10 border border-[#bb904d]/30 shadow-lg text-white">
          {/* Resplandor decorativo dorado */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-[#bb904d]/15 blur-3xl pointer-events-none rounded-full" />
          
          <div className="relative z-10 max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-[#bb904d] to-[#d4af37] text-[#02021e] text-xs font-extrabold uppercase tracking-wide shadow-sm">
              <Fire size={16} weight="fill" />
              Especial de los Martes en MiPapantla
            </div>
            
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
              Martes<span className="text-[#d4af37]">App</span>: Promociones & Descuentos
            </h1>
            
            <p className="text-sm sm:text-base text-gray-200 leading-relaxed font-normal">
              Aprovecha las promociones exclusivas de los negocios locales de Papantla. 
              Copia tu código de descuento o pide directamente por WhatsApp.
            </p>
          </div>

          <div className="h-[2px] bg-gradient-to-r from-transparent via-[#bb904d] to-transparent opacity-80 mt-6" />
        </section>

        {/* Contenedor de Filtros y Búsqueda Homologado */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-white/70 backdrop-blur-md p-4 rounded-2xl border border-gray-150 shadow-sm">
          
          {/* Buscador */}
          <div className="relative flex-1">
            <MagnifyingGlass size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por negocio o platillo..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-[#2c363b] placeholder-gray-400 focus:outline-none focus:border-[#bb904d] focus:ring-1 focus:ring-[#bb904d] shadow-sm transition-all"
            />
          </div>

          {/* Categorías Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 no-scrollbar">
            <Funnel size={16} className="text-[#bb904d] shrink-0" />
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedFilter(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
                  selectedFilter === cat
                    ? 'bg-[#814739] text-white border-[#814739] font-bold shadow-sm'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-[#bb904d] hover:bg-gray-50'
                }`}
              >
                {cat === 'all' ? 'Todas las Ofertas' : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Grid de Promociones Homologado con BusinessCard / Premium Glass */}
        {filteredPromotions.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPromotions.map((promo) => {
              const waText = encodeURIComponent(
                `¡Hola ${promo.businessName}! Vi su oferta de MartesApp en MiPapantla: "${promo.title}" ${
                  promo.promoCode ? `(Código: ${promo.promoCode})` : ''
                }. Me gustaría hacer un pedido.`
              )
              const waUrl = promo.whatsappNumber
                ? `https://wa.me/52${promo.whatsappNumber}?text=${waText}`
                : `https://wa.me/?text=${waText}`

              return (
                <div
                  key={promo.id}
                  className="premium-glass-card premium-glass-hover rounded-2xl p-5 flex flex-col justify-between space-y-4 border border-gray-200/80 shadow-sm"
                >
                  {/* Encabezado del Comercio & Badge de Descuento */}
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-bold text-[#814739] flex items-center gap-1.5 bg-[#814739]/5 px-2.5 py-1 rounded-lg border border-[#814739]/10">
                      <Storefront size={14} className="text-[#bb904d]" />
                      {promo.businessName}
                    </span>

                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold border ${getDiscountBadgeColor(
                        promo.discountType
                      )}`}
                    >
                      {promo.discountValue || promo.discountType}
                    </span>
                  </div>

                  {/* Título & Descripción */}
                  <div className="space-y-1.5 flex-1">
                    <h3 className="text-lg font-bold text-[#2c363b] leading-snug">
                      {promo.title}
                    </h3>
                    <p className="text-xs text-gray-600 leading-relaxed line-clamp-3">
                      {promo.description}
                    </p>
                  </div>

                  {/* Código & CTA WhatsApp Homologados */}
                  <div className="space-y-3 pt-3 border-t border-gray-200/60">
                    {promo.promoCode && (
                      <div className="flex items-center justify-between bg-[#f6f7f5] border border-gray-200 px-3 py-2 rounded-xl text-xs">
                        <span className="font-mono text-[#814739] font-bold flex items-center gap-1.5">
                          <Ticket size={16} className="text-[#bb904d]" />
                          {promo.promoCode}
                        </span>
                        <button
                          onClick={() => handleCopyCode(promo.promoCode!)}
                          className="flex items-center gap-1 text-[11px] font-bold text-gray-600 hover:text-[#814739] transition-colors"
                        >
                          {copiedCode === promo.promoCode ? (
                            <>
                              <Check size={14} className="text-emerald-600" />
                              Copiado
                            </>
                          ) : (
                            <>
                              <Copy size={14} />
                              Copiar
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    {/* Botón WhatsApp Homologado con los Botones Principales de MiPapantla */}
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group relative inline-flex items-center justify-center w-full text-xs rounded-xl bg-[#0f172a] border border-white/10 px-4 py-2.5 font-bold text-white transition-all duration-200 hover:bg-[#1e293b] hover:shadow-lg hover:-translate-y-0.5 hover:shadow-[#bb904d]/25 gap-2"
                    >
                      <WhatsappLogo size={16} weight="fill" className="text-[#25D366]" />
                      Pedir por WhatsApp
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 10 10"
                        height="8"
                        width="8"
                        fill="none"
                        className="mt-0.5 stroke-white stroke-2"
                      >
                        <path
                          d="M0 5h7"
                          className="transition opacity-0 group-hover:opacity-100"
                        />
                        <path
                          d="M1 1l4 4-4 4"
                          className="transition group-hover:translate-x-[3px]"
                        />
                      </svg>
                    </a>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="text-center py-16 bg-white/80 border border-gray-200 rounded-2xl space-y-3">
            <Gift size={44} className="mx-auto text-gray-400" />
            <h3 className="text-base font-bold text-[#2c363b]">No se encontraron ofertas</h3>
            <p className="text-xs text-gray-500">Prueba ajustando el filtro de búsqueda o categoría.</p>
          </div>
        )}
      </main>

      <BottomNavigation />
    </div>
  )
}
