export type DiscountType = '2x1' | 'percentage' | 'free_shipping' | 'fixed_discount' | 'special_combo' | 'gift'

export interface MartesPromotion {
  id: string
  businessId: string
  businessName: string
  category: string
  title: string
  description: string
  discountType: DiscountType
  discountValue?: string
  promoCode?: string
  validUntil?: string
  imageUrl?: string
  featured?: boolean
  whatsappNumber?: string
}

/**
 * Función auxiliar para verificar si hoy es martes (o modo de prueba forzado por parámetro/URL)
 */
export function isMartesAppActive(forceTestMode?: boolean): boolean {
  if (forceTestMode === true) return true
  if (typeof window !== 'undefined') {
    try {
      const params = new URLSearchParams(window.location.search)
      if (params.get('testMartes') === 'true') return true
    } catch {
      /* ignore */
    }
  }
  const today = new Date()
  return today.getDay() === 2 // 2 = Martes en JS (0: Dom, 1: Lun, 2: Mar)
}
