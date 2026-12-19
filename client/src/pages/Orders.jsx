import { useState } from 'react';
import OrderActionDialog from '../components/OrderActionDialog';
import { foodEmoji, money, platformName } from '../data/formatters';

const RETURN_WINDOW_MS = 24 * 60 * 60 * 1000;

function getPaymentSummary(paymentValue) {
  const payment = paymentValue && typeof paymentValue === 'object' ? paymentValue : {};
  const method = payment.method === 'cash_on_delivery'
    ? 'Cash on Delivery'
    : payment.method === 'online'
      ? 'Online payment (legacy; unverified)'
      : 'Not recorded';

  const status = payment.method === 'online' && payment.status === 'paid'
    ? 'unverified'
    : (payment.status || 'unverified');

  const labels = {
    pending: 'Pending',
    paid: 'Paid — confirmed',
    unverified: 'Unverified',
    failed: 'Failed',
    refunded: 'Refunded',
  };

  return { method, status, statusLabel: labels[status] || 'Unverified' };
}

function formatDate(value) {
  if (!value) return 'Date not recorded';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date not recorded'
    : date.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
}

function canRequestReturn(order) {
  if (!order.deliveredAt) return false;
  const deliveredAt = new Date(order.deliveredAt).getTime();
  const elapsed = Date.now() - deliveredAt;
  return Number.isFinite(deliveredAt) && elapsed >= 0 && elapsed <= RETURN_WINDOW_MS;
}

function ReturnRequestSummary({ request }) {
  if (!request) return null;

  const statusLabels = {
    requested: 'Waiting for review',
    approved: 'Approved — waiting for resolution',
    rejected: 'Request not approved',
    resolved: 'Resolved',
  };
  const typeLabels = {
    refund: 'Refund',
    replacement: 'Replacement',
    missing_items: 'Missing items',
    wrong_item: 'Wrong item',
    quality_issue: 'Food quality issue',
    other: 'Other issue',
  };

  return (
    <div className="order-request-summary">
      <div className="order-request-heading">
        <strong>{typeLabels[request.type] || 'Order issue'} request</strong>
        <span className={`request-status ${request.status || 'requested'}`}>
          {statusLabels[request.status] || 'Waiting for review'}
        </span>
      </div>
      <p>{request.reason}</p>
      {request.details && <p className="order-request-details">{request.details}</p>}
      {request.adminNote && <p className="order-admin-note">Team note: {request.adminNote}</p>}
      {request.resolution === 'refund_issued' && (
        <p className="order-admin-note">Refund recorded as issued{request.refundReference ? ` · Reference: ${request.refundReference}` : ''}.</p>
      )}
      {request.resolution === 'replacement_provided' && <p className="order-admin-note">Replacement marked as provided.</p>}
      {request.resolution === 'issue_resolved' && <p className="order-admin-note">The reported issue has been marked as resolved.</p>}
    </div>
  );
}

