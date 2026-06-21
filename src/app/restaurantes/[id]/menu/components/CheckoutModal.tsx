// src/app/restaurantes/[id]/menu/components/CheckoutModal.tsx
import React from 'react';
import { X, PaperPlaneRight as Send } from '@phosphor-icons/react';
import { MenuItem } from '@/lib/fetchBusinesses';
import { CartState } from '../hooks/useCart';

interface FormDataState {
  nombre: string;
  telefono: string;
  entrega: string;
  direccionEntrega: string;
  pago: string;
  notas: string;
}

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  formData: FormDataState;
  setFormData: React.Dispatch<React.SetStateAction<FormDataState>>;
  subtotal: number;
  total: number;
  costoEnvio: number;
  cart: CartState;
  menuItems: MenuItem[];
}

export function CheckoutModal({
  isOpen,
  onClose,
  onSubmit,
  formData,
  setFormData,
  subtotal,
  total,
  costoEnvio,
  cart,
  menuItems,
}: CheckoutModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex flex-col justify-end md:justify-center md:items-center p-0 md:p-4 animate-fadeIn">
      <div className="bg-[#121214] w-full md:max-w-lg max-h-[90vh] md:max-h-[85vh] overflow-y-auto rounded-t-3xl md:rounded-3xl p-6 space-y-6 border-t md:border border-zinc-800 shadow-2xl relative">
        
        {/* Header */}
        <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
          <h2 className="text-xl font-bold flex items-center gap-2 text-white">
            Confirmar Pedido
          </h2>
          <button 
            onClick={onClose} 
            className="text-zinc-400 hover:text-white bg-zinc-800/60 p-2 rounded-full transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Resumen de Compra */}
        <div className="bg-[#1c1c1f] border border-zinc-800 p-4 rounded-2xl space-y-3">
          <p className="text-[10px] text-zinc-400 font-bold tracking-widest uppercase">Resumen del Pedido</p>
          <div className="space-y-2 max-h-[150px] overflow-y-auto pr-1">
            {Object.entries(cart).map(([id, qty]) => {
              const item = menuItems.find((m) => m.id === id);
              if (!item) return null;
              const price = typeof item.precio === 'number' ? item.precio : Number(item.precio) || 0;
              return (
                <div key={id} className="flex justify-between text-sm text-zinc-300">
                  <span className="font-medium">{item.nombre} <span className="text-zinc-500">x{qty}</span></span>
                  <span className="font-mono text-zinc-400">${(price * qty).toFixed(2)} MXN</span>
                </div>
              );
            })}
          </div>
          
          <div className="border-t border-zinc-800 pt-3 space-y-1.5 text-sm">
            <div className="flex justify-between text-zinc-400">
              <span>Subtotal</span>
              <span className="font-mono">${subtotal.toFixed(2)} MXN</span>
            </div>
            {formData.entrega === 'Domicilio' && (
              <div className="flex justify-between text-zinc-400">
                <span>Costo de envío</span>
                <span className="font-mono">${costoEnvio.toFixed(2)} MXN</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-base text-[#bb904d] pt-1">
              <span>Total</span>
              <span className="font-mono text-lg">${total.toFixed(2)} MXN</span>
            </div>
          </div>
        </div>

        {/* Formulario */}
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wider text-zinc-400 font-bold">Nombre Completo *</label>
            <input 
              type="text" 
              required 
              placeholder="Ej. Juan García"
              className="w-full p-3.5 bg-[#1c1c1f] rounded-xl text-sm border border-zinc-800 focus:outline-none focus:border-[#bb904d] text-white transition-colors"
              value={formData.nombre} 
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wider text-zinc-400 font-bold">Teléfono de contacto *</label>
            <input 
              type="tel" 
              required 
              placeholder="Ej. 784 123 4567"
              className="w-full p-3.5 bg-[#1c1c1f] rounded-xl text-sm border border-zinc-800 focus:outline-none focus:border-[#bb904d] text-white transition-colors"
              value={formData.telefono} 
              onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs uppercase tracking-wider text-zinc-400 font-bold">Método de Entrega *</label>
              <select 
                className="w-full p-3.5 bg-[#1c1c1f] rounded-xl text-sm border border-zinc-800 focus:outline-none focus:border-[#bb904d] text-white transition-colors"
                value={formData.entrega} 
                onChange={(e) => setFormData({ ...formData, entrega: e.target.value })}
              >
                <option value="Domicilio">Envío a domicilio (+$50.00 MXN)</option>
                <option value="Recoger">Pasa a recoger</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs uppercase tracking-wider text-zinc-400 font-bold">Forma de Pago *</label>
              <select 
                className="w-full p-3.5 bg-[#1c1c1f] rounded-xl text-sm border border-zinc-800 focus:outline-none focus:border-[#bb904d] text-white transition-colors"
                value={formData.pago} 
                onChange={(e) => setFormData({ ...formData, pago: e.target.value })}
              >
                <option value="Efectivo">Efectivo al recibir</option>
                <option value="Transferencia">Transferencia bancaria</option>
              </select>
            </div>
          </div>

          {/* Conditional Address Input */}
          {formData.entrega === 'Domicilio' && (
            <div className="space-y-1.5 animate-fadeIn">
              <label className="text-xs uppercase tracking-wider text-zinc-400 font-bold">Dirección de Envío *</label>
              <input 
                type="text" 
                required 
                placeholder="Calle, Número, Colonia, Referencias"
                className="w-full p-3.5 bg-[#1c1c1f] rounded-xl text-sm border border-zinc-800 focus:outline-none focus:border-[#bb904d] text-white transition-colors"
                value={formData.direccionEntrega || ''} 
                onChange={(e) => setFormData({ ...formData, direccionEntrega: e.target.value })}
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wider text-zinc-400 font-bold">Notas Adicionales</label>
            <textarea 
              placeholder="Indicaciones para el repartidor o detalles de tu pedido..." 
              rows={2}
              className="w-full p-3.5 bg-[#1c1c1f] rounded-xl text-sm border border-zinc-800 focus:outline-none focus:border-[#bb904d] resize-none text-white transition-colors"
              value={formData.notas} 
              onChange={(e) => setFormData({ ...formData, notas: e.target.value })}
            />
          </div>

          <button 
            type="submit"
            className="w-full mt-2 bg-[#25D366] hover:bg-[#128C7E] text-white font-bold p-4 rounded-xl flex justify-center items-center gap-2 transition-colors text-sm shadow-lg shadow-emerald-950/20"
          >
            <Send size={16} /> Enviar pedido por WhatsApp
          </button>
        </form>
      </div>
    </div>
  );
}
