// src/app/restaurantes/[id]/page.tsx
import Header from "@/components/Header";
import BottomNavigation from "@/components/BottomNavigation";
import { fetchBusinesses, Business } from "@/lib/fetchBusinesses";
import { businessInSection } from "@/lib/giros";
import DigitalMenu from "@/components/DigitalMenu";
import Carousel from "@/components/Carousel";
import Breadcrumbs from "@/components/Breadcrumbs";
// Inline SVG components to prevent createContext context error in Server Components
const MapPin = ({ size = 18, className = "" }: { size?: number; className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 256 256" fill="currentColor" className={className}>
    <path d="M128,16a88.1,88.1,0,0,0-88,88c0,75.3,80,132.17,83.41,134.57a8,8,0,0,0,9.18,0C136,236.17,216,179.3,216,104A88.1,88.1,0,0,0,128,16Zm0,112a24,24,0,1,1,24-24A24,24,0,0,1,128,128Z" />
  </svg>
);
const Clock = ({ size = 18, className = "" }: { size?: number; className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 256 256" fill="currentColor" className={className}>
    <path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm64-88a8,8,0,0,1-8,8H128a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v48h48A8,8,0,0,1,192,128Z" />
  </svg>
);
const Phone = ({ size = 18, className = "" }: { size?: number; className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 256 256" fill="currentColor" className={className}>
    <path d="M222.37,158.46l-47.11-21.11a16,16,0,0,0-18,3.62l-17.16,17.17a140.39,140.39,0,0,1-59.22-59.22L98.05,81.76a16,16,0,0,0,3.62-18L80.56,16.63A16,16,0,0,0,62.58,6.88C29.62,11.51,8,39.82,8,72c0,101.62,82.38,184,184,184,32.18,0,60.49-21.62,65.12-54.58A16,16,0,0,0,222.37,158.46Z" />
  </svg>
);
const Navigation = ({ size = 18, className = "" }: { size?: number; className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 256 256" fill="currentColor" className={className}>
    <path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm45.66-133.66a8,8,0,0,1,0,11.32l-32,32a8,8,0,0,1-11.32-11.32l32-32A8,8,0,0,1,173.66,82.34ZM113.66,142.34a8,8,0,0,1,0,11.32l-32,32a8,8,0,0,1-11.32-11.32l32-32A8,8,0,0,1,113.66,142.34Z" />
  </svg>
);
const ExternalLink = ({ size = 18, className = "" }: { size?: number; className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 256 256" fill="currentColor" className={className}>
    <path d="M224,104a8,8,0,0,1-16,0V59.31l-98.34,98.35a8,8,0,0,1-11.32-11.32L196.69,48H152a8,8,0,0,1,0-16h72a8,8,0,0,1,8,8Zm-40,24a8,8,0,0,0-8,8v80H48V72h80a8,8,0,0,0,0-16H40A16,16,0,0,0,24,72V216a16,16,0,0,0,16,16H176a16,16,0,0,0,16-16V136A8,8,0,0,0,184,108Z" />
  </svg>
);
const Star = ({ size = 14, className = "" }: { size?: number; className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 256 256" fill="currentColor" className={className}>
    <path d="M234.29,114.85l-45,38.83L202.8,212a16,16,0,0,1-23.5,17.07L128,198.67,76.7,229.07A16,16,0,0,1,53.2,212l13.51-58.28-45-38.83A16,16,0,0,1,30.69,87.05l59.13-5.11,23.36-54.34a16,16,0,0,1,29.64,0l23.36,54.34,59.13,5.11a16,16,0,0,1,8.98,27.8Z" />
  </svg>
);
const CreditCard = ({ size = 18, className = "" }: { size?: number; className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 256 256" fill="currentColor" className={className}>
    <path d="M224,48H32A24,24,0,0,0,8,72V184a24,24,0,0,0,24,24H224a24,24,0,0,0,24-24V72A24,24,0,0,0,224,48ZM32,64H224a8,8,0,0,1,8,8V88H16V72A8,8,0,0,1,32,64Zm192,128H32a8,8,0,0,1-8-8V104H232v80A8,8,0,0,1,224,192Z" />
  </svg>
);
const Shield = ({ size = 18, className = "" }: { size?: number; className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 256 256" fill="currentColor" className={className}>
    <path d="M208,40H48A16,16,0,0,0,32,56v58.78c0,89.61,75.82,117.89,91.66,122.92a15.93,15.93,0,0,0,8.68,0C148.18,232.67,224,204.39,224,114.78V56A16,16,0,0,0,208,40Zm-95.06,128.5-31.5-31.5a8,8,0,0,1,11.32-11.32l25.84,25.85,57.53-57.54a8,8,0,0,1,11.32,11.32Z" />
  </svg>
);
const FileText = ({ size = 18, className = "" }: { size?: number; className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 256 256" fill="currentColor" className={className}>
    <path d="M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34ZM160,51.31,188.69,80H160ZM200,216H56V40h88V88a8,8,0,0,0,8,8h48V216Zm-32-80H88a8,8,0,0,0,0,16h80a8,8,0,0,0,0-16Zm0,32H88a8,8,0,0,0,0,16h80a8,8,0,0,0,0-16Z" />
  </svg>
);
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import ExpandableDescription from "@/components/ExpandableDescription";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  const all = await fetchBusinesses();
  const restaurantes = all.filter((b) => businessInSection(b, "restaurantes"));
  return restaurantes.map((r) => ({
    id: String(r.id),
  }));
}

export default async function RestauranteDetalle({ params }: PageProps) {
  const { id } = await params;
  const all = await fetchBusinesses();
  const negocio = all.find((b) => String(b.id) === id && businessInSection(b, "restaurantes"));

  if (!negocio) {
    notFound();
  }

  const rating = 5; // Default rating for premium look

  const photos = negocio.photos || [];
  const carouselItems = photos.length > 0
    ? photos.map((url, index) => ({
      id: `${negocio.id}-photo-${index}`,
      url,
      title: negocio.nombre,
      description: `Foto ${index + 1} de ${photos.length}`
    }))
    : [
      {
        id: 'placeholder',
        url: '/placeholder.png',
        title: negocio.nombre,
        description: 'Sin foto disponible'
      }
    ];

  return (
    <div className="min-h-screen bg-transparent flex flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-6 pb-24 max-w-4xl space-y-6">
        {/* Migas de pan */}
        <Breadcrumbs
          steps={[
            { label: "Restaurantes", href: "/restaurantes" },
            { label: negocio.nombre }
          ]}
        />

        {/* Header de Info */}
        <div className="mb-2">
          <h1 className="text-3xl md:text-4xl font-extrabold text-[#2c363b]">
            {negocio.nombre}
          </h1>
        </div>

        {/* Hero Cover Carousel */}
        <div className="w-full h-80 md:h-[400px] relative flex items-center justify-center py-4 mb-4 select-none">
          <Carousel
            items={carouselItems}
            baseWidth={450}
            autoplay={true}
            autoplayDelay={3500}
            pauseOnHover={true}
            loop={true}
          />
        </div>

        {/* Prominent Digital Menu Button right below the Carousel */}
        {negocio.menuDigital && negocio.menuDigital.length > 0 && negocio.menuDigitalActivo !== false && (
          <div className="w-full flex justify-center py-2">
            <div className="relative inline-flex w-full group">
              <div className="absolute inset-0 duration-1000 opacity-60 transition-all bg-gradient-to-r from-[#bb904d] via-[#814739] to-[#bb904d] rounded-2xl blur-lg filter group-hover:opacity-100 group-hover:duration-200" />
              <Link
                href={`/restaurantes/${negocio.id}/menu`}
                className="group relative inline-flex items-center justify-center w-full text-base rounded-2xl bg-[#0f172a] border border-white/10 px-8 py-4 font-bold text-white transition-all duration-200 hover:bg-[#1e293b] hover:shadow-lg hover:-translate-y-0.5 hover:shadow-[#bb904d]/25 gap-2"
              >
                Ver Menú Digital
                <svg
                  aria-hidden="true"
                  viewBox="0 0 10 10"
                  height="10"
                  width="10"
                  fill="none"
                  className="mt-0.5 ml-2 -mr-1 stroke-white stroke-2"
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
          </div>
        )}

        {/* Details & Actions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Main Info Box */}
          <div className="md:col-span-2 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-gray-800 border-b border-gray-50 pb-2">
              Información General
            </h2>
            <ExpandableDescription text={negocio.descripcionLarga || negocio.descripcion} />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-700 pt-2">
              {negocio.direccion && (
                <div className="flex items-start gap-2.5">
                  <MapPin size={18} className="text-gray-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block text-gray-800">Dirección</span>
                    <span>{negocio.direccion}</span>
                    {negocio.referencia && (
                      <span className="block text-xs text-gray-400 italic mt-0.5">Ref: {negocio.referencia}</span>
                    )}
                  </div>
                </div>
              )}

              {negocio.horario && (
                <div className="flex items-start gap-2.5">
                  <Clock size={18} className="text-gray-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block text-gray-800">Horario de Atención</span>
                    <span>{negocio.horario}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Extras, Payments, Languages */}
            <div className="border-t border-gray-50 pt-4 flex flex-wrap gap-2">
              {negocio.accesible && (
                <span className="bg-slate-50 text-slate-700 border border-slate-100 px-2.5 py-1 rounded-lg text-xs font-semibold shadow-[inset_0_1px_0_0_rgba(255,255,255,0.4)]">
                  Instalaciones Accesibles
                </span>
              )}
              {negocio.idiomas && (
                <span className="bg-slate-50 text-slate-700 border border-slate-100 px-2.5 py-1 rounded-lg text-xs font-semibold shadow-[inset_0_1px_0_0_rgba(255,255,255,0.4)]">
                  Idiomas: {negocio.idiomas}
                </span>
              )}
              {negocio.pagos.map((p, i) => (
                <span key={`pay-${i}`} className="bg-slate-50 text-slate-700 border border-slate-100 px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.4)]">
                  <CreditCard size={12} /> {p}
                </span>
              ))}
              {negocio.extras.map((e, i) => (
                <span key={`ext-${i}`} className="bg-slate-50 text-slate-700 border border-slate-100 px-2.5 py-1 rounded-lg text-xs font-semibold shadow-[inset_0_1px_0_0_rgba(255,255,255,0.4)]">
                  {e}
                </span>
              ))}
            </div>

            {negocio.especial && (
              <div className="bg-[#bb904d]/5 border border-[#bb904d]/10 rounded-xl p-4 text-sm flex gap-2.5">
                <Shield className="text-[#bb904d] shrink-0" size={18} />
                <div>
                  <strong className="text-gray-800 block mb-0.5">¿Qué lo hace especial?</strong>
                  <span className="text-gray-600">{negocio.especial}</span>
                </div>
              </div>
            )}
          </div>

          {/* Action Callouts */}
          <div className="md:col-span-1 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col gap-3 justify-center">
            <h3 className="text-lg font-bold text-gray-800 border-b border-gray-50 pb-2 mb-1">
              Contacto y Enlaces
            </h3>

            {negocio.phoneDigits && (
              <a
                href={`tel:${negocio.phoneDigits}`}
                className="w-full bg-[#bb904d] hover:bg-[#814739] text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors text-center text-sm shadow-sm"
              >
                <Phone size={16} /> Llamar Directo
              </a>
            )}

            {negocio.phoneDigits && (
              <a
                href={`https://wa.me/${negocio.phoneDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-[#25d366] hover:bg-[#128c7e] text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors text-center text-sm shadow-sm"
              >
                <ExternalLink size={16} /> WhatsApp de Negocio
              </a>
            )}

            {negocio.googleMaps && (
              <a
                href={negocio.googleMaps}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors text-center text-sm border border-gray-200"
              >
                <Navigation size={16} /> Cómo Llegar (Maps)
              </a>
            )}

            {negocio.redes && (
              <a
                href={negocio.redes}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors text-center text-sm border border-gray-200"
              >
                <ExternalLink size={16} /> Sitio Web / Redes
              </a>
            )}
          </div>
        </div>

        {/* Digital Menu Section */}
        {((negocio.menuDigital && negocio.menuDigital.length > 0 && negocio.menuDigitalActivo !== false) || negocio.menuPdfUrl || (negocio.menuPhotos && negocio.menuPhotos.length > 0)) && (
          <section className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
            <h2 className="text-2xl font-bold text-gray-800 border-b border-gray-100 pb-3">
              Menú / Catálogo
            </h2>

            {negocio.menuDigital && negocio.menuDigital.length > 0 && negocio.menuDigitalActivo !== false ? (
              <div className="bg-[#bb904d]/5 border border-[#bb904d]/10 rounded-2xl p-5 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="space-y-1 text-center md:text-left">
                  <h3 className="font-bold text-gray-800 text-base">¡Menú Digital Interactivo Disponible!</h3>
                  <p className="text-xs text-gray-500 max-w-md">
                    Explora la variedad de platillos, agrega productos a tu pedido y envíalo de forma directa al restaurante por WhatsApp.
                  </p>
                </div>
                <div className="w-full md:w-auto flex justify-center">
                  <div className="relative inline-flex w-full md:w-auto group">
                    <div className="absolute inset-0 duration-1000 opacity-60 transition-all bg-gradient-to-r from-[#bb904d] via-[#814739] to-[#bb904d] rounded-2xl blur-lg filter group-hover:opacity-100 group-hover:duration-200" />
                    <Link
                      href={`/restaurantes/${negocio.id}/menu`}
                      className="group relative inline-flex items-center justify-center w-full md:w-auto text-sm rounded-2xl bg-[#0f172a] border border-white/10 px-6 py-3 font-bold text-white transition-all duration-200 hover:bg-[#1e293b] hover:shadow-lg hover:-translate-y-0.5 hover:shadow-[#bb904d]/25 gap-2 whitespace-nowrap"
                    >
                      Ver Menú Digital & Pedir
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 10 10"
                        height="10"
                        width="10"
                        fill="none"
                        className="mt-0.5 ml-2 -mr-1 stroke-white stroke-2"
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
                </div>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                {negocio.menuPdfUrl && (
                  <a
                    href={negocio.menuPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-2 bg-[#f6f7f5] hover:bg-[#e7e7e7] text-[#2c363b] py-3 rounded-xl font-semibold transition-colors text-center text-sm border border-gray-200 shadow-sm"
                  >
                    <FileText size={18} /> Ver Menú en PDF
                  </a>
                )}
                {negocio.menuPhotos && negocio.menuPhotos.length > 0 && (
                  <div className="flex-1 space-y-4">
                    <p className="text-sm text-gray-650 font-medium">Fotos del Menú/Catálogo:</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {negocio.menuPhotos.map((photo, i) => (
                        <div key={i} className="relative h-24 rounded-lg overflow-hidden border border-gray-100 shadow-sm">
                          <Image
                            src={photo}
                            alt={`Menú ${i + 1}`}
                            fill
                            className="object-cover hover:scale-105 transition-transform duration-200"
                            referrerPolicy="no-referrer"
                            crossOrigin="anonymous"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        )}
      </main>

      <BottomNavigation />
    </div>
  );
}
