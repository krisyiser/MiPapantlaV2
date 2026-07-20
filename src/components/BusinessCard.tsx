'use client'

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  MapPin, Clock, Phone, Compass, ArrowSquareOut, Star, X, ForkKnife, FileText
} from '@phosphor-icons/react'
import { useOutsideClick } from '@/hooks/use-outside-click'
import GalleryGrid from '@/components/GalleryGrid'
import { useLanguage } from '@/context/LanguageContext'
import { sendGAEvent } from '@next/third-parties/google'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

import type { Business } from '@/lib/fetchBusinesses'
import { isMartesAppActive } from '@/types/martesApp'

interface Props {
  tituloTag?: string
  rating?: number
  negocio: Business
  detailUrl?: string
}

/* =========================
   Helpers para Drive (fallbacks)
   ========================= */
function getDriveId(url?: string): string | null {
  if (!url) return null
  return (
    url.match(/\/d\/([a-zA-Z0-9_-]+)/)?.[1] ||
    url.match(/[?&]id=([a-zA-Z0-9_-]+)/)?.[1] ||
    url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/)?.[1] ||
    null
  )
}
function uniq<T>(arr: T[]) { return Array.from(new Set(arr)) }

/** Dada una URL de imagen, arma variantes confiables (lh3 / uc / proxy) */
function buildImageCandidates(u?: string): string[] {
  if (!u) return []
  const out: string[] = []
  const id = getDriveId(u)
  if (id) {
    out.push(
      `https://lh3.googleusercontent.com/d/${id}=s800`,
      `https://lh3.googleusercontent.com/d/${id}=s1600`,
      `https://drive.google.com/uc?export=download&id=${id}`,
      `https://drive.google.com/thumbnail?id=${id}&sz=w800`,
      `https://drive.google.com/uc?export=view&id=${id}`
    )
  }
  out.push(u)
  try {
    const url = new URL(u)
    const raw = `${url.host}${url.pathname}${url.search}`
    out.push(`https://images.weserv.nl/?url=${encodeURIComponent(raw)}&w=800`)
  } catch { /* ignore */ }
  return uniq(out).filter(Boolean)
}

/* =========================
   Componente principal
   ========================= */
