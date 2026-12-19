import { useCallback, useState } from 'react';
import { fetchOrderHistory } from '../services/orderService';

export function useOrderHistory(token, showToast, isAdmin = false) {
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const loadOrderHistory = useCallback(async () => {
    if (!token) {
      setOrders([]);
      return;
    }

    setOrdersLoading(true);
    try {
      const data = await fetchOrderHistory(token, isAdmin);
      setOrders(data.orders || []);
    } catch (error) {
      showToast(error.message || 'Unable to load order history', 'error');
      setOrders([]);
    } finally {
      setOrdersLoading(false);
    }
  }, [token, showToast, isAdmin]);

  function clearOrders() {
    setOrders([]);
  }

  return { orders, ordersLoading, loadOrderHistory, clearOrders };
}