function AdminOrderActions({
  order,
  busy,
  onReview,
  onResolve,
  onConfirmCancellationRefund,
  onUpdateOrderStatus,
  onConfirmCashPayment,
}) {
  const [adminNote, setAdminNote] = useState('');
  const [refundReference, setRefundReference] = useState('');
  const request = order.returnRequest;
  const nextStatus = {
    preparing: 'prepared',
    prepared: 'on the way',
    'on the way': 'delivered',
  }[order.status];

  return (
    <div className="admin-order-actions">
      {nextStatus && (
        <button
          type="button"
          className="btn btn-outline"
          disabled={busy}
          onClick={() => onUpdateOrderStatus(order._id, nextStatus)}
        >
          Mark {nextStatus}
        </button>
      )}

      {order.status === 'delivered' && order.payment?.method === 'cash_on_delivery' && order.payment?.status === 'pending' && (
        <button
          type="button"
          className="btn btn-primary"
          disabled={busy}
          onClick={() => onConfirmCashPayment(order._id)}
        >
          Confirm cash received
        </button>
      )}
      {request?.status === 'requested' && (
        <>
          <label className="admin-note-label" htmlFor={`admin-note-${order._id}`}>Review note (optional)</label>
          <textarea
            id={`admin-note-${order._id}`}
            rows={2}
            maxLength={1000}
            value={adminNote}
            onChange={(event) => setAdminNote(event.target.value)}
            placeholder="Add a short note for the customer."
          />
          <div className="order-dialog-actions">
            <button type="button" className="btn btn-outline" disabled={busy} onClick={() => onReview(order._id, 'rejected', adminNote)}>
              Reject request
            </button>
            <button type="button" className="btn btn-primary" disabled={busy} onClick={() => onReview(order._id, 'approved', adminNote)}>
              Approve request
            </button>
          </div>
        </>
      )}

      {request?.status === 'approved' && request.type === 'refund' && (
        <>
          <label className="admin-note-label" htmlFor={`refund-ref-${order._id}`}>Refund reference (optional)</label>
          <input
            id={`refund-ref-${order._id}`}
            value={refundReference}
            maxLength={120}
            onChange={(event) => setRefundReference(event.target.value)}
            placeholder="Bank / cash refund reference"
          />
          <button
            type="button"
            className="btn btn-primary"
            disabled={busy}
            onClick={() => onResolve(order._id, 'refund_issued', refundReference)}
          >
            Confirm refund issued
          </button>
          <p className="order-dialog-note">Use this only after the money has actually been returned to the customer.</p>
        </>
      )}

      {request?.status === 'approved' && request.type !== 'refund' && (
        <button
          type="button"
          className="btn btn-primary"
          disabled={busy}
          onClick={() => onResolve(order._id, request.type === 'replacement' ? 'replacement_provided' : 'issue_resolved', '')}
        >
          {request.type === 'replacement' ? 'Confirm replacement provided' : 'Mark issue resolved'}
        </button>
      )}

      {order.cancellation?.refundStatus === 'pending' && (
        <button
          type="button"
          className="btn btn-primary"
          disabled={busy}
          onClick={() => onConfirmCancellationRefund(order._id)}
        >
          Confirm cancellation refund returned
        </button>
      )}
    </div>
  );
}

function OrderCard({
  order,
  isAdmin,
  busy,
  onOpenDialog,
  onReview,
  onResolve,
  onConfirmCancellationRefund,
  onUpdateOrderStatus,
  onConfirmCashPayment,
}) {
  const platform = order.platform || 'flavourfusion';
  const isLegacyPartnerLabel = platform === 'swiggy' || platform === 'zepto';
  const sourceLabel = isLegacyPartnerLabel
    ? `${platformName(platform)} label (historical only; not connected)`
    : 'Flavour Fusion';
  const payment = getPaymentSummary(order.payment);
  const status = order.status || 'preparing';
  const statusClass = status.replace(/\s+/g, '-');
  const paymentStatusClass = payment.status.replace(/\s+/g, '-');
  const hasReturnWindow = status === 'delivered' && canRequestReturn(order);
  const hasOldDeliveryRecord = status === 'delivered' && !order.deliveredAt;
  const canCancel = !isAdmin && status === 'preparing' && !order.cancellation?.cancelledAt;

  return (
    <article className="order-card" key={order._id}>
      <div className="order-header">
        <span className="order-id">Order #{(order._id || '').slice(-8).toUpperCase()}</span>
        <span className="order-date">{formatDate(order.createdAt)}</span>
        <span className={`order-status ${statusClass}`}>{status}</span>
      </div>

      {isAdmin && order.buyer && (
        <p className="order-customer-name">
          Customer: {order.buyer.userName || 'Account'}{order.buyer.email ? ` · ${order.buyer.email}` : ''}
        </p>
      )}

      <div className="order-items-list">
        {(order.items || []).map((item, index) => (
          <div className="order-item-row" key={`${item.title}-${index}`}>
            <span className="item-name">
              {foodEmoji(item.title)} {item.title}{' '}
              <span className="item-qty">×{item.qty}</span>
            </span>
            <span>{money(item.price * item.qty)}</span>
          </div>
        ))}
      </div>

      <div className="order-footer">
        <span className="order-total">Total: {money(order.totalAmount)}</span>
        <div className="order-meta">
          <span className="order-platform">
            Order source: <span className={`platform-badge ${isLegacyPartnerLabel ? 'legacy' : 'ff'}`}>{sourceLabel}</span>
          </span>
          <span className="order-payment">
            Payment: {payment.method}
            <span className={`payment-status ${paymentStatusClass}`}>{payment.statusLabel}</span>
          </span>
        </div>
      </div>

      {order.deliveredAt && (
        <p className="order-delivered-date">Delivered: {formatDate(order.deliveredAt)}</p>
      )}

      {order.cancellation?.cancelledAt && (
        <div className="order-request-summary">
          <strong>Cancellation recorded</strong>
          <p>{order.cancellation.reason || 'No reason supplied'} · {formatDate(order.cancellation.cancelledAt)}</p>
          {order.cancellation.details && <p className="order-request-details">{order.cancellation.details}</p>}
          {order.cancellation.refundStatus === 'pending' && (
            <p className="order-admin-note">Cash was previously recorded as received. The refund still needs to be returned and confirmed by an administrator.</p>
          )}
          {order.cancellation.refundStatus === 'refunded' && <p className="order-admin-note">Cancellation refund confirmed as returned.</p>}
        </div>
      )}

      <ReturnRequestSummary request={order.returnRequest} />

      {!isAdmin && (
        <div className="order-customer-actions">
          {canCancel && (
            <button type="button" className="btn btn-outline" disabled={busy} onClick={() => onOpenDialog('cancel', order)}>
              Cancel order
            </button>
          )}
          {status === 'delivered' && !order.returnRequest && hasReturnWindow && (
            <button type="button" className="btn btn-outline" disabled={busy} onClick={() => onOpenDialog('return', order)}>
              Return / report an issue
            </button>
          )}
          {status === 'delivered' && !order.returnRequest && !hasReturnWindow && (
            <p className="order-dialog-note">
              {hasOldDeliveryRecord
                ? 'Online requests are unavailable for this older order because its delivery time was not recorded.'
                : 'The 24-hour request window has ended.'}
            </p>
          )}
          {status !== 'preparing' && status !== 'cancelled' && status !== 'delivered' && (
            <p className="order-dialog-note">This order has moved into preparation or delivery, so online cancellation is no longer available.</p>
          )}
        </div>
      )}

      {isAdmin && (
        <AdminOrderActions
          order={order}
          busy={busy}
          onReview={onReview}
          onResolve={onResolve}
          onConfirmCancellationRefund={onConfirmCancellationRefund}
          onUpdateOrderStatus={onUpdateOrderStatus}
          onConfirmCashPayment={onConfirmCashPayment}
        />
      )}
    </article>
  );
}