export default function BusinessCard({
  tituloTag = 'Negocio',
  rating = 4,
  negocio,
  detailUrl
}: Props) {
  const uid = useId()
  const router = useRouter()
  const { t } = useLanguage()
  const targetUrl = detailUrl || `/negocio/${negocio.id}`

  // --------- FOTOS DEL NEGOCIO ----------
  const photos = useMemo<string[]>(
    () => Array.isArray(negocio.photos) ? negocio.photos.filter(Boolean) : [],
    [negocio.photos]
  )

  // Candidatos para la portada (solo si hay fotos)
  const coverCandidates = useMemo(
    () => buildImageCandidates(photos[0]),
    [photos]
  )
  const [coverIdx, setCoverIdx] = useState(0)
  useEffect(() => setCoverIdx(0), [coverCandidates])

  // Mostrar/ocultar imagen de portada si todas fallan
  const [showCover, setShowCover] = useState(true)
  useEffect(() => setShowCover(true), [photos])

  const [isMounted, setIsMounted] = useState(false)
  const [showMartes, setShowMartes] = useState(false)
  useEffect(() => {
    setIsMounted(true)
    setShowMartes(isMartesAppActive())
  }, [])

  // --------- EXPANDIBLE (DETALLE) ----------
  const [expanded, setExpanded] = useState(false)
  const modalRef = useRef<HTMLDivElement>(null)
  useOutsideClick(modalRef, () => setExpanded(false))
  const closeExpanded = useCallback(() => setExpanded(false), [])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeExpanded() }
    if (expanded) {
      document.body.style.overflow = 'hidden'
      window.addEventListener('keydown', onKey)
    } else {
      document.body.style.overflow = 'auto'
    }
    return () => {
      document.body.style.overflow = 'auto'
      window.removeEventListener('keydown', onKey)
    }
  }, [expanded, closeExpanded])

  // Evitar que clicks en botones/links abran el modal
  const onCardClick = (e: React.MouseEvent) => {
    const tag = (e.target as HTMLElement).closest('a,button')
    if (tag) return
    
    if (targetUrl) {
      router.push(targetUrl)
      return
    }

    setExpanded(true)
    sendGAEvent('event', 'ver_negocio', {
      negocio_nombre: negocio.nombre,
      categoria: tituloTag
    })
  }

  // --------- GALERÍAS ----------
  const [gridOpen, setGridOpen] = useState(false)
  const openGrid = useCallback(() => setGridOpen(true), [])
  const closeGrid = useCallback(() => setGridOpen(false), [])

  // Menú (imágenes o PDF)
  const hasMenuPhotos = (negocio.menuPhotos?.length || 0) > 0
  const hasMenuPdf = !!negocio.menuPdfUrl
  const [menuOpen, setMenuOpen] = useState(false)
  const openMenuGrid = useCallback(() => setMenuOpen(true), [])
  const closeMenuGrid = useCallback(() => setMenuOpen(false), [])

  // Descripciones
  const descShort = negocio.descripcion || ''
  const fullDesc = negocio.descripcionLarga || negocio.descripcion || ''

  // ---------- CONTENIDO INTERNO DE LA TARJETA ----------
  const cardContent = (
    <>
      <div>
        {/* Portada (si existe) */}
        <div className="relative h-48">
          {showMartes && (
            <div className="absolute top-3 left-3 z-10">
              <Link
                href="/martes-app"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 bg-[#110f08]/90 backdrop-blur-md border border-[#bb904d]/50 text-[#d4af37] px-2.5 py-1 rounded-full text-[11px] font-extrabold shadow-md hover:scale-105 transition-transform"
              >
                <span>🔥</span>
                <span>MartesApp</span>
              </Link>
            </div>
          )}
          {showCover && coverCandidates.length > 0 ? (
            <motion.img
              layoutId={`image-${negocio.nombre}-${uid}`}
              src={coverCandidates[coverIdx]}
              alt={`${negocio.nombre} - portada`}
              className="w-full h-full object-cover"
              loading="lazy"
              referrerPolicy="no-referrer"
              crossOrigin="anonymous"
              onError={(e) => {
                const next = coverIdx + 1
                if (next < coverCandidates.length) {
                  setCoverIdx(next)
                    ; (e.currentTarget as HTMLImageElement).src = coverCandidates[next]
                } else {
                  setShowCover(false)
                }
              }}
            />
          ) : (
            <div className="w-full h-full bg-gray-100 grid place-items-center">
              <span className="text-xs text-gray-500">{t('msg.noPhoto')}</span>
            </div>
          )}
        </div>

        {/* Info mínima */}
        <div className="p-5">
          <h3 className="text-lg font-bold text-[#2c363b] truncate" title={negocio.nombre}>
            {negocio.nombre || 'Sin nombre'}
          </h3>

          {descShort && (
            <p className="text-sm text-gray-755 mt-2 line-clamp-2">{descShort}</p>
          )}

          <div className="mt-3 space-y-2 text-sm text-gray-600">
            {negocio.direccion && (
              <div className="flex items-start gap-2">
                <MapPin size={16} className="shrink-0 mt-0.5 text-[#bb904d]" />
                <span className="truncate">{negocio.direccion}</span>
              </div>
            )}
            {negocio.horario && (
              <div className="flex items-start gap-2">
                <Clock size={16} className="shrink-0 mt-0.5 text-[#bb904d]" />
                <span><strong>{t('label.schedule')}:</strong> {negocio.horario}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* CTA principal */}
      <div className="p-5 pt-0 space-y-2.5">
        {negocio.menuDigital && negocio.menuDigital.length > 0 && (
          <div className="relative inline-flex w-full group">
            <div className="absolute inset-0 duration-1000 opacity-60 transition-all bg-gradient-to-r from-[#bb904d] via-[#814739] to-[#bb904d] rounded-xl blur-md filter group-hover:opacity-100 group-hover:duration-200" />
            <Link
              href={`/restaurantes/${negocio.id}/menu`}
              className="group relative inline-flex items-center justify-center w-full text-sm rounded-xl bg-[#0f172a] border border-white/10 px-4 py-2.5 font-bold text-white transition-all duration-200 hover:bg-[#1e293b] hover:shadow-lg hover:-translate-y-0.5 hover:shadow-[#bb904d]/25 gap-2"
            >
              Ver Menú Digital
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
            </Link>
          </div>
        )}
        {targetUrl ? (
          <Link
            href={targetUrl}
            className="w-full border border-gray-200 hover:border-[#bb904d] hover:bg-[#bb904d]/5 text-[#2c363b] py-2 rounded-md transition-colors text-center block text-sm font-semibold shadow-[inset_0_1px_0_0_rgba(255,255,255,0.5)]"
            aria-label={t('btn.details')}
          >
            {t('btn.details')}
          </Link>
        ) : (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setExpanded(true);
              sendGAEvent('event', 'ver_negocio', {
                negocio_nombre: negocio.nombre,
                categoria: tituloTag
              });
            }}
            className="w-full border border-gray-200 hover:border-[#bb904d] hover:bg-[#bb904d]/5 text-[#2c363b] py-2 rounded-md transition-colors font-semibold shadow-[inset_0_1px_0_0_rgba(255,255,255,0.5)]"
            aria-label={t('btn.details')}
          >
            {t('btn.details')}
          </button>
        )}
      </div>
    </>
  )

  // ---------- VISTA COLAPSADA ----------
  const Collapsed = (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="w-full h-full"
    >
      <div
        className="premium-glass-card premium-glass-hover rounded-xl border cursor-pointer overflow-hidden h-full flex flex-col justify-between"
        onClick={onCardClick}
      >
        {cardContent}
      </div>
    </motion.div>
  )

  // ---------- VISTA EXPANDIDA ----------
  const Expanded = (
    <div className="fixed inset-0 grid place-items-center z-[60]">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/45 backdrop-blur-sm"
      />
      <motion.div
        ref={modalRef}
        layoutId={`card-${negocio.nombre}-${uid}`}
        className="relative w-full max-w-3xl max-h-[92vh] overflow-hidden bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl border border-white/50"
      >
        {/* Cerrar */}
        <button
          onClick={closeExpanded}
          className="absolute top-3 right-3 z-10 bg-white/90 hover:bg-white text-black rounded-full p-2 shadow border border-gray-150"
          aria-label="Cerrar"
        >
          <X size={18} />
        </button>

        {/* Portada */}
        {showCover && coverCandidates.length > 0 ? (
          <div className="relative">
            <motion.img
              layoutId={`image-${negocio.nombre}-${uid}`}
              src={coverCandidates[coverIdx]}
              alt={`${negocio.nombre} - portada`}
              className="w-full h-80 object-cover"
              referrerPolicy="no-referrer"
              crossOrigin="anonymous"
              onError={(e) => {
                const next = coverIdx + 1
                if (next < coverCandidates.length) {
                  setCoverIdx(next)
                    ; (e.currentTarget as HTMLImageElement).src = coverCandidates[next]
                } else {
                  setShowCover(false)
                }
              }}
            />
          </div>
        ) : (
          <div className="w-full h-80 bg-gray-100 grid place-items-center">
            <span className="text-xs text-gray-500">{t('msg.noPhoto')}</span>
          </div>
        )}

        {/* Contenido detallado */}
        <div className="p-5 overflow-y-auto max-h-[calc(92vh-20rem)] space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-2xl font-bold text-[#2c363b]">{negocio.nombre}</h3>
          </div>

          {fullDesc && (
            <p className="text-gray-700 whitespace-pre-line leading-relaxed">{fullDesc}</p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
            {negocio.direccion && (
              <div className="flex items-start gap-2">
                <MapPin size={18} className="shrink-0 mt-0.5 text-[#bb904d]" />
                <span>{negocio.direccion}</span>
              </div>
            )}
            {(negocio.horario || negocio.precios) && (
              <div className="flex items-start gap-2">
                <Clock size={18} className="shrink-0 mt-0.5 text-[#bb904d]" />
                <span>
                  {negocio.horario && <span><strong>{t('label.schedule')}:</strong> {negocio.horario}</span>}
                  {negocio.horario && negocio.precios ? ' · ' : ''}
                  {negocio.precios && <span><strong>{t('label.prices')}:</strong> {negocio.precios}</span>}
                </span>
              </div>
            )}
          </div>

          {/* Servicios / Productos */}
          {negocio.servicios && (
            <div className="space-y-1">
              <h4 className="font-semibold text-[#2c363b]">{t('label.services')}</h4>
              <p className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">{negocio.servicios}</p>
            </div>
          )}

          {/* Chips */}
          {(negocio.pagos?.length || negocio.extras?.length || negocio.idiomas || negocio.accesible) && (
            <div className="flex flex-wrap gap-2">
              {negocio.accesible && (
                <span className="bg-[#f6f7f5] text-[#814739] border border-gray-150 px-2 py-0.5 rounded text-xs">Accesible</span>
              )}
              {negocio.idiomas && (
                <span className="bg-[#f6f7f5] text-[#814739] border border-gray-150 px-2 py-0.5 rounded text-xs">{t('label.languages')}: {negocio.idiomas}</span>
              )}
              {(negocio.pagos || []).map((p, i) => (
                <span key={`pg-${i}`} className="bg-[#f6f7f5] text-[#814739] border border-gray-150 px-2 py-0.5 rounded text-xs">{p}</span>
              ))}
              {(negocio.extras || []).map((e, i) => (
                <span key={`ex-${i}`} className="bg-[#bb904d]/10 text-[#814739] border border-[#bb904d]/15 px-2 py-0.5 rounded text-xs">{e}</span>
              ))}
            </div>
          )}

          {negocio.especial && (
            <div className="text-sm bg-gray-50 border border-gray-100 rounded-xl p-3">
              <strong className="text-[#814739] block mb-1">{t('label.special')}:</strong> 
              <span className="text-gray-750">{negocio.especial}</span>
            </div>
          )}

          {/* Acciones */}
          <div className="grid grid-cols-2 gap-2 pt-2">
            {/* Llamar */}
            {negocio.phoneDigits && (
              <a
                href={`tel:${negocio.phoneDigits}`}
                onClick={() => sendGAEvent('event', 'click_llamar', { negocio_nombre: negocio.nombre, categoria: tituloTag })}
                className="flex items-center justify-center gap-2 bg-[#bb904d] hover:bg-[#814739] text-white py-2 rounded-md transition-colors shadow-[inset_0_1px_0_0_rgba(255,255,255,0.25)] border border-[#a27b3e]"
              >
                <Phone size={16} /> {t('btn.call')}
              </a>
            )}

            {/* Cómo llegar */}
            {negocio.googleMaps && (
              <a
                href={negocio.googleMaps}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => sendGAEvent('event', 'click_mapa', { negocio_nombre: negocio.nombre, categoria: tituloTag })}
                className="flex items-center justify-center gap-2 bg-[#f6f7f5] hover:bg-[#e7e7e7] text-[#2c363b] border border-gray-200 py-2 rounded-md transition-colors"
              >
                <Compass size={16} /> {t('btn.howToGet')}
              </a>
            )}

            {/* WhatsApp */}
            {negocio.phoneDigits && (
              <a
                href={`https://wa.me/${negocio.phoneDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => sendGAEvent('event', 'click_whatsapp', { negocio_nombre: negocio.nombre, categoria: tituloTag })}
                className="flex items-center justify-center gap-2 bg-[#f6f7f5] hover:bg-[#e7e7e7] text-[#2c363b] border border-gray-200 py-2 rounded-md transition-colors"
              >
                <ArrowSquareOut size={16} /> {t('btn.whatsapp')}
              </a>
            )}

            {/* Redes / Sitio */}
            {negocio.redes && (
              <a
                href={negocio.redes}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => sendGAEvent('event', 'click_redes', { negocio_nombre: negocio.nombre, categoria: tituloTag })}
                className="flex items-center justify-center gap-2 bg-[#f6f7f5] hover:bg-[#e7e7e7] text-[#2c363b] border border-gray-200 py-2 rounded-md transition-colors"
              >
                <ArrowSquareOut size={16} /> {t('btn.web')}
              </a>
            )}

            {/* Menú (PDF o galería) */}
            {hasMenuPdf && (
              <a
                href={negocio.menuPdfUrl!}
                target="_blank"
                rel="noopener noreferrer"
                className="col-span-2 flex items-center justify-center gap-2 bg-[#f6f7f5] hover:bg-[#e7e7e7] text-[#2c363b] border border-gray-200 py-2 rounded-md transition-colors"
              >
                <FileText size={16} /> {t('btn.menuPdf')}
              </a>
            )}
            {!hasMenuPdf && hasMenuPhotos && (
              <button
                onClick={openMenuGrid}
                className="col-span-2 flex items-center justify-center gap-2 bg-[#f6f7f5] hover:bg-[#e7e7e7] text-[#2c363b] border border-gray-200 py-2 rounded-md transition-colors"
              >
                <ForkKnife size={16} /> {t('btn.menu')}
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  )

  return (
    <>
      {/* Card colapsada */}
      {Collapsed}

      {/* Modal expandido */}
      <AnimatePresence>
        {expanded && Expanded}
      </AnimatePresence>

      {/* Galería negocio */}
      <AnimatePresence>
        {gridOpen && (
          <GalleryGrid
            photos={photos}
            open={gridOpen}
            onClose={closeGrid}
            title="Galería"
          />
        )}
      </AnimatePresence>

      {/* Galería menú */}
      <AnimatePresence>
        {menuOpen && (
          <GalleryGrid
            photos={negocio.menuPhotos || []}
            open={menuOpen}
            onClose={closeMenuGrid}
            title="Menú"
          />
        )}
      </AnimatePresence>
    </>
  )
}
