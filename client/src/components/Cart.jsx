import Icon from './Icon';
import { foodEmoji, money } from '../data/formatters';
import { DELIVERY_FEE } from '../data/constants';

export default function Cart({
  isOpen,
  onClose,
  cart,
  cartCount,
  cartSubtotal,
  cartTotal,
  onChangeQuantity,
  onRemove,
  onPlaceOrder,
}) {
  return (
    <>
      <div className={`cart-overlay ${isOpen ? 'active' : ''}`} onClick={onClose} />
      <aside className={`cart-sidebar ${isOpen ? 'active' : ''}`} aria-label="Shopping cart" aria-hidden={!isOpen}>
        <div className="cart-header">
          <h2>Your Cart <span className="cart-count">{cartCount}</span></h2>
          <button type="button" className="cart-close" aria-label="Close cart" onClick={onClose}>✕</button>
        </div>

        <div className="cart-items">
          {!cart.length ? (
            <div className="cart-empty">
              <span className="empty-icon"><Icon name="cart" /></span>
              <p>Your cart is empty</p>
              <span>Add some delicious items to get started!</span>
            </div>
          ) : (
            cart.map((item) => (
              <div className="cart-item" key={item._id}>
                <div className="cart-item-image">{foodEmoji(item.title)}</div>
                <div className="cart-item-info">
                  <h4>{item.title}</h4>
                  <span className="cart-item-price">{money(item.price * item.qty)}</span>
                </div>
                <div className="cart-item-controls">
                  <button type="button" onClick={() => onChangeQuantity(item._id, -1)} aria-label={`Decrease ${item.title} quantity`}>−</button>
                  <span className="qty">{item.qty}</span>
                  <button type="button" onClick={() => onChangeQuantity(item._id, 1)} aria-label={`Increase ${item.title} quantity`}>+</button>
                </div>
                <button type="button" className="cart-item-remove" onClick={() => onRemove(item._id)}>Remove</button>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="cart-footer">
            <section className="cart-payment-info" aria-labelledby="cart-payment-title">
              <h3 id="cart-payment-title">Payment method</h3>
              <div className="cart-payment-card">
                <div>
                  <strong>Cash on Delivery</strong>
                  <p>Currently available payment method</p>
                </div>
                <span className="payment-availability">Available</span>
              </div>
              <p className="cart-payment-note">
                The app does not collect payment. This order remains pending until an administrator confirms that cash was actually received.
              </p>
            </section>
            <p className="cart-order-source">Orders are placed directly through Flavour Fusion. Swiggy and Zepto ordering are not connected.</p>

            <div className="cart-summary">
              <div className="cart-summary-row"><span>Subtotal</span><span>{money(cartSubtotal)}</span></div>
              <div className="cart-summary-row"><span>Delivery Fee</span><span>{money(DELIVERY_FEE)}</span></div>
              <div className="cart-summary-row total"><span>Total</span><span>{money(cartTotal)}</span></div>
            </div>
            <button type="button" className="btn btn-primary checkout-btn" onClick={onPlaceOrder}>Place Order</button>
          </div>
        )}
      </aside>
    </>
  );
}
