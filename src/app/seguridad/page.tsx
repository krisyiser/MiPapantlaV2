// src/app/seguridad/page.tsx
import Header from '@/components/Header'
import BottomNavigation from '@/components/BottomNavigation'
import {
  Phone,
  Shield,
  ShieldAlert,
  Scale,
  Zap,
  Activity,
  HeartPulse,
  Flame,
  AlertTriangle,
  Heart,
  Home,
  Anchor,
  Compass,
  TrafficCone
} from 'lucide-react'

type EmergencyContact = {
  name: string
  subtitle?: string
  numbers: string[]
  icon: keyof typeof IconMap
}

type EmergencyGroup = {
  category: string
  items: EmergencyContact[]
}

const IconMap = {
  Shield,
  ShieldAlert,
  Scale,
  Zap,
  Activity,
  HeartPulse,
  Flame,
  AlertTriangle,
  Heart,
  Home,
  Anchor,
  Compass,
  TrafficCone
}

const emergencyContacts: EmergencyGroup[] = [
  {
    category: "Seguridad Pública y Tránsito",
    items: [
      { name: "Seguridad Pública Municipal", numbers: ["7848420075", "7841140667"], icon: "Shield" },
      { name: "Policía Estatal", numbers: ["7828422784", "2281055147"], icon: "Shield" },
      { name: "Guardia Nacional", numbers: ["088"], icon: "ShieldAlert" },
      { name: "Fiscalía del VIII Distrito", numbers: ["7848427149"], icon: "Scale" },
      { name: "Tránsito del Estado", numbers: ["7848420039"], icon: "TrafficCone" },
    ]
  },
  {
    category: "Servicios de Emergencia y Salud",
    items: [
      { name: "911 Emergencias", numbers: ["911"], icon: "Flame" },
      { name: "Cruz Roja Papantla", numbers: ["7848420126"], icon: "Activity" },
      { name: "Escuadrón de Rescate", numbers: ["7841407554"], icon: "HeartPulse" },
      { name: "Protección Civil", numbers: ["7848420175"], icon: "AlertTriangle" },
      { name: "Hospital General (IMSS Bienestar)", subtitle: "Dr. José Buil Belenguer", numbers: ["7848424528"], icon: "Home" },
      { name: "IMSS Bienestar Coplamar", numbers: ["7848420173"], icon: "Home" },
      { name: "IMSS UMF No. 27 Papantla", numbers: ["7848420194"], icon: "Home" },
      { name: "DIF Municipal", numbers: ["7848423100"], icon: "Heart" },
    ]
  },
  {
    category: "Servicios Federales y de Apoyo",
    items: [
      { name: "CFE Papantla", numbers: ["7848420110"], icon: "Zap" },
      { name: "SEMAR (Secretaría de Marina)", numbers: ["5556777119", "5556246004", "8006274621"], icon: "Anchor" },
      { name: "SEDENA (Defensa Nacional)", numbers: ["5521228800", "5555573707", "8008327542"], icon: "Compass" },
    ]
  }
]

export default function Seguridad() {
  return (
    <div className="min-h-screen bg-transparent flex flex-col">
      <Header />

      <main className="flex-grow container mx-auto px-4 py-8 pb-24 max-w-5xl space-y-8">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-extrabold text-[#2c363b]">Seguridad y Emergencias</h1>
          <p className="text-base text-gray-500">
            Directorio oficial de números telefónicos de auxilio y rescate en Papantla. Pulsa cualquier número para llamar directamente.
          </p>
        </div>

        {/* Directory Categorized */}
        <div className="space-y-10">
          {emergencyContacts.map((group, groupIdx) => (
            <section key={groupIdx} className="space-y-4">
              <h2 className="text-xl font-bold text-gray-800 border-b border-gray-200 pb-2 capitalize">
                {group.category}
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {group.items.map((contact, contactIdx) => {
                  const IconComponent = IconMap[contact.icon] || Shield;
                  return (
                    <div
                      key={contactIdx}
                      className="bg-white rounded-xl p-5 border border-gray-150 shadow-sm hover:border-[#814739]/30 transition-all duration-200 flex flex-col justify-between"
                    >
                      <div className="flex gap-4">
                        <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center text-red-650 shrink-0 border border-red-100 shadow-sm">
                          <IconComponent size={24} />
                        </div>
                        <div>
                          <h3 className="font-extrabold text-gray-900 text-base leading-snug">{contact.name}</h3>
                          {contact.subtitle && (
                            <p className="text-xs text-gray-500 font-semibold mt-0.5">{contact.subtitle}</p>
                          )}
                        </div>
                      </div>

                      <div className="mt-5 pt-4 border-t border-gray-100 flex flex-wrap gap-2">
                        {contact.numbers.map((number, numIdx) => (
                          <a
                            key={numIdx}
                            href={`tel:${number}`}
                            className="flex-1 min-w-[140px] bg-red-50 hover:bg-red-600 hover:text-white text-red-700 border border-red-200/80 py-2.5 px-4 rounded-xl text-sm font-extrabold flex items-center justify-center gap-2 transition-all shadow-[inset_0_1px_0_0_rgba(255,255,255,0.4)]"
                          >
                            <Phone size={14} className="shrink-0" /> {number}
                          </a>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        {/* Informative block */}
        <section className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm max-w-3xl mx-auto space-y-4">
          <h2 className="text-lg font-bold text-[#814739] flex items-center gap-2">
            <Shield size={20} />
            Recomendaciones ante una Emergencia
          </h2>
          <ul className="text-sm text-gray-600 list-disc list-inside space-y-2.5 leading-relaxed">
            <li>Mantén la calma en todo momento para poder dar indicaciones claras y precisas.</li>
            <li>Proporciona tu nombre completo, ubicación exacta y puntos de referencia cercanos.</li>
            <li>Describe brevemente la situación y sigue al pie de la letra las indicaciones de las autoridades.</li>
            <li>Confirma con personal certificado antes de adentrarte en zonas rurales o de aventura.</li>
          </ul>
        </section>
      </main>

      <BottomNavigation />
    </div>
  )
}
