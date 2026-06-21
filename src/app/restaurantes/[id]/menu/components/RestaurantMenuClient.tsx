// src/app/restaurantes/[id]/menu/components/RestaurantMenuClient.tsx
"use client";

import React, { useState, useMemo } from 'react';
import { ArrowLeft, MagnifyingGlass as Search, ShoppingBag, Plus, Minus } from '@phosphor-icons/react';
import Link from 'next/link';
import Image from 'next/image';
import { Business, MenuItem } from '@/lib/fetchBusinesses';
import { useCart } from '../hooks/useCart';
import { CheckoutModal } from './CheckoutModal';
import { formatWhatsAppMessage } from '../utils/whatsappFormatter';

interface RestaurantMenuClientProps {
  business: Business;
}

export default function RestaurantMenuClient({ business }: RestaurantMenuClientProps) {
  const menuItems = useMemo(() => business.menuDigital || [], [business.menuDigital]);
  const { cart, updateQuantity, cartItemsCount, subtotal } = useCart(menuItems);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('todos');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    nombre: '',
    telefono: '',
    entrega: 'Domicilio',
    direccionEntrega: '',
    pago: 'Efectivo',
    notas: ''
  });

  const costoEnvio = formData.entrega === 'Domicilio' ? 50 : 0;
  const total = subtotal + costoEnvio;

  // Extract unique categories
  const categories = useMemo(() => {
    const cats = new Set<string>();
    menuItems.forEach(item => {
      if (item.categoria) {
        cats.add(item.categoria);
      }
    });
    return ['todos', ...Array.from(cats)];
  }, [menuItems]);

  // Filter items by category and search query
  const filteredItems = useMemo(() => {
    return menuItems.filter(item => {
      const matchesCategory = selectedCategory === 'todos' || item.categoria === selectedCategory;
      const matchesSearch = item.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.descripcion && item.descripcion.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [menuItems, selectedCategory, searchQuery]);

  const triggerWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!business.phoneDigits) {
      alert('Este negocio no tiene configurado un teléfono de WhatsApp.');
      return;
    }

    const message = formatWhatsAppMessage({
      businessName: business.nombre,
      cart,
      menuItems,
      formData,
      total,
      costoEnvio
    });

    const phone = business.phoneDigits.startsWith('52') ? business.phoneDigits : `52${business.phoneDigits}`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 pb-28 font-sans">
      {/* Premium Hero / Header Section */}
      <header className="relative h-48 md:h-64 w-full overflow-hidden border-b border-zinc-800">
        {business.photo ? (
          <Image
            src={business.photo}
            alt={business.nombre}
            fill
            className="object-cover opacity-40 blur-sm scale-105"
            priority
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#814739]/40 to-[#bb904d]/40" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/60 to-transparent" />
        
        {/* Navigation & Title */}
        <div className="absolute inset-x-0 bottom-0 p-6 flex flex-col gap-2 max-w-4xl mx-auto w-full">
          <Link 
            href={`/restaurantes/${business.id}`}
            className="self-start flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-zinc-800/80 transition-all mb-2"
          >
            <ArrowLeft size={14} /> Volver al detalle
          </Link>
          <span className="text-xs font-bold text-[#bb904d] tracking-widest uppercase">Menú Digital</span>
          <h1 className="text-2xl md:text-4xl font-black text-white">{business.nombre}</h1>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        
        {/* Search & Filters */}
        <div className="space-y-4">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-zinc-500">
              <Search size={18} />
            </span>
            <input
              type="text"
              placeholder="Buscar platillo o bebida..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-[#121214] border border-zinc-800 rounded-xl text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-[#bb904d] transition-colors"
            />
          </div>

          {/* Categories Pill List */}
          {categories.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-bold capitalize whitespace-nowrap transition-all border ${
                    selectedCategory === cat
                      ? 'bg-[#bb904d] text-white border-[#bb904d]'
                      : 'bg-[#121214] text-zinc-400 border-zinc-800 hover:text-white hover:border-zinc-700'
                  }`}
                >
                  {cat === 'todos' ? 'Todos' : cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Menu Items Grid */}
        {filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredItems.map(item => {
              const qty = cart[item.id] || 0;
              const price = typeof item.precio === 'number' ? item.precio : Number(item.precio) || 0;
              const isAvailable = item.disponible !== false;

              return (
                <div 
                  key={item.id} 
                  className={`bg-[#121214] border border-zinc-800/80 rounded-2xl p-4 flex gap-4 transition-all duration-300 hover:border-zinc-700 ${
                    !isAvailable ? 'opacity-50 select-none' : ''
                  }`}
                >
                  {/* Photo if exists */}
                  {item.fotoUrl && (
                    <div className="relative w-24 h-24 rounded-xl overflow-hidden shrink-0 border border-zinc-800/60 bg-zinc-900">
                      <img
                        src={item.fotoUrl}
                        alt={item.nombre}
                        className="object-cover w-full h-full"
                      />
                    </div>
                  )}

                  {/* Details */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start gap-2">
                        <h3 className="font-bold text-white text-base line-clamp-1">{item.nombre}</h3>
                        <span className="font-bold text-[#bb904d] text-sm shrink-0">
                          ${price.toFixed(2)}
                        </span>
                      </div>
                      {item.descripcion && (
                        <p className="text-xs text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                          {item.descripcion}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-zinc-800/40">
                      <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wide">
                        {isAvailable ? 'Disponible' : 'Agotado'}
                      </span>

                      {isAvailable && (
                        <div className="flex items-center gap-2.5">
                          {qty > 0 ? (
                            <>
                              <button
                                onClick={() => updateQuantity(item.id, -1)}
                                className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 flex items-center justify-center transition-colors border border-zinc-700"
                              >
                                <Minus size={14} />
                              </button>
                              <span className="font-bold text-sm text-white w-4 text-center">
                                {qty}
                              </span>
                              <button
                                onClick={() => updateQuantity(item.id, 1)}
                                className="w-8 h-8 rounded-lg bg-[#bb904d] hover:bg-[#a27b3e] text-white flex items-center justify-center transition-colors border border-[#a27b3e]"
                              >
                                <Plus size={14} />
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={() => updateQuantity(item.id, 1)}
                              className="px-3.5 py-1.5 rounded-lg bg-[#bb904d]/10 hover:bg-[#bb904d] text-[#bb904d] hover:text-white text-xs font-bold flex items-center gap-1 transition-all border border-[#bb904d]/20 hover:border-[#bb904d]"
                            >
                              <Plus size={12} /> Agregar
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16 border border-zinc-800 border-dashed rounded-2xl space-y-3">
            <ShoppingBag className="mx-auto text-zinc-650 opacity-40" size={48} />
            <div className="space-y-1">
              <p className="font-semibold text-zinc-400">No encontramos productos</p>
              <p className="text-xs text-zinc-500">Prueba ajustando los filtros o la búsqueda.</p>
            </div>
          </div>
        )}
      </main>

      {/* Floating Bottom Cart Bar */}
      {cartItemsCount > 0 && (
        <div className="fixed bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black via-black/90 to-transparent z-40">
          <button
            onClick={() => setIsCheckoutOpen(true)}
            className="max-w-md mx-auto w-full bg-[#bb904d] hover:bg-[#a27b3e] text-white font-bold p-4 rounded-xl flex justify-between items-center transition-all shadow-lg shadow-amber-950/20 active:scale-[0.99] border border-[#a27b3e]"
          >
            <div className="flex items-center gap-2">
              <ShoppingBag size={18} />
              <span>Ver mi pedido ({cartItemsCount})</span>
            </div>
            <span className="font-mono text-sm">${subtotal.toFixed(2)} MXN</span>
          </button>
        </div>
      )}

      {/* Confirmation Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onSubmit={triggerWhatsApp}
        formData={formData}
        setFormData={setFormData}
        subtotal={subtotal}
        total={total}
        costoEnvio={costoEnvio}
        cart={cart}
        menuItems={menuItems}
      />
    </div>
  );
}