export default function Orders({
  orders,
  loading,
  isAdmin = false,
  actionLoadingId = null,
  onCancelOrder,
  onSubmitReturnRequest,
  onReviewReturnRequest,
  onResolveReturnRequest,
  onConfirmCancellationRefund,
  onUpdateOrderStatus,
  onConfirmCashPayment,
}) {
  const [dialog, setDialog] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function submitCustomerAction(values) {
    if (!dialog) return;
    setSubmitting(true);
    try {
      const succeeded = dialog.mode === 'cancel'
        ? await onCancelOrder(dialog.order._id, values)
        : await onSubmitReturnRequest(dialog.order._id, values);
      if (succeeded) setDialog(null);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="page-orders" className="page-section">
      <div className="container">
        <h2 className="section-title">{isAdmin ? 'Order Management' : 'My Orders'}</h2>
        <p className="section-subtitle">
          {isAdmin
            ? 'Review customer cancellations, delivery issues and refund requests.'
            : 'Track your orders and manage eligible cancellations or delivery issues.'}
        </p>

        {loading ? (
          <div className="loader"><div className="spinner" /></div>
        ) : orders.length ? (
          <div className="orders-list">
            {orders.map((order) => (
              <OrderCard
                key={order._id}
                order={order}
                isAdmin={isAdmin}
                busy={actionLoadingId === order._id}
                onOpenDialog={(mode, selectedOrder) => setDialog({ mode, order: selectedOrder })}
                onReview={onReviewReturnRequest}
                onResolve={onResolveReturnRequest}
                onConfirmCancellationRefund={onConfirmCancellationRefund}
                onUpdateOrderStatus={onUpdateOrderStatus}
                onConfirmCashPayment={onConfirmCashPayment}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-icon">—</span>
            <h3>{isAdmin ? 'No orders to manage' : 'No orders yet'}</h3>
            <p>{isAdmin ? 'Customer orders will appear here.' : 'Your order history will appear here after you place an order.'}</p>
          </div>
        )}
      </div>

      <OrderActionDialog
        isOpen={Boolean(dialog)}
        mode={dialog?.mode}
        order={dialog?.order}
        submitting={submitting}
        onClose={() => setDialog(null)}
        onSubmit={submitCustomerAction}
      />
    </section>
  );
}
