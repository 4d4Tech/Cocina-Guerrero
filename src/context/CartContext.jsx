import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
const CART_STORAGE_KEY = 'cocina_guerrero_cart_v1';
const TAX_RATE = 0.0825;

function buildCartLineKey(itemId, selectedModifiers = {}, selectedAddOns = []) {
  const modPart = Object.entries(selectedModifiers)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}:${v}`)
    .join('|');
  const addOnPart = [...selectedAddOns]
    .map((a) => a.name)
    .sort()
    .join('|');
  return `${itemId}__${modPart}__${addOnPart}`;
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const addItem = useCallback(
    ({ itemId, name, imageUrl, basePrice, quantity = 1, selectedModifiers = {}, selectedAddOns = [] }) => {
      const addOnTotal = selectedAddOns.reduce((sum, a) => sum + Number(a.price || 0), 0);
      const unitPrice = Number((Number(basePrice) + addOnTotal).toFixed(2));
      const key = buildCartLineKey(itemId, selectedModifiers, selectedAddOns);

      setItems((prev) => {
        const existing = prev.find((line) => line.key === key);
        if (existing) {
          return prev.map((line) =>
            line.key === key ? { ...line, quantity: line.quantity + quantity } : line
          );
        }
        return [
          ...prev,
          {
            key,
            itemId,
            name,
            imageUrl,
            basePrice: Number(basePrice),
            unitPrice,
            quantity,
            selectedModifiers,
            selectedAddOns,
          },
        ];
      });
    },
    []
  );

  const updateQuantity = useCallback((key, delta) => {
    setItems((prev) =>
      prev
        .map((line) =>
          line.key === key ? { ...line, quantity: Math.max(0, line.quantity + delta) } : line
        )
        .filter((line) => line.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((key) => {
    setItems((prev) => prev.filter((line) => line.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const reorderItems = useCallback((orderItems = []) => {
    const reconstructed = orderItems.map((item) => {
      const unitPrice =
        item.unitPrice ||
        (item.quantity > 0 ? Number((item.lineTotal / item.quantity).toFixed(2)) : 0);
      return {
        key: buildCartLineKey(item.itemId, item.selectedModifiers, item.selectedAddOns || []),
        itemId: item.itemId,
        name: item.name,
        imageUrl: item.imageUrl || '/images/menu/taco-plate.jpg',
        basePrice: unitPrice,
        unitPrice,
        quantity: item.quantity || 1,
        selectedModifiers: item.selectedModifiers || {},
        selectedAddOns: item.selectedAddOns || [],
      };
    });
    setItems(reconstructed);
    setIsCartOpen(true);
  }, []);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const itemCount = useMemo(
    () => items.reduce((sum, line) => sum + line.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => Number(items.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0).toFixed(2)),
    [items]
  );

  const tax = useMemo(() => Number((subtotal * TAX_RATE).toFixed(2)), [subtotal]);
  const total = useMemo(() => Number((subtotal + tax).toFixed(2)), [subtotal, tax]);

  const value = useMemo(
    () => ({
      items,
      itemCount,
      subtotal,
      tax,
      total,
      isCartOpen,
      openCart,
      closeCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      reorderItems,
    }),
    [
      items,
      itemCount,
      subtotal,
      tax,
      total,
      isCartOpen,
      openCart,
      closeCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      reorderItems,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
