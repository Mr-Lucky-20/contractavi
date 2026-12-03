import React, { createContext, useContext, useState, useEffect } from 'react';
import { getMaterialUnitConfig, getNormalizedUnitPrice } from '../utils/materialUnits';

const CartContext = createContext(null);

const CART_STORAGE_KEY = 'buildplus_cart_items';
const ORDER_HISTORY_CODES_KEY = 'buildplus_local_order_codes';
const ORDER_HISTORY_CACHE_KEY = 'buildplus_local_orders_cache';

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);

  // Save cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {}
  }, [cartItems]);

  const addToCart = (vendor, item, customQty = null) => {
    const unitCfg = getMaterialUnitConfig(item.materialType);
    const normalizedPrice = getNormalizedUnitPrice(item);
    const qtyToAdd = customQty !== null ? Number(customQty) : unitCfg.defaultQty;
    const key = `${vendor._id}_${item._id || item.materialType + '_' + item.brand}`;

    setCartItems((prev) => {
      const existingIndex = prev.findIndex((c) => c.key === key);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + qtyToAdd,
        };
        return updated;
      }
      return [
        ...prev,
        {
          key,
          vendorId: vendor._id,
          storeName: vendor.storeName,
          vendorCity: vendor.city,
          vendorContact: vendor.contact,
          inventoryId: item._id || null,
          materialType: item.materialType,
          brand: item.brand || item.materialType,
          spec: item.spec || '',
          unit: unitCfg.unit,
          unitPrice: normalizedPrice,
          quantity: qtyToAdd,
          step: unitCfg.step,
          minQty: unitCfg.minQty,
        },
      ];
    });
  };

  const updateQuantity = (key, newQty) => {
    setCartItems((prev) =>
      prev.map((item) => {
        if (item.key !== key) return item;
        const minLimit = item.minQty || 1;
        const qty = Math.max(minLimit, Number(newQty) || minLimit);
        return { ...item, quantity: qty };
      })
    );
  };

  const removeFromCart = (key) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.length;
  const cartTotal = cartItems.reduce(
    (sum, item) => sum + (Number(item.unitPrice) || 0) * (Number(item.quantity) || 0),
    0
  );

  // Track submitted order codes & local cache for seamless previous history
  const recordSubmittedOrder = (order) => {
    if (!order) return;
    try {
      const existingCodes = JSON.parse(localStorage.getItem(ORDER_HISTORY_CODES_KEY) || '[]');
      if (order.orderCode && !existingCodes.includes(order.orderCode)) {
        localStorage.setItem(
          ORDER_HISTORY_CODES_KEY,
          JSON.stringify([order.orderCode, ...existingCodes].slice(0, 50))
        );
      }

      const existingOrders = JSON.parse(localStorage.getItem(ORDER_HISTORY_CACHE_KEY) || '[]');
      const filtered = existingOrders.filter((o) => o.orderCode !== order.orderCode);
      localStorage.setItem(
        ORDER_HISTORY_CACHE_KEY,
        JSON.stringify([order, ...filtered].slice(0, 50))
      );
    } catch {}
  };

  const getLocalOrderCodes = () => {
    try {
      return JSON.parse(localStorage.getItem(ORDER_HISTORY_CODES_KEY) || '[]');
    } catch {
      return [];
    }
  };

  const getLocalOrdersCache = () => {
    try {
      return JSON.parse(localStorage.getItem(ORDER_HISTORY_CACHE_KEY) || '[]');
    } catch {
      return [];
    }
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        cartTotal,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        recordSubmittedOrder,
        getLocalOrderCodes,
        getLocalOrdersCache,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
