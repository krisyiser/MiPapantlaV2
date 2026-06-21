// src/app/negocio/[id]/page.tsx
import Header from "@/components/Header";
import BottomNavigation from "@/components/BottomNavigation";
import { fetchBusinesses, Business } from "@/lib/fetchBusinesses";
import { businessInSection, giroToSectionSlug } from "@/lib/giros";
import DigitalMenu from "@/components/DigitalMenu";
import ScrollReveal from "@/components/ScrollReveal";
import Breadcrumbs from "@/components/Breadcrumbs";
import { 
  MapPin, 
  Clock, 
  Phone, 
  Compass, 
  ArrowSquareOut, 
  Star, 
  CaretLeft, 
  CreditCard, 
  Shield, 
  FileText 
} from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import ExpandableDescription from "@/components/ExpandableDescription";

interface PageProps {
  params: Promise<{ id: string }>;
}

// Map SectionSlug to the appropriate route path for "Volver" button
function getSectionRoute(negocio: Business): { label: string; href: string } {
  if (!negocio.giros || negocio.giros.length === 0) {
    return { label: "Inicio", href: "/" };
  }
  
  for (const giro of negocio.giros) {
    const slug = giroToSectionSlug(giro);
    if (slug) {
      switch (slug) {
        case "hospedaje":
          return { label: "Hoteles", href: "/hoteles" };
        case "restaurantes":
          return { label: "Restaurantes", href: "/restaurantes" };
        case "turismo":
          return { label: "Agencias", href: "/agencias" };
        case "experiencias":
          return { label: "Experiencias", href: "/experiencias" };
        case "vida-nocturna":
          return { label: "Vida Nocturna", href: "/vida-nocturna" };
        case "vainilla":
          return { label: "Vainilla", href: "/vainilla" };
        case "mercados":
          return { label: "Mercados", href: "/mercados" };
        case "servicios":
          return { label: "Servicios", href: "/servicios" };
        case "salud":
          return { label: "Salud", href: "/salud" };
        case "transporte":
          return { label: "Transporte", href: "/transporte" };
        default:
          return { label: "Inicio", href: "/" };
      }
    }
  }

  return { label: "Inicio", href: "/" };
}

// Generate static params for SSG
export async function generateStaticParams() {
  const all = await fetchBusinesses();
  return all.map((b) => ({
    id: String(b.id),
  }));
}

// Dynamic SEO Metadata
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const all = await fetchBusinesses();
  const negocio = all.find((b) => String(b.id) === id);

  if (!negocio) {
    return {
      title: "Negocio no encontrado | Mi Papantla",
    };
  }

  const title = `${negocio.nombre} | Mi Papantla`;
  const description = negocio.descripcionLarga || negocio.descripcion || `Descubre ${negocio.nombre} en Mi Papantla.`;
  const image = negocio.photo || "/placeholder.png";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [
        {
          url: image,
          width: 800,
          height: 600,
          alt: negocio.nombre,
        },
      ],
      type: "website",
    },
  };
}

