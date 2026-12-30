import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { CartItem, Product } from '../types';

interface CartToastMessage {
  id: number;
  text: string;
}

export function isDemoCartProduct(product: Product): boolean {
  return Boolean(product.isDemoData) || product.id.startsWith('prod-');
}

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  totalQuantityKg: number;
  subtotal: number;
  hasDemoItems: boolean;
  demoItems: CartItem[];
  toast: CartToastMessage | null;
  addToCart: (product: Product, quantity?: number) => boolean;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  removeDemoItems: () => void;
  clearCart: () => void;
  dismissToast: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);
const STORAGE_KEY = 'directfarm_demo_cart_v1';

function deduplicateCartItems(rawItems: CartItem[]): CartItem[] {
  const byId = new Map<string, CartItem>();
  for (const entry of rawItems) {
    if (!entry?.product?.id) continue;
    const minQty = Math.max(1, entry.product.minOrderQty || 1);
    const maxQty = Math.max(0, entry.product.availableQuantity || 0);
    if (maxQty <= 0) continue;

    const existing = byId.get(entry.product.id);
    if (existing) {
      const mergedQty = Math.min(maxQty, existing.quantity + Math.max(1, entry.quantity));
      byId.set(entry.product.id, { ...existing, quantity: mergedQty });
    } else {
      const clampedQty = Math.min(maxQty, Math.max(minQty, entry.quantity || minQty));
      byId.set(entry.product.id, { product: entry.product, quantity: clampedQty });
    }
  }
  return Array.from(byId.values());
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as CartItem[];
      return Array.isArray(parsed) ? deduplicateCartItems(parsed) : [];
    } catch {
      return [];
    }
  });

  const [toast, setToast] = useState<CartToastMessage | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors in sandboxed iframes
    }
  }, [items]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const addToCart = (product: Product, quantity = product.minOrderQty): boolean => {
    const available = Math.max(0, Number(product.availableQuantity || 0));
    const minQty = Math.max(1, Number(product.minOrderQty || 1));

    if (available <= 0) {
      setToast({
        id: Date.now(),
        text: `${product.name} is currently out of stock and cannot be added.`,
      });
      return false;
    }

    if (available < minQty) {
      setToast({
        id: Date.now(),
        text: `${product.name} has less than the minimum order quantity (${minQty} ${product.unit}) available.`,
      });
      return false;
    }

    const requestedQty = Math.max(minQty, Number(quantity || minQty));
    const existing = items.find((entry) => entry.product.id === product.id);
    let outcomeMessage: string;
    let nextItems: CartItem[];

    if (existing) {
      const nextQty = Math.min(available, existing.quantity + requestedQty);
      if (existing.quantity >= available) {
        outcomeMessage = `Maximum available stock (${available} ${product.unit}) for ${product.name} is already in your cart.`;
      } else if (nextQty < existing.quantity + requestedQty) {
        outcomeMessage = `Adjusted ${product.name} to available stock limit (${available} ${product.unit}).`;
      } else {
        outcomeMessage = `Updated ${product.name} quantity to ${nextQty} ${product.unit} in your cart.`;
      }
      nextItems = items.map((entry) =>
        entry.product.id === product.id
          ? { ...entry, product, quantity: nextQty }
          : entry
      );
    } else {
      const initialQty = Math.min(available, requestedQty);
      if (initialQty < requestedQty) {
        outcomeMessage = `Added ${initialQty} ${product.unit} of ${product.name} (max available stock).`;
      } else if (isDemoCartProduct(product)) {
        outcomeMessage = `Added ${initialQty} ${product.unit} of ${product.name} (demo sample — not orderable via live checkout).`;
      } else {
        outcomeMessage = `Added ${initialQty} ${product.unit} of ${product.name} to your cart`;
      }
      nextItems = [...items, { product, quantity: initialQty }];
    }

    setItems(nextItems);
    setToast({
      id: Date.now(),
      text: outcomeMessage,
    });
    return true;
  };

  const updateQuantity = (productId: string, quantity: number) => {
    const target = items.find((entry) => entry.product.id === productId);
    if (!target) return;

    const minQty = Math.max(1, Number(target.product.minOrderQty || 1));
    const maxQty = Math.max(0, Number(target.product.availableQuantity || 0));

    if (maxQty <= 0) {
      setItems((prev) => prev.filter((entry) => entry.product.id !== productId));
      setToast({
        id: Date.now(),
        text: `${target.product.name} is out of stock and was removed from your cart.`,
      });
      return;
    }

    if (quantity < minQty) {
      setItems((prev) =>
        prev.map((entry) =>
          entry.product.id === productId ? { ...entry, quantity: minQty } : entry
        )
      );
      setToast({
        id: Date.now(),
        text: `Minimum order for ${target.product.name} is ${minQty} ${target.product.unit}. Use Remove to delete the item.`,
      });
      return;
    }

    if (quantity > maxQty) {
      setItems((prev) =>
        prev.map((entry) =>
          entry.product.id === productId ? { ...entry, quantity: maxQty } : entry
        )
      );
      setToast({
        id: Date.now(),
        text: `Only ${maxQty} ${target.product.unit} of ${target.product.name} available in stock.`,
      });
      return;
    }

    setItems((prev) =>
      prev.map((entry) =>
        entry.product.id === productId ? { ...entry, quantity } : entry
      )
    );
  };

  const removeFromCart = (productId: string) => {
    setItems((prev) => prev.filter((entry) => entry.product.id !== productId));
  };

  const removeDemoItems = () => {
    setItems((prev) => prev.filter((entry) => !isDemoCartProduct(entry.product)));
    setToast({
      id: Date.now(),
      text: 'Removed demo sample products from your cart.',
    });
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalItems = useMemo(() => items.length, [items]);
  const totalQuantityKg = useMemo(
    () => items.reduce((sum, entry) => sum + entry.quantity, 0),
    [items]
  );
  const subtotal = useMemo(
    () => items.reduce((sum, entry) => sum + entry.product.pricePerUnit * entry.quantity, 0),
    [items]
  );
  const demoItems = useMemo(
    () => items.filter((entry) => isDemoCartProduct(entry.product)),
    [items]
  );
  const hasDemoItems = demoItems.length > 0;

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        totalQuantityKg,
        subtotal,
        hasDemoItems,
        demoItems,
        toast,
        addToCart,
        updateQuantity,
        removeFromCart,
        removeDemoItems,
        clearCart,
        dismissToast: () => setToast(null),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
