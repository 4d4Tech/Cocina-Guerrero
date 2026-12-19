import { useEffect, useId, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Minus, Plus, Trash2, ShoppingBag, CheckCircle2, Lock } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { placeFoodOrder } from '../../firebase/firestoreService';

const PICKUP_SLOTS = [
  'ASAP (20–30 mins)',
  'In 45 minutes',
  'In 1 hour',
  'Tonight — 6:00 PM',
  'Tonight — 7:00 PM',
  'Tonight — 8:00 PM',
];

export default function CartDrawer() {
  const dialogRef = useRef(null);
  const titleId = useId();
  const navigate = useNavigate();

  const {
    items,
    itemCount,
    subtotal,
    tax,
    total,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const { user, profile, openLoginModal } = useAuth();
  const { showToast } = useToast();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [pickupTime, setPickupTime] = useState(PICKUP_SLOTS[0]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    if (profile) {
      setCustomerName((prev) => prev || profile.displayName || '');
      setCustomerPhone((prev) => prev || profile.phone || '');
    }
  }, [profile]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isCartOpen && !dialog.open) {
      setError('');
      dialog.showModal();
    } else if (!isCartOpen && dialog.open) {
      dialog.close();
      setConfirmedOrder(null);
    }
  }, [isCartOpen]);

  const handlePointerDown = (event) => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const r = dialog.getBoundingClientRect();
    if (
      event.clientX < r.left ||
      event.clientX > r.right ||
      event.clientY < r.top ||
      event.clientY > r.bottom
    ) {
      closeCart();
    }
  };

  const handleCheckout = async (event) => {
    event.preventDefault();
    setError('');

    if (!user) {
      closeCart();
      openLoginModal('Sign in or create an account to submit your Food-on-the-Go order.');
      return;
    }

    if (items.length === 0) return;

    setSubmitting(true);
    try {
      const result = await placeFoodOrder({
        user,
        customerName,
        customerPhone,
        pickupTime,
        notes,
        items,
      });

      setConfirmedOrder({
        orderId: result.orderId,
        total: result.total,
        pickupTime,
      });
      clearCart();
      setNotes('');
      showToast('Order sent to Chef Guerrero’s kitchen!');
    } catch (err) {
      setError(err.message || 'Unable to submit order right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="drawer-dialog"
      aria-labelledby={titleId}
      closedby="any"
      onClose={closeCart}
      onPointerDown={handlePointerDown}
    >
      <div className="cg-dialog__header">
        <div>
          <p className="eyebrow" style={{ marginBottom: '2px' }}>
            Food-on-the-Go
          </p>
          <h1 id={titleId} className="cg-dialog__title">
            Your Order ({itemCount})
          </h1>
        </div>
        <button
          type="button"
          className="cg-dialog__close"
          onClick={closeCart}
          aria-label="Close cart drawer"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <div className="cg-dialog__body" style={{ flex: 1 }}>
        {confirmedOrder ? (
          <div style={{ textAlign: 'center', paddingBlock: '28px' }}>
            <CheckCircle2
              size={48}
              color="#52c48c"
              style={{ margin: '0 auto 14px' }}
              aria-hidden="true"
            />
            <p className="eyebrow">Order Confirmed</p>
            <h2 style={{ fontSize: '1.6rem', marginBlock: '8px 10px' }}>
              Fired Up on the Flattop!
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '18px' }}>
              Order <strong>#{confirmedOrder.orderId.slice(0, 8).toUpperCase()}</strong> has been
              received for <strong>{confirmedOrder.pickupTime}</strong>. Total:{' '}
              <strong>${Number(confirmedOrder.total).toFixed(2)}</strong>.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button
                type="button"
                className="btn btn--primary btn--full"
                onClick={() => {
                  closeCart();
                  navigate('/account');
                }}
              >
                Track Live Order Status
              </button>
              <button type="button" className="btn btn--ghost btn--full" onClick={closeCart}>
                Continue Browsing
              </button>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div style={{ textAlign: 'center', paddingBlock: '48px' }}>
            <ShoppingBag
              size={40}
              color="#7c828c"
              style={{ margin: '0 auto 14px' }}
              aria-hidden="true"
            />
            <h2 style={{ fontSize: '1.35rem', marginBottom: '8px' }}>Your Slate Is Empty</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '20px' }}>
              Explore Chef Guerrero’s scratch-made taco plates, quesadillas, wings, and seafood boil
              skewers.
            </p>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                closeCart();
                navigate('/menu');
              }}
            >
              Browse the Menú
            </button>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {items.map((line) => {
                const modEntries = Object.entries(line.selectedModifiers || {});
                return (
                  <div
                    key={line.key}
                    style={{
                      display: 'flex',
                      gap: '12px',
                      padding: '12px',
                      borderRadius: '12px',
                      background: 'rgba(16, 18, 20, 0.72)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <img
                      src={line.imageUrl}
                      alt={line.name}
                      style={{
                        width: '64px',
                        height: '64px',
                        objectFit: 'cover',
                        borderRadius: '10px',
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: '8px',
                          alignItems: 'flex-start',
                        }}
                      >
                        <strong style={{ fontSize: '0.92rem', color: 'var(--text-ivory)' }}>
                          {line.name}
                        </strong>
                        <span
                          style={{
                            color: 'var(--accent-gold-button)',
                            fontWeight: 600,
                            fontSize: '0.9rem',
                          }}
                        >
                          ${(line.unitPrice * line.quantity).toFixed(2)}
                        </span>
                      </div>

                      {modEntries.length > 0 && (
                        <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                          {modEntries.map(([, val]) => val).join(' • ')}
                        </p>
                      )}

                      {line.selectedAddOns?.length > 0 && (
                        <p style={{ fontSize: '0.76rem', color: 'var(--accent-champagne)', marginTop: '2px' }}>
                          + {line.selectedAddOns.map((a) => a.name).join(', ')}
                        </p>
                      )}

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          marginTop: '10px',
                        }}
                      >
                        <div className="qty-control">
                          <button
                            type="button"
                            onClick={() => updateQuantity(line.key, -1)}
                            aria-label={`Decrease quantity of ${line.name}`}
                          >
                            <Minus size={14} aria-hidden="true" />
                          </button>
                          <span>{line.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(line.key, 1)}
                            aria-label={`Increase quantity of ${line.name}`}
                          >
                            <Plus size={14} aria-hidden="true" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(line.key)}
                          aria-label={`Remove ${line.name}`}
                          style={{ color: 'var(--text-muted)', padding: '6px' }}
                        >
                          <Trash2 size={16} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div
              style={{
                padding: '14px',
                borderRadius: '12px',
                background: 'rgba(16, 18, 20, 0.55)',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                fontSize: '0.88rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                <span>Estimated Tax (8.25%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  paddingTop: '8px',
                  borderTop: '1px solid var(--border-subtle)',
                  fontWeight: 700,
                  fontSize: '1rem',
                  color: 'var(--accent-gold-button)',
                }}
              >
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            <form id="cart-checkout-form" className="form-stack" onSubmit={handleCheckout}>
              {error && (
                <div className="alert-banner alert-banner--danger" role="alert">
                  {error}
                </div>
              )}

              {!user && (
                <div className="alert-banner alert-banner--info">
                  <Lock size={16} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                  <span>Sign in when ready to submit your pickup order and track live status.</span>
                </div>
              )}

              <div className="form-field">
                <label className="form-label" htmlFor="checkout-name">
                  Pickup Name <span className="form-required">*</span>
                </label>
                <input
                  id="checkout-name"
                  name="name"
                  type="text"
                  className="form-input"
                  autoComplete="name"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="checkout-phone">
                  Mobile Phone (Pickup Alerts) <span className="form-required">*</span>
                </label>
                <input
                  id="checkout-phone"
                  name="phone"
                  type="tel"
                  className="form-input"
                  autoComplete="tel"
                  inputMode="tel"
                  required
                  placeholder="(555) 123-4567"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="checkout-pickup">
                  Preferred Pickup Window
                </label>
                <select
                  id="checkout-pickup"
                  name="pickupTime"
                  className="form-select"
                  value={pickupTime}
                  onChange={(e) => setPickupTime(e.target.value)}
                >
                  {PICKUP_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="checkout-notes">
                  Kitchen Notes / Allergies
                </label>
                <textarea
                  id="checkout-notes"
                  name="notes"
                  className="form-textarea"
                  style={{ minHeight: '72px' }}
                  placeholder="No onions, extra limes, spicy on the side..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </form>
          </>
        )}
      </div>

      {!confirmedOrder && items.length > 0 && (
        <div className="cg-dialog__footer">
          <button
            type="submit"
            form="cart-checkout-form"
            className="btn btn--primary btn--full"
            disabled={submitting}
          >
            {submitting
              ? 'Sending to Kitchen...'
              : user
                ? `Place Pickup Order — $${total.toFixed(2)}`
                : `Sign In to Order — $${total.toFixed(2)}`}
          </button>
        </div>
      )}
    </dialog>
  );
}
