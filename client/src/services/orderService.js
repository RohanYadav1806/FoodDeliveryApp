import { apiRequest } from './api';

function authHeaders(token) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

export function fetchOrderHistory(token, isAdmin = false) {
  const path = isAdmin ? '/order/all' : '/order/history';
  return apiRequest(path, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function createOrder(cart, paymentMethod, token) {
  const orderItems = cart.map((item) => ({
    title: item.title,
    price: Number(item.price),
    qty: Number(item.qty),
  }));

  return apiRequest('/order/place', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ cart: orderItems, paymentMethod }),
  });
}

export function cancelOrder(orderId, reason, details, token) {
  return apiRequest(`/order/${encodeURIComponent(orderId)}/cancel`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ reason, details }),
  });
}

export function submitReturnRequest(orderId, request, token) {
  return apiRequest(`/order/${encodeURIComponent(orderId)}/return`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(request),
  });
}

export function reviewReturnRequest(orderId, decision, adminNote, token) {
  return apiRequest(`/order/return/${encodeURIComponent(orderId)}/review`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify({ decision, adminNote }),
  });
}

export function resolveReturnRequest(orderId, resolution, refundReference, token) {
  return apiRequest(`/order/return/${encodeURIComponent(orderId)}/resolve`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify({ resolution, refundReference }),
  });
}

export function confirmCancellationRefund(orderId, token) {
  return apiRequest(`/order/cancellation/${encodeURIComponent(orderId)}/refund`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify({ confirmation: 'cash_refunded' }),
  });
}


export function updateOrderStatus(orderId, status, token) {
  return apiRequest(`/order/status/${encodeURIComponent(orderId)}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify({ status }),
  });
}

export function confirmCashPayment(orderId, token) {
  return apiRequest(`/order/payment/${encodeURIComponent(orderId)}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify({ confirmation: 'cash_received' }),
  });
}
