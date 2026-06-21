// src/lib/fetchBusinesses.ts
import businessesData from '@/data/businesses.json'

export interface Business {
  id: number
  nombre: string
  giros: string[]
  descripcion: string
  descripcionLarga?: string
  direccion: string
  referencia: string
  telefono: string
  phoneDigits: string
  email: string
  redes: string
  horario: string
  precios: string
  pagos: string[]
  servicios: string
  especial: string
  idiomas: string
  dias: string
  googleMaps: string
  accesible: boolean
  extras: string[]
  certificaciones: string
  photo: string
  photos?: string[]
  menuPhotos?: string[]
  menuPdfUrl?: string | null
  menuFolderUrl?: string | null
  menuDigital?: MenuItem[]
  activo?: boolean
  menuDigitalActivo?: boolean
}

export interface MenuItem {
  id: string
  nombre: string
  descripcion?: string
  precio: number
  categoria?: string
  fotoUrl?: string
  disponible?: boolean
}

export async function fetchBusinesses(options?: { includeInactive?: boolean }): Promise<Business[]> {
  const data = businessesData as Business[]
  if (options?.includeInactive) {
    return data
  }
  return data.filter(b => b.activo !== false)
}
