import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cartService } from '../services/index';
import { useAuth } from './AuthContext';
import { getErrorMessage } from '../utils/formatters';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState({ items: [], totals: { subtotalRent: 0, totalDeposit: 0, grandTotal: 0 } });
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) { setCart({ items: [], totals: { subtotalRent: 0, totalDeposit: 0, grandTotal: 0 } }); return; }
    try {
      setLoading(true);
      const res = await cartService.getCart();
      setCart(res.data.data);
    } catch {
      // silent fail
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const addToCart = useCallback(async (productId, quantity, rentalDurationMonths) => {
    const res = await cartService.addItem({ product_id: productId, quantity, rental_duration_months: rentalDurationMonths });
    setCart(res.data.data);
    return res.data.data;
  }, []);

  const updateItem = useCallback(async (itemId, updates) => {
    const res = await cartService.updateItem(itemId, updates);
    setCart(res.data.data);
  }, []);

  const removeItem = useCallback(async (itemId) => {
    const res = await cartService.removeItem(itemId);
    setCart(res.data.data);
  }, []);

  const clearCart = useCallback(() => {
    setCart({ items: [], totals: { subtotalRent: 0, totalDeposit: 0, grandTotal: 0 } });
  }, []);

  const cartCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  const isInCart = (productId) => cart.items.some((item) => item.product_id === productId);

  return (
    <CartContext.Provider value={{ cart, loading, cartCount, isInCart, addToCart, updateItem, removeItem, clearCart, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
