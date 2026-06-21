// src/app/restaurantes/[id]/menu/utils/whatsappFormatter.ts
import { MenuItem } from '@/lib/fetchBusinesses';
import { CartState } from '../hooks/useCart';

interface FormDataState {
  nombre: string;
  telefono: string;
  entrega: string;
  pago: string;
  notas: string;
  direccionEntrega?: string;
}

interface FormatParams {
  businessName: string;
  cart: CartState;
  menuItems: MenuItem[];
  formData: FormDataState;
  total: number;
  costoEnvio: number;
}

export function formatWhatsAppMessage({
  businessName,
  cart,
  menuItems,
  formData,
  total,
  costoEnvio,
}: FormatParams): string {
  const negocioName = businessName.toUpperCase();

  const detallePedido = Object.entries(cart)
    .map(([id, qty]) => {
      const item = menuItems.find((m) => m.id === id);
      const price = item ? (typeof item.precio === 'number' ? item.precio : Number(item.precio) || 0) : 0;
      const itemName = item ? item.nombre : 'Producto desconocido';
      return `  • ${itemName} x${qty} — $${price * qty} MXN`;
    })
    .join('\n');

  const deliveryDetail =
    formData.entrega === 'Domicilio'
      ? `Costo de envío a domicilio: $${costoEnvio} MXN\nDirección de Envío: ${formData.direccionEntrega || 'No proporcionada'}`
      : 'Pasa a recoger';

  return `Pedido en *${negocioName}*

*Datos del Cliente:*
Nombre: ${formData.nombre}
Tel: ${formData.telefono}

*Detalle del Pedido:*
${detallePedido}

${formData.entrega === 'Domicilio' ? `\n*Detalles de Entrega:*\n${deliveryDetail}\n` : ''}
*Total:* $${total} MXN

*Opciones seleccionadas:*
Método de Entrega: ${formData.entrega === 'Domicilio' ? 'Envío a domicilio' : 'Pasa a recoger'}
Forma de Pago: ${formData.pago === 'Efectivo' ? 'Efectivo al recibir' : 'Transferencia bancaria'}
${formData.notas ? `Notas: ${formData.notas}\n` : ''}
_Pedido generado desde el menú digital de MiPapantla_`;
}
