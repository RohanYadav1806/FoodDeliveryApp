import { useEffect, useState } from 'react';
import { money } from '../data/formatters';

const CANCEL_REASONS = [
  'I placed this order by mistake',
  'I need to change the delivery address',
  'I no longer need this order',
  'Other',
];

const RETURN_REASONS = [
  { value: 'missing_items', label: 'Some items were missing' },
  { value: 'wrong_item', label: 'I received the wrong item' },
  { value: 'quality_issue', label: 'There was a food quality issue' },
  { value: 'replacement', label: 'I would like a replacement' },
  { value: 'refund', label: 'I would like a refund' },
  { value: 'other', label: 'Another issue' },
];

export default function OrderActionDialog({
  isOpen,
  mode,
  order,
  submitting,
  onClose,
  onSubmit,
}) {
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');

  useEffect(() => {
    if (isOpen) {
      setReason(mode === 'cancel' ? CANCEL_REASONS[0] : 'missing_items');
      setDetails('');
    }
  }, [isOpen, mode, order?._id]);

  if (!isOpen || !order) return null;

  const isCancellation = mode === 'cancel';
  const canRequestRefund = order.payment?.method === 'cash_on_delivery' && order.payment?.status === 'paid';
  const availableReturnReasons = RETURN_REASONS.filter((item) => (
    item.value !== 'refund' || canRequestRefund
  ));
  const returnReason = availableReturnReasons.find((item) => item.value === reason);

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit({
      reason: isCancellation ? reason : returnReason?.label,
      type: isCancellation ? undefined : reason,
      details: details.trim(),
    });
  }

  return (
    <div
      className="modal-overlay active"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose();
      }}
    >
      <section
        className="modal order-action-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-action-title"
      >
        <button
          type="button"
          className="modal-close"
          aria-label="Close dialog"
          onClick={onClose}
          disabled={submitting}
        >
          ×
        </button>

        <h2 className="modal-title" id="order-action-title">
          {isCancellation ? 'Cancel this order?' : 'Report an issue'}
        </h2>
        <p className="modal-subtitle">
          Order #{String(order._id || '').slice(-8).toUpperCase()} · {money(order.totalAmount)}
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="order-action-reason">
              {isCancellation ? 'Why are you cancelling?' : 'What went wrong?'}
            </label>
            <select
              id="order-action-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              required
            >
              {isCancellation
                ? CANCEL_REASONS.map((item) => <option key={item} value={item}>{item}</option>)
                : availableReturnReasons.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="order-action-details">
              {isCancellation ? 'Additional details (optional)' : 'Please describe the issue'}
            </label>
            <textarea
              id="order-action-details"
              value={details}
              onChange={(event) => setDetails(event.target.value)}
              maxLength={1000}
              rows={4}
              placeholder={isCancellation ? 'Add a note for the team, if needed.' : 'Tell us which item was affected and what happened.'}
              required={!isCancellation}
            />
          </div>

          {isCancellation ? (
            <p className="order-dialog-note">
              You can cancel while the order is still being prepared. Once preparation is complete, cancellation is no longer available here.
            </p>
          ) : (
            <p className="order-dialog-note">
              Submit your request within 24 hours of delivery. Food items are perishable, so the team will review the issue and decide whether a refund, replacement or another resolution is appropriate. {canRequestRefund ? 'Refunds are not issued automatically.' : 'A refund option is shown only after payment has been confirmed.'}
            </p>
          )}

          <div className="order-dialog-actions">
            <button type="button" className="btn btn-outline" onClick={onClose} disabled={submitting}>
              Go back
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting || (!isCancellation && !details.trim())}>
              {submitting ? 'Sending…' : isCancellation ? 'Confirm cancellation' : 'Send request'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
