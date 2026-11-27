import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('apothecary_cart');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('apothecary_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (medicine, quantity = 1) => {
    if (!medicine || medicine.stockQuantity <= 0) return false;

    setCartItems((prevItems) => {
      const existing = prevItems.find((item) => item.id === medicine.id);
      if (existing) {
        const newQty = Math.min(existing.quantity + quantity, medicine.stockQuantity);
        return prevItems.map((item) =>
          item.id === medicine.id ? { ...item, quantity: newQty } : item
        );
      } else {
        const initialQty = Math.min(quantity, medicine.stockQuantity);
        return [
          ...prevItems,
          {
            id: medicine.id,
            name: medicine.name,
            manufacturer: medicine.manufacturer,
            price: Number(medicine.price),
            stockQuantity: medicine.stockQuantity,
            prescriptionRequired: medicine.prescriptionRequired,
            quantity: initialQty,
          },
        ];
      }
    });
    return true;
  };

  const updateQuantity = (id, newQuantity) => {
    setCartItems((prevItems) =>
      prevItems
        .map((item) => {
          if (item.id === id) {
            const capped = Math.max(1, Math.min(newQuantity, item.stockQuantity));
            return { ...item, quantity: capped };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (id) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.id !== id));
  };

  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem('apothecary_cart');
  };

  const totalItems = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const subtotal = cartItems.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        totalItems,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
