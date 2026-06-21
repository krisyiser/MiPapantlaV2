"use client";

import React, { useMemo } from "react";
import { MenuItem, Business } from "@/lib/fetchBusinesses";
import { useCart } from "@/context/CartContext";
import { 
  ShoppingBag, 
  Plus, 
  Minus, 
  Trash, 
  PaperPlaneRight, 
  Clock, 
  CreditCard 
} from "@phosphor-icons/react";

interface DigitalMenuProps {
  business: Business;
}

export default function DigitalMenu({ business }: DigitalMenuProps) {
  const { cartItems, addToCart, removeFromCart, updateQuantity, getTotalPrice, generateWhatsAppLink } = useCart();

  const menu = business.menuDigital || [];
  
  // Group menu items by category
  const groupedItems = useMemo(() => {
    const groups: Record<string, MenuItem[]> = {};
    const items = business.menuDigital || [];
    items.forEach((item) => {
      const cat = item.categoria || "Otros";
      if (!groups[cat]) {
        groups[cat] = [];
      }
      groups[cat].push(item);
    });
    return groups;
  }, [business.menuDigital]);

  // Find quantity of an item in the cart
  const getItemQuantity = (itemId: string) => {
    const found = cartItems.find((ci) => ci.item.id === itemId);
    return found ? found.quantity : 0;
  };

  const handleSendOrder = () => {
    const link = generateWhatsAppLink(business.telefono || business.phoneDigits);
    if (link) {
      window.open(link, "_blank", "noopener,noreferrer");
    }
  };

  if (menu.length === 0) {
    return (
      <div className="bg-white text-gray-700 border border-gray-100 rounded-xl p-6 text-center space-y-2">
        <p className="font-semibold text-lg">Menú digital no disponible</p>
        <p className="text-sm text-gray-500">Este negocio aún no ha configurado su catálogo digital.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Informative Pills */}
      <div className="flex flex-wrap gap-3 text-xs text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-100 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.4)]">
        <span className="flex items-center gap-1.5 font-medium">
          <Clock size={14} className="text-[#bb904d]" />
          Listo para pedir por WhatsApp
        </span>
        <span className="flex items-center gap-1.5 font-medium">
          <CreditCard size={14} className="text-[#bb904d]" />
          Pago directo al comercio
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Menu Items List */}
        <div className="lg:col-span-2 space-y-8">
          {Object.entries(groupedItems).map(([category, items]) => (
            <div key={category} className="space-y-4">
              <h3 className="text-xl font-bold text-gray-800 border-b border-gray-100 pb-2 capitalize">
                {category}
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {items.map((item) => {
                  const qty = getItemQuantity(item.id);
                  const isAvailable = item.disponible !== false;
                  
                  return (
                    <div
                      key={item.id}
                      className={`premium-glass-card premium-glass-hover rounded-xl p-4 flex flex-col justify-between ${
                        !isAvailable ? "opacity-60" : ""
                      }`}
                    >
                      <div>
                        {item.fotoUrl && (
                          <div className="w-full h-32 rounded-lg overflow-hidden mb-3 relative bg-gray-150 border border-gray-100">
                            <img
                              src={item.fotoUrl}
                              alt={item.nombre}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <div className="flex justify-between items-start gap-2">
                          <h4 className="font-bold text-gray-800 text-base">{item.nombre}</h4>
                          <span className="font-semibold text-[#814739] text-base shrink-0">
                            ${item.precio.toFixed(2)}
                          </span>
                        </div>
                        {item.descripcion && (
                          <p className="text-xs text-gray-500 mt-1 leading-normal line-clamp-2">{item.descripcion}</p>
                        )}
                      </div>

                      <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                        <span className="text-xs text-gray-400 font-medium">
                          {isAvailable ? "Disponible" : "Agotado"}
                        </span>
                        
                        {isAvailable && (
                          <div className="flex items-center gap-2">
                            {qty > 0 ? (
                              <>
                                <button
                                  onClick={() => updateQuantity(item.id, qty - 1)}
                                  className="w-8 h-8 rounded-full bg-slate-50 hover:bg-slate-100 text-slate-700 flex items-center justify-center transition border border-slate-200"
                                >
                                  <Minus size={14} />
                                </button>
                                <span className="font-bold text-sm text-gray-805 min-w-[16px] text-center">
                                  {qty}
                                </span>
                                <button
                                  onClick={() => updateQuantity(item.id, qty + 1)}
                                  className="w-8 h-8 rounded-full bg-[#bb904d] hover:bg-[#814739] text-white flex items-center justify-center transition shadow-[inset_0_1px_0_0_rgba(255,255,255,0.25)] border border-[#a27b3e]"
                                >
                                  <Plus size={14} />
                                </button>
                              </>
                            ) : (
                              <button
                                onClick={() => addToCart(item, business.id, business.nombre)}
                                className="px-3 py-1.5 rounded-lg bg-[#bb904d] hover:bg-[#814739] text-white text-xs font-semibold flex items-center gap-1 transition shadow-[inset_0_1px_0_0_rgba(255,255,255,0.25)] border border-[#a27b3e]"
                              >
                                <Plus size={12} weight="bold" /> Agregar
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Sidebar / Checkout Summary */}
        <div className="lg:col-span-1">
          <div className="premium-glass-card rounded-2xl p-5 sticky top-6 space-y-4">
            <h3 className="font-bold text-gray-800 text-lg flex items-center gap-2 border-b border-gray-100 pb-3">
              <ShoppingBag className="text-[#bb904d]" size={20} />
              Tu Pedido
            </h3>

            {cartItems.length === 0 ? (
              <div className="text-center py-8 text-gray-400 space-y-2">
                <ShoppingBag className="mx-auto opacity-30" size={40} />
                <p className="text-sm">Agrega artículos del menú para iniciar tu pedido.</p>
              </div>
            ) : (
              <>
                <div className="divide-y divide-gray-50 max-h-80 overflow-y-auto pr-1">
                  {cartItems.map((ci) => (
                    <div key={ci.item.id} className="py-3 flex items-start justify-between gap-3 text-sm">
                      <div className="space-y-0.5">
                        <p className="font-semibold text-gray-800">{ci.item.nombre}</p>
                        <p className="text-xs text-gray-400">${ci.item.precio.toFixed(2)} c/u</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => updateQuantity(ci.item.id, ci.quantity - 1)}
                          className="w-6 h-6 rounded-full bg-gray-50 hover:bg-gray-100 text-gray-600 flex items-center justify-center border border-gray-150"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="font-semibold text-gray-800 min-w-[12px] text-center">
                          {ci.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(ci.item.id, ci.quantity + 1)}
                          className="w-6 h-6 rounded-full bg-gray-50 hover:bg-gray-100 text-gray-600 flex items-center justify-center border border-gray-150"
                        >
                          <Plus size={12} />
                        </button>
                        <button
                          onClick={() => removeFromCart(ci.item.id)}
                          className="text-red-500 hover:text-red-700 ml-1"
                          title="Eliminar"
                        >
                          <Trash size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-gray-100 pt-4 space-y-3">
                  <div className="flex justify-between font-bold text-gray-800 text-base">
                    <span>Total estimado:</span>
                    <span>${getTotalPrice().toFixed(2)}</span>
                  </div>
                  
                  <button
                    onClick={handleSendOrder}
                    className="w-full bg-[#25d366] hover:bg-[#128c7e] text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow transition-all hover:scale-[1.01] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.25)] border border-[#1e9d4b]"
                  >
                    <PaperPlaneRight size={18} weight="regular" />
                    Enviar Pedido por WhatsApp
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
