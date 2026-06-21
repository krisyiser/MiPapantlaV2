"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { MenuItem } from "@/lib/fetchBusinesses";

export interface CartItem {
  item: MenuItem;
  quantity: number;
}

interface CartContextType {
  cartItems: CartItem[];
  activeBusinessId: number | null;
  activeBusinessName: string | null;
  addToCart: (item: MenuItem, businessId: number, businessName: string) => void;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalPrice: () => number;
  generateWhatsAppLink: (phone: string) => string;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [activeBusinessId, setActiveBusinessId] = useState<number | null>(null);
  const [activeBusinessName, setActiveBusinessName] = useState<string | null>(null);

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem("mipapantla_cart");
    const savedBizId = localStorage.getItem("mipapantla_cart_biz_id");
    const savedBizName = localStorage.getItem("mipapantla_cart_biz_name");
    
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart));
      } catch (e) {
        console.error("Error loading cart from localStorage:", e);
      }
    }
    if (savedBizId) {
      setActiveBusinessId(Number(savedBizId));
    }
    if (savedBizName) {
      setActiveBusinessName(savedBizName);
    }
  }, []);

  // Save cart to localStorage on change
  const saveCart = (items: CartItem[], bizId: number | null, bizName: string | null) => {
    setCartItems(items);
    setActiveBusinessId(bizId);
    setActiveBusinessName(bizName);
    
    if (items.length === 0) {
      localStorage.removeItem("mipapantla_cart");
      localStorage.removeItem("mipapantla_cart_biz_id");
      localStorage.removeItem("mipapantla_cart_biz_name");
    } else {
      localStorage.setItem("mipapantla_cart", JSON.stringify(items));
      if (bizId !== null) localStorage.setItem("mipapantla_cart_biz_id", String(bizId));
      if (bizName !== null) localStorage.setItem("mipapantla_cart_biz_name", bizName);
    }
  };

  const addToCart = (item: MenuItem, businessId: number, businessName: string) => {
    // If ordering from a different business, clear previous cart first
    let newItems = [...cartItems];
    if (activeBusinessId !== null && activeBusinessId !== businessId) {
      newItems = [];
    }

    const existingIndex = newItems.findIndex((ci) => ci.item.id === item.id);
    if (existingIndex > -1) {
      newItems[existingIndex].quantity += 1;
    } else {
      newItems.push({ item, quantity: 1 });
    }

    saveCart(newItems, businessId, businessName);
  };

  const removeFromCart = (itemId: string) => {
    const newItems = cartItems.filter((ci) => ci.item.id !== itemId);
    const hasItems = newItems.length > 0;
    saveCart(
      newItems,
      hasItems ? activeBusinessId : null,
      hasItems ? activeBusinessName : null
    );
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    const newItems = cartItems.map((ci) =>
      ci.item.id === itemId ? { ...ci, quantity } : ci
    );
    saveCart(newItems, activeBusinessId, activeBusinessName);
  };

  const clearCart = () => {
    saveCart([], null, null);
  };

  const getTotalPrice = () => {
    return cartItems.reduce((acc, ci) => acc + ci.item.precio * ci.quantity, 0);
  };

  const generateWhatsAppLink = (phone: string) => {
    if (cartItems.length === 0) return "";
    
    // Clean phone number: keep only digits
    const cleanPhone = phone.replace(/[^\d]/g, "");
    
    // Format message
    let message = `¡Hola! Me gustaría hacer un pedido desde la app MiPapantla en *${activeBusinessName || "tu negocio"}*:\n\n`;
    
    cartItems.forEach((ci) => {
      const itemTotal = ci.item.precio * ci.quantity;
      message += `• *${ci.quantity}x* ${ci.item.nombre}`;
      if (ci.item.categoria) {
        message += ` (_${ci.item.categoria}_)`;
      }
      message += ` - $${itemTotal.toFixed(2)}\n`;
    });
    
    message += `\n*Total a pagar: $${getTotalPrice().toFixed(2)}*\n\nPor favor confirme mi orden e indique el tiempo estimado de entrega/preparación. ¡Gracias!`;
    
    const encodedText = encodeURIComponent(message);
    
    // Check if phone has country code, if not prepend Mexico's (+52)
    const finalPhone = cleanPhone.length === 10 ? `52${cleanPhone}` : cleanPhone;
    
    return `https://wa.me/${finalPhone}?text=${encodedText}`;
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        activeBusinessId,
        activeBusinessName,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getTotalPrice,
        generateWhatsAppLink,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
