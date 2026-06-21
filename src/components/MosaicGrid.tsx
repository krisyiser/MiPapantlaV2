'use client'

import Link from "next/link"
import Image from "next/image"
import { useLanguage } from "@/context/LanguageContext"

type Shape = "square" | "wide" | "tall"

interface MosaicBlock {
  id: string
  translationKey: string
  href: string
  image: string
  shape: Shape
}

const blocks: MosaicBlock[] = [
  {
    id: "eventos",
    translationKey: "grid.eventos",
    href: "/eventos",
    image: "/pictures/eventos.jpeg",
    shape: "wide"
  },
  {
    id: "visitame",
    translationKey: "grid.visitame",
    href: "/visitame",
    image: "/pictures/visitame.jpeg",
    shape: "tall"
  },
  {
    id: "hospedaje",
    translationKey: "grid.hospedaje",
    href: "/hoteles",
    image: "/pictures/hospedaje.jpg",
    shape: "wide"
  },
  {
    id: "restaurantes",
    translationKey: "grid.restaurantes",
    href: "/restaurantes",
    image: "/pictures/restaurantes.jpeg",
    shape: "square"
  },
  {
    id: "mercados",
    translationKey: "grid.mercados",
    href: "/mercados",
    image: "/pictures/mercado.jpg",
    shape: "square"
  },
  {
    id: "experiencias",
    translationKey: "grid.experiencias",
    href: "/experiencias",
    image: "/pictures/experiencias.jpeg",
    shape: "tall"
  },
  {
    id: "turismo-aventura",
    translationKey: "grid.agencias",
    href: "/turismo-aventura",
    image: "/pictures/turismo.jpeg",
    shape: "wide"
  },
  {
    id: "playas",
    translationKey: "grid.playas",
    href: "/playas",
    image: "/pictures/playa.jpeg",
    shape: "wide"
  },
  {
    id: "vainilla",
    translationKey: "grid.vainilla",
    href: "/vainilla",
    image: "/pictures/vainilla.jpeg",
    shape: "tall"
  },
  {
    id: "salud",
    translationKey: "grid.salud",
    href: "/salud",
    image: "/pictures/salud.png",
    shape: "square"
  },
  {
    id: "profesionales",
    translationKey: "grid.profesionales",
    href: "/servicios",
    image: "/pictures/profesionales.avif",
    shape: "square"
  }
]

function spanByShape(shape: Shape) {
  switch (shape) {
    case "wide": return "md:col-span-2 md:row-span-2"
    case "tall": return "md:row-span-3"
    case "square": return "md:row-span-2"
  }
}

export default function MosaicGrid() {
  const { t } = useLanguage()

  return (
    <div className="w-full px-1 py-4">
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 md:auto-rows-[140px] gap-4">
        {blocks.map((b) => {
          return (
            <Link
              key={b.id}
              href={b.href}
              className={`block group w-full h-56 md:h-full relative overflow-hidden rounded-2xl bg-white border border-gray-200/85 hover:border-[#bb904d]/60 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#bb904d]/5 ${spanByShape(b.shape)}`}
            >
              {/* background image fully visible */}
              <div className="absolute inset-0 z-0">
                <Image
                  src={b.image}
                  alt={t(b.translationKey)}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover opacity-85 group-hover:opacity-95 transition-opacity duration-500 group-hover:scale-102 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
              </div>

              {/* Bento Content */}
              <div className="relative z-10 w-full h-full p-5 flex flex-col justify-end">
                <div>
                  <h3 className="text-white font-black tracking-wide text-lg md:text-xl group-hover:text-[#bb904d] transition-colors duration-200 uppercase drop-shadow">
                    {t(b.translationKey)}
                  </h3>
                  <div className="h-0.5 w-0 group-hover:w-full bg-gradient-to-r from-[#bb904d] to-[#814739] transition-all duration-300 mt-1" />
                </div>
              </div>
            </Link>
          )
        })}
      </section>
    </div>
  )
}
