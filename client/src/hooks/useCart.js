import { useEffect, useMemo, useState } from 'react';
import { readStoredJSON } from '../data/formatters';
import { DELIVERY_FEE } from '../data/constants';

export { DELIVERY_FEE };

export function useCart(showToast) {
  const [cart, setCart] = useState(() => {
    const storedCart = readStoredJSON('ff_cart', []);
    return Array.isArray(storedCart) ? storedCart : [];
  });

  useEffect(() => {
    localStorage.setItem('ff_cart', JSON.stringify(cart));
  }, [cart]);

  const cartCount = useMemo(
    () => cart.reduce((total, item) => total + Number(item.qty || 0), 0),
    [cart],
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((total, item) => total + Number(item.price || 0) * Number(item.qty || 0), 0),
    [cart],
  );

  const cartTotal = cartSubtotal + (cart.length ? DELIVERY_FEE : 0);

  function addToCart(food) {
    if (food.isAvailabe === false) return;

    setCart((currentCart) => {
      const existingItem = currentCart.find((item) => item._id === food._id);
      if (existingItem) {
        return currentCart.map((item) => (
          item._id === food._id ? { ...item, qty: item.qty + 1 } : item
        ));
      }
      return [...currentCart, { ...food, qty: 1 }];
    });

    showToast(`${food.title} added to cart`, 'success');
  }

  function changeQuantity(foodId, delta) {
    setCart((currentCart) => currentCart
      .map((item) => (item._id === foodId ? { ...item, qty: item.qty + delta } : item))
      .filter((item) => item.qty > 0));
  }

  function removeFromCart(foodId) {
    setCart((currentCart) => currentCart.filter((item) => item._id !== foodId));
  }

  function clearCart() {
    setCart([]);
  }

  return {
    cart,
    cartCount,
    cartSubtotal,
    cartTotal,
    addToCart,
    changeQuantity,
    removeFromCart,
    clearCart,
  };
}