export default async function NegocioDetalle({ params }: PageProps) {
  const { id } = await params;
  const all = await fetchBusinesses();
  const negocio = all.find((b) => String(b.id) === id);

  if (!negocio) {
    notFound();
  }

  const backRoute = getSectionRoute(negocio);
  const rating = 5; // Default rating for premium look
  const coverImage = negocio.photo || "/pictures/hero-default.jpeg";
  const label = negocio.giros[0] || "Negocio";

  return (
    <div className="min-h-screen bg-transparent text-gray-800 flex flex-col font-sans">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-6 pb-24 max-w-4xl space-y-6">
        {/* Migas de pan */}
        <ScrollReveal>
          <Breadcrumbs
            steps={[
              { label: backRoute.label, href: backRoute.href },
              { label: negocio.nombre }
            ]}
          />
        </ScrollReveal>

        {/* Hero Cover Card - Glass effect overlay */}
        <ScrollReveal delay={0.1}>
          <section className="relative h-64 md:h-80 rounded-2xl overflow-hidden shadow-md border border-white/20 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2)]">
            {negocio.photo ? (
              <Image
                src={coverImage}
                alt={negocio.nombre}
                fill
                priority
                className="object-cover"
                referrerPolicy="no-referrer"
                crossOrigin="anonymous"
              />
            ) : (
              <div className="absolute inset-0 bg-[#bb904d]/20 flex items-center justify-center">
                <span className="text-gray-500 font-medium">Sin foto de portada</span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            
            <div className="absolute bottom-6 left-6 right-6 text-white space-y-2">
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight drop-shadow-md">
                {negocio.nombre}
              </h1>
            </div>
          </section>
        </ScrollReveal>

        {/* Details & Actions Grid - Light Glass Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Main Info Box */}
          <div className="md:col-span-2 space-y-6">
            <ScrollReveal delay={0.2}>
              <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-white/40 shadow-sm space-y-4 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.7)]">
                <h2 className="text-lg font-bold text-gray-800 border-b border-gray-50 pb-2">
                  Información General
                </h2>
                <ExpandableDescription text={negocio.descripcionLarga || negocio.descripcion || "Sin descripción disponible."} />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-700 pt-2">
                  {negocio.direccion && (
                    <div className="flex items-start gap-2.5">
                      <MapPin size={18} className="text-gray-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold block text-gray-855">Dirección</span>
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
                        <span className="font-semibold block text-gray-855">Horario de Atención</span>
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
              {negocio.pagos && negocio.pagos.length > 0 && negocio.pagos.map((p, i) => (
                <span key={`pay-${i}`} className="bg-slate-50 text-slate-700 border border-slate-100 px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.4)]">
                  <CreditCard size={12} /> {p}
                </span>
              ))}
              {negocio.extras && negocio.extras.length > 0 && negocio.extras.map((e, i) => (
                <span key={`ext-${i}`} className="bg-slate-50 text-slate-700 border border-slate-100 px-2.5 py-1 rounded-lg text-xs font-semibold shadow-[inset_0_1px_0_0_rgba(255,255,255,0.4)]">
                  {e}
                </span>
              ))}
            </div>

                {negocio.especial && (
                  <div className="bg-[#bb904d]/5 border border-[#bb904d]/10 rounded-xl p-4 text-sm flex gap-2.5">
                    <Shield className="text-[#bb904d] shrink-0" size={18} />
                    <div>
                      <strong className="text-[#814739] block mb-0.5">¿Qué lo hace especial?</strong>
                      <span className="text-gray-650">{negocio.especial}</span>
                    </div>
                  </div>
                )}
              </div>
            </ScrollReveal>
          </div>

          {/* Action Callouts */}
          <ScrollReveal delay={0.3}>
            <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-white/40 shadow-sm flex flex-col gap-3 justify-center shadow-[inset_0_1px_0_0_rgba(255,255,255,0.7)]">
              <h3 className="text-lg font-bold text-gray-800 border-b border-gray-50 pb-2 mb-1">
                Contacto y Enlaces
              </h3>
              
              {negocio.phoneDigits && (
                <a
                  href={`tel:${negocio.phoneDigits}`}
                  className="w-full bg-[#bb904d] hover:bg-[#814739] text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors text-center text-sm shadow shadow-[inset_0_1px_0_0_rgba(255,255,255,0.25)] border border-[#a27b3e]"
                >
                  <Phone size={16} /> Llamar Directo
                </a>
              )}

              {negocio.phoneDigits && (
                <a
                  href={`https://wa.me/${negocio.phoneDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-[#25d366] hover:bg-[#128c7e] text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors text-center text-sm shadow shadow-[inset_0_1px_0_0_rgba(255,255,255,0.25)] border border-[#1e9d4b]"
                >
                  <ArrowSquareOut size={16} /> WhatsApp de Negocio
                </a>
              )}

              {negocio.googleMaps && (
                <a
                  href={negocio.googleMaps}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors text-center text-sm border border-gray-200 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.6)]"
                >
                  <Compass size={16} /> Cómo Llegar (Maps)
                </a>
              )}

              {negocio.redes && (
                <a
                  href={negocio.redes}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors text-center text-sm border border-gray-200 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.6)]"
                >
                  <ArrowSquareOut size={16} /> Sitio Web / Redes
                </a>
              )}
            </div>
          </ScrollReveal>
        </div>

        {/* Digital Menu or PDF/Photo Menu Section */}
        {((negocio.menuDigital && negocio.menuDigital.length > 0) || negocio.menuPdfUrl || (negocio.menuPhotos && negocio.menuPhotos.length > 0)) && (
          <ScrollReveal delay={0.4}>
            <section className="bg-white/80 backdrop-blur-md rounded-2xl border border-white/40 p-6 shadow-sm space-y-4 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.7)]">
              <h2 className="text-2xl font-bold text-gray-800 border-b border-gray-100 pb-3">
                Menú / Catálogo
              </h2>
              
              {negocio.menuDigital && negocio.menuDigital.length > 0 ? (
                <DigitalMenu business={negocio} />
              ) : (
                <div className="flex flex-col sm:flex-row gap-4 pt-2">
                  {negocio.menuPdfUrl && (
                    <a
                      href={negocio.menuPdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 flex items-center justify-center gap-2 bg-[#f6f7f5] hover:bg-[#e7e7e7] text-[#2c363b] py-3 rounded-xl font-semibold transition-colors text-center text-sm border border-gray-200 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.6)]"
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
          </ScrollReveal>
        )}
      </main>

      <BottomNavigation />
    </div>
  );
}
