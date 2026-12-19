import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Calendar, RotateCcw, LogOut, User, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { subscribeUserInquiries, subscribeUserOrders } from '../firebase/firestoreService';

const ORDER_STEPS = ['pending', 'preparing', 'ready', 'completed'];

export default function AccountPage() {
  const { user, profile, isAdmin, signOut, updateProfile } = useAuth();
  const { reorderItems } = useCart();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'catering' | 'profile'
  const [orders, setOrders] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [loadingInquiries, setLoadingInquiries] = useState(true);

  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    setDisplayName(profile?.displayName || user?.displayName || '');
    setPhone(profile?.phone || '');
  }, [profile, user]);

  useEffect(() => {
    if (!user) return undefined;

    const unsubOrders = subscribeUserOrders(
      user.uid,
      (data) => {
        setOrders(data);
        setLoadingOrders(false);
      },
      () => setLoadingOrders(false)
    );

    const unsubInquiries = subscribeUserInquiries(
      user.uid,
      (data) => {
        setInquiries(data);
        setLoadingInquiries(false);
      },
      () => setLoadingInquiries(false)
    );

    return () => {
      unsubOrders();
      unsubInquiries();
    };
  }, [user]);

  const handleProfileSave = async (event) => {
    event.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile({
        displayName: displayName.trim(),
        phone: phone.trim(),
        savedAddresses: profile?.savedAddresses || [],
      });
      showToast('Profile saved successfully.');
    } catch (err) {
      showToast(err.message || 'Could not update profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <>
      <section className="page-hero">
        <div
          className="container"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: '16px',
          }}
        >
          <div className="page-hero__inner">
            <span className="eyebrow">Cocina Guerrero Client Portal</span>
            <h1 className="page-hero__title">
              Hola, {profile?.displayName || user?.displayName || 'Guest'}
            </h1>
            <p style={{ color: 'var(--text-secondary)' }}>{user?.email}</p>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {isAdmin && (
              <Link to="/admin" className="btn btn--primary btn--sm">
                <ShieldCheck size={15} aria-hidden="true" />
                Chef Admin Panel
              </Link>
            )}
            <button type="button" className="btn btn--ghost btn--sm" onClick={signOut}>
              <LogOut size={15} aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="tab-bar" role="tablist" aria-label="Account sections">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'orders'}
              className={`tab-btn ${activeTab === 'orders' ? 'tab-btn--active' : ''}`}
              onClick={() => setActiveTab('orders')}
            >
              <ShoppingBag size={16} aria-hidden="true" />
              My Orders ({orders.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'catering'}
              className={`tab-btn ${activeTab === 'catering' ? 'tab-btn--active' : ''}`}
              onClick={() => setActiveTab('catering')}
            >
              <Calendar size={16} aria-hidden="true" />
              My Catering Requests ({inquiries.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'profile'}
              className={`tab-btn ${activeTab === 'profile' ? 'tab-btn--active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              <User size={16} aria-hidden="true" />
              Profile Details
            </button>
          </div>

          {/* Tab 1: My Orders */}
          {activeTab === 'orders' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {loadingOrders ? (
                <div className="panel-card">Loading your orders...</div>
              ) : orders.length === 0 ? (
                <div className="panel-card" style={{ textAlign: 'center', paddingBlock: '44px' }}>
                  <h2 style={{ fontSize: '1.45rem', marginBottom: '8px' }}>No Orders Yet</h2>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>
                    Ready for scratch-made tacos, quesadillas, or wings?
                  </p>
                  <Link to="/menu" className="btn btn--primary">
                    Order Food-on-the-Go
                  </Link>
                </div>
              ) : (
                orders.map((order) => {
                  const currentStepIdx = ORDER_STEPS.indexOf(order.status);
                  return (
                    <article key={order.id} className="panel-card">
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          justifyContent: 'space-between',
                          gap: '12px',
                          alignItems: 'center',
                          marginBottom: '16px',
                        }}
                      >
                        <div>
                          <span className="eyebrow">
                            Order #{order.id.slice(0, 8).toUpperCase()}
                          </span>
                          <h2 style={{ fontSize: '1.25rem', marginTop: '2px' }}>
                            ${Number(order.total || 0).toFixed(2)} • Pickup:{' '}
                            {order.pickupTime || 'ASAP'}
                          </h2>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span className={`status-badge status-badge--${order.status}`}>
                            {order.status}
                          </span>
                          <button
                            type="button"
                            className="btn btn--outline btn--sm"
                            onClick={() => {
                              reorderItems(order.items);
                              showToast('Order items loaded into your cart!');
                            }}
                          >
                            <RotateCcw size={14} aria-hidden="true" />
                            Reorder
                          </button>
                        </div>
                      </div>

                      {/* Live Order Tracker */}
                      {order.status !== 'cancelled' && (
                        <div
                          style={{
                            display: 'flex',
                            gap: '8px',
                            marginBottom: '16px',
                            flexWrap: 'wrap',
                          }}
                        >
                          {ORDER_STEPS.map((stepName, idx) => {
                            const reached = currentStepIdx >= idx;
                            return (
                              <span
                                key={stepName}
                                className="chip-tag"
                                style={{
                                  flex: '1 1 110px',
                                  justifyContent: 'center',
                                  textTransform: 'uppercase',
                                  fontSize: '0.7rem',
                                  letterSpacing: '0.08em',
                                  borderColor: reached
                                    ? 'var(--accent-gold-button)'
                                    : 'var(--border-subtle)',
                                  color: reached ? 'var(--accent-gold-button)' : 'var(--text-muted)',
                                  background: reached
                                    ? 'rgba(212, 175, 55, 0.12)'
                                    : 'transparent',
                                }}
                              >
                                {idx + 1}. {stepName}
                              </span>
                            );
                          })}
                        </div>
                      )}

                      <ul
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '8px',
                          borderTop: '1px solid var(--border-subtle)',
                          paddingTop: '12px',
                        }}
                      >
                        {(order.items || []).map((item, idx) => (
                          <li
                            key={`${order.id}-${idx}`}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              fontSize: '0.9rem',
                              color: 'var(--text-secondary)',
                            }}
                          >
                            <span>
                              <strong style={{ color: 'var(--text-primary)' }}>
                                {item.quantity} × {item.name}
                              </strong>
                              {item.selectedModifiers &&
                                Object.keys(item.selectedModifiers).length > 0 && (
                                  <span>
                                    {' '}
                                    ({Object.values(item.selectedModifiers).join(', ')})
                                  </span>
                                )}
                            </span>
                            <span>${Number(item.lineTotal || 0).toFixed(2)}</span>
                          </li>
                        ))}
                      </ul>
                    </article>
                  );
                })
              )}
            </div>
          )}

          {/* Tab 2: My Catering Requests */}
          {activeTab === 'catering' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {loadingInquiries ? (
                <div className="panel-card">Loading your catering inquiries...</div>
              ) : inquiries.length === 0 ? (
                <div className="panel-card" style={{ textAlign: 'center', paddingBlock: '44px' }}>
                  <h2 style={{ fontSize: '1.45rem', marginBottom: '8px' }}>
                    No Catering Requests Yet
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>
                    Planning a private dinner, birthday celebration, or Sunday brunch?
                  </p>
                  <Link to="/catering" className="btn btn--primary">
                    Request a Catering Quote
                  </Link>
                </div>
              ) : (
                inquiries.map((inq) => (
                  <article key={inq.id} className="panel-card">
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'space-between',
                        gap: '12px',
                        marginBottom: '12px',
                      }}
                    >
                      <div>
                        <span className="eyebrow">
                          {inq.eventType} • {inq.guestCount} Guests
                        </span>
                        <h2 style={{ fontSize: '1.25rem', marginTop: '2px' }}>
                          Event Date: {String(inq.eventDate)}
                        </h2>
                      </div>
                      <span className={`status-badge status-badge--${inq.status}`}>
                        {inq.status}
                      </span>
                    </div>

                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                      <strong>Service Style:</strong> {inq.serviceStyle} •{' '}
                      <strong>Estimated Budget:</strong> {inq.estimatedBudget}
                    </p>

                    {inq.preferredMenuItems?.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '12px' }}>
                        {inq.preferredMenuItems.map((dish) => (
                          <span key={dish} className="chip-tag">
                            {dish}
                          </span>
                        ))}
                      </div>
                    )}

                    {(inq.quotedAmount || inq.chefNotes) && (
                      <div
                        className="alert-banner alert-banner--success"
                        style={{ marginTop: '16px', flexDirection: 'column', gap: '4px' }}
                      >
                        <strong>Chef Guerrero’s Response:</strong>
                        {inq.quotedAmount && (
                          <span>Estimated Quote: ${Number(inq.quotedAmount).toFixed(2)}</span>
                        )}
                        {inq.chefNotes && <span>{inq.chefNotes}</span>}
                      </div>
                    )}
                  </article>
                ))
              )}
            </div>
          )}

          {/* Tab 3: Profile */}
          {activeTab === 'profile' && (
            <div className="panel-card" style={{ maxWidth: '560px' }}>
              <h2 style={{ fontSize: '1.4rem', marginBottom: '16px' }}>Account Profile</h2>
              <form className="form-stack" onSubmit={handleProfileSave}>
                <div className="form-field">
                  <label className="form-label" htmlFor="profile-name">
                    Full Name
                  </label>
                  <input
                    id="profile-name"
                    type="text"
                    className="form-input"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="profile-phone">
                    Mobile Phone
                  </label>
                  <input
                    id="profile-phone"
                    type="tel"
                    className="form-input"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn--primary" disabled={savingProfile}>
                  {savingProfile ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
