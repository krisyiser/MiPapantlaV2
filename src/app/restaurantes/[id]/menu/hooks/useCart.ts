// src/app/restaurantes/[id]/menu/hooks/useCart.ts
import { useState } from 'react';
import { MenuItem } from '@/lib/fetchBusinesses';

export interface CartState {
  [itemId: string]: number;
}

export function useCart(menuItems: MenuItem[]) {
  const [cart, setCart] = useState<CartState>({});

  const updateQuantity = (id: string, delta: number) => {
    setCart((prev) => {
      const current = prev[id] || 0;
      const next = current + delta;
      if (next <= 0) {
        const { [id]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [id]: next };
    });
  };

  const clearCart = () => {
    setCart({});
  };

  const cartItemsCount = Object.values(cart).reduce((a, b) => a + b, 0);

  const subtotal = Object.entries(cart).reduce((sum, [id, qty]) => {
    const item = menuItems.find((m) => m.id === id);
    const price = item ? (typeof item.precio === 'number' ? item.precio : Number(item.precio) || 0) : 0;
    return sum + price * qty;
  }, 0);

  return { cart, updateQuantity, clearCart, cartItemsCount, subtotal };
}
