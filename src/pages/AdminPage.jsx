import { useEffect, useState } from 'react';
import {
  ChefHat,
  ClipboardList,
  Calendar,
  UtensilsCrossed,
  Database,
  CheckCircle2,
  Plus,
  Pencil,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMenu } from '../context/MenuContext';
import { useToast } from '../context/ToastContext';
import {
  subscribeAllInquiries,
  subscribeAllOrders,
  updateCateringInquiryStatus,
  updateOrderStatus,
} from '../firebase/firestoreService';
import MenuItemFormModal from '../components/admin/MenuItemFormModal';
import AdminAccountsPanel from '../components/admin/AdminAccountsPanel';

const ORDER_STATUS_OPTIONS = ['pending', 'preparing', 'ready', 'completed', 'cancelled'];
const INQUIRY_STATUS_OPTIONS = ['new', 'reviewed', 'quoted', 'confirmed', 'declined'];

export default function AdminPage() {
  const { user, isSuperAdmin } = useAuth();
  const {
    menuItems,
    isLiveFirestore,
    setItemAvailability,
    addMenuItem,
    editMenuItem,
    removeMenuItem,
    seedMenu,
  } = useMenu();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'menu' | 'catering' | 'admins'
  const [orders, setOrders] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [seeding, setSeeding] = useState(false);

  const [isMenuModalOpen, setIsMenuModalOpen] = useState(false);
  const [editingMenuItem, setEditingMenuItem] = useState(null);

  useEffect(() => {
    const unsubOrders = subscribeAllOrders(setOrders, (err) => {
      console.warn('Orders subscription warning:', err.message);
    });
    const unsubInquiries = subscribeAllInquiries(setInquiries, (err) => {
      console.warn('Inquiries subscription warning:', err.message);
    });
    return () => {
      unsubOrders();
      unsubInquiries();
    };
  }, []);

  const handleSeedCatalog = async () => {
    setSeeding(true);
    try {
      await seedMenu();
      showToast('Official Cocina Guerrero menu seeded to Firestore!');
    } catch (err) {
      showToast(err.message || 'Could not seed menu to Firestore.', 'error');
    } finally {
      setSeeding(false);
    }
  };

  const handleOrderStatusChange = async (orderId, nextStatus) => {
    try {
      await updateOrderStatus(orderId, nextStatus);
      showToast(`Order updated to ${nextStatus.toUpperCase()}.`);
    } catch (err) {
      showToast(err.message || 'Failed to update order status.', 'error');
    }
  };

  const handleAvailabilityToggle = async (item) => {
    const nextVal = item.isAvailable === false;
    try {
      await setItemAvailability(item.id, nextVal);
      showToast(`${item.name} marked ${nextVal ? 'In Stock' : 'Sold Out'}.`);
    } catch (err) {
      showToast(err.message || 'Failed to persist toggle.', 'error');
    }
  };

  const handleSaveMenuItem = async (payload, itemId) => {
    if (itemId) {
      await editMenuItem(itemId, payload);
      showToast(`Updated "${payload.name}" in live menu.`);
    } else {
      await addMenuItem(payload);
      showToast(`Added "${payload.name}" to live menu!`);
    }
  };

  const handleDeleteMenuItem = async (itemId, name) => {
    await removeMenuItem(itemId);
    showToast(`Removed "${name}" from menu.`);
  };

  const handleInquiryUpdate = async (inquiryId, status, chefNotes, quotedAmount) => {
    try {
      const updates = { status };
      if (chefNotes !== undefined) updates.chefNotes = chefNotes;
      if (quotedAmount !== '' && quotedAmount !== undefined && !Number.isNaN(Number(quotedAmount))) {
        updates.quotedAmount = Number(quotedAmount);
      }
      await updateCateringInquiryStatus(inquiryId, updates);
      showToast(`Catering inquiry updated (${status}).`);
    } catch (err) {
      showToast(err.message || 'Could not update inquiry.', 'error');
    }
  };

  const pendingOrdersCount = orders.filter(
    (o) => o.status === 'pending' || o.status === 'preparing'
  ).length;
  const newInquiriesCount = inquiries.filter((i) => i.status === 'new').length;
  const nextSortOrder =
    menuItems.reduce((max, item) => Math.max(max, Number(item.sortOrder || 0)), 0) + 1;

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
            <span className="eyebrow">
              <ChefHat size={14} style={{ display: 'inline', marginInlineEnd: '6px' }} />
              {isSuperAdmin ? 'Super Admin • Kitchen Command Center' : 'Kitchen Command Center'}
            </span>
            <h1 className="page-hero__title">Chef Guerrero Admin</h1>
            <p style={{ color: 'var(--text-secondary)' }}>
              Real-time order queue, full menu item &amp; stock management, catering quotes
              {isSuperAdmin ? ', and admin team access.' : '.'}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={() => {
                setEditingMenuItem(null);
                setIsMenuModalOpen(true);
              }}
            >
              <Plus size={15} aria-hidden="true" />
              Add Menu Item
            </button>
            <button
              type="button"
              className="btn btn--outline btn--sm"
              disabled={seeding}
              onClick={handleSeedCatalog}
            >
              <Database size={15} aria-hidden="true" />
              {seeding
                ? 'Seeding...'
                : isLiveFirestore
                  ? 'Sync Seed Menu'
                  : 'Seed Menu to Firestore'}
            </button>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="tab-bar" role="tablist" aria-label="Chef admin sections">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'orders'}
              className={`tab-btn ${activeTab === 'orders' ? 'tab-btn--active' : ''}`}
              onClick={() => setActiveTab('orders')}
            >
              <ClipboardList size={16} aria-hidden="true" />
              Active Orders ({pendingOrdersCount} open / {orders.length} total)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'menu'}
              className={`tab-btn ${activeTab === 'menu' ? 'tab-btn--active' : ''}`}
              onClick={() => setActiveTab('menu')}
            >
              <UtensilsCrossed size={16} aria-hidden="true" />
              Menu Stock ({menuItems.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'catering'}
              className={`tab-btn ${activeTab === 'catering' ? 'tab-btn--active' : ''}`}
              onClick={() => setActiveTab('catering')}
            >
              <Calendar size={16} aria-hidden="true" />
              Catering Inquiries ({newInquiriesCount} new)
            </button>
            {isSuperAdmin && (
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'admins'}
                className={`tab-btn ${activeTab === 'admins' ? 'tab-btn--active' : ''}`}
                onClick={() => setActiveTab('admins')}
              >
                <ShieldCheck size={16} aria-hidden="true" />
                Admin Accounts
              </button>
            )}
          </div>

          {/* Tab 1: Orders */}
          {activeTab === 'orders' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {orders.length === 0 ? (
                <div className="panel-card" style={{ textAlign: 'center', paddingBlock: '42px' }}>
                  <p style={{ color: 'var(--text-secondary)' }}>
                    No incoming food-on-the-go orders yet.
                  </p>
                </div>
              ) : (
                orders.map((order) => (
                  <article key={order.id} className="panel-card">
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'space-between',
                        gap: '14px',
                        alignItems: 'center',
                        marginBottom: '12px',
                      }}
                    >
                      <div>
                        <span className="eyebrow">
                          Order #{order.id.slice(0, 8).toUpperCase()} • {order.pickupTime}
                        </span>
                        <h2 style={{ fontSize: '1.25rem', marginTop: '2px' }}>
                          {order.customerName} — {order.customerPhone}
                        </h2>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span className={`status-badge status-badge--${order.status}`}>
                          {order.status}
                        </span>
                        <label htmlFor={`order-status-${order.id}`} className="visually-hidden">
                          Order status
                        </label>
                        <select
                          id={`order-status-${order.id}`}
                          className="form-select"
                          style={{ minHeight: '40px', padding: '6px 12px', width: 'auto' }}
                          value={order.status}
                          onChange={(e) => handleOrderStatusChange(order.id, e.target.value)}
                        >
                          {ORDER_STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st.toUpperCase()}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <ul style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '10px' }}>
                      {(order.items || []).map((item, idx) => (
                        <li key={idx} style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                          <strong style={{ color: 'var(--text-primary)' }}>
                            {item.quantity} × {item.name}
                          </strong>
                          {item.selectedModifiers &&
                            Object.keys(item.selectedModifiers).length > 0 &&
                            ` — ${Object.values(item.selectedModifiers).join(', ')}`}
                          {item.selectedAddOns?.length > 0 &&
                            ` (+ ${item.selectedAddOns.map((a) => a.name).join(', ')})`}
                        </li>
                      ))}
                    </ul>

                    {order.notes && (
                      <p style={{ fontSize: '0.84rem', color: 'var(--accent-champagne)' }}>
                        Kitchen Note: {order.notes}
                      </p>
                    )}

                    <p
                      style={{
                        marginTop: '8px',
                        fontWeight: 700,
                        color: 'var(--accent-gold-button)',
                      }}
                    >
                      Total: ${Number(order.total || 0).toFixed(2)}
                    </p>
                  </article>
                ))
              )}
            </div>
          )}

          {/* Tab 2: Menu Stock & Item Editor */}
          {activeTab === 'menu' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                  marginBottom: '6px',
                }}
              >
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  Add new dishes with photos and modifiers, edit pricing/details, or toggle live
                  kitchen availability.
                </p>
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={() => {
                    setEditingMenuItem(null);
                    setIsMenuModalOpen(true);
                  }}
                >
                  <Plus size={15} aria-hidden="true" />
                  Add Menu Item
                </button>
              </div>

              {!isLiveFirestore && (
                <div className="alert-banner alert-banner--info" style={{ marginBottom: '6px' }}>
                  <span>
                    Firestore <code>menuItems</code> collection is not seeded yet. Click{' '}
                    <strong>Seed Menu to Firestore</strong> above or add your first dish to switch
                    to live Firestore stock.
                  </span>
                </div>
              )}

              {menuItems.map((item) => {
                const available = item.isAvailable !== false;
                return (
                  <div
                    key={item.id}
                    className="panel-card"
                    style={{
                      padding: '16px 20px',
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '14px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: '1 1 280px' }}>
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        style={{
                          width: '62px',
                          height: '62px',
                          borderRadius: '10px',
                          objectFit: 'cover',
                          border: '1px solid var(--border-subtle)',
                          flexShrink: 0,
                        }}
                      />
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <strong style={{ fontSize: '1rem', color: 'var(--text-ivory)' }}>
                            {item.name}
                          </strong>
                          {item.isSignature && <span className="chip-tag chip-tag--gold">Signature</span>}
                          {item.badge && <span className="chip-tag">{item.badge}</span>}
                        </div>
                        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                          ${Number(item.price).toFixed(2)} • {item.category}
                        </p>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <span
                        className={`status-badge ${
                          available ? 'status-badge--available' : 'status-badge--soldout'
                        }`}
                      >
                        {available ? 'In Stock' : 'Sold Out'}
                      </span>
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => {
                          setEditingMenuItem(item);
                          setIsMenuModalOpen(true);
                        }}
                      >
                        <Pencil size={14} aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        className={`btn btn--sm ${available ? 'btn--danger' : 'btn--primary'}`}
                        onClick={() => handleAvailabilityToggle(item)}
                      >
                        {available ? 'Mark Sold Out' : 'Mark In Stock'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Tab 3: Catering Inquiries */}
          {activeTab === 'catering' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {inquiries.length === 0 ? (
                <div className="panel-card" style={{ textAlign: 'center', paddingBlock: '42px' }}>
                  <p style={{ color: 'var(--text-secondary)' }}>No catering inquiries yet.</p>
                </div>
              ) : (
                inquiries.map((inq) => (
                  <CateringInquiryAdminCard
                    key={inq.id}
                    inquiry={inq}
                    onSave={handleInquiryUpdate}
                  />
                ))
              )}
            </div>
          )}

          {/* Tab 4: Super Admin — Admin Account Management */}
          {activeTab === 'admins' && isSuperAdmin && (
            <AdminAccountsPanel currentUid={user?.uid} />
          )}
        </div>
      </section>

      <MenuItemFormModal
        isOpen={isMenuModalOpen}
        editingItem={editingMenuItem}
        nextSortOrder={nextSortOrder}
        onClose={() => {
          setIsMenuModalOpen(false);
          setEditingMenuItem(null);
        }}
        onSave={handleSaveMenuItem}
        onDelete={handleDeleteMenuItem}
      />
    </>
  );
}

function CateringInquiryAdminCard({ inquiry, onSave }) {
  const [status, setStatus] = useState(inquiry.status || 'new');
  const [quotedAmount, setQuotedAmount] = useState(inquiry.quotedAmount ?? '');
  const [chefNotes, setChefNotes] = useState(inquiry.chefNotes || '');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    await onSave(inquiry.id, status, chefNotes, quotedAmount);
    setSaving(false);
  };

  return (
    <article className="panel-card">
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
            {inquiry.eventType} • {inquiry.guestCount} Guests • {String(inquiry.eventDate)}
          </span>
          <h2 style={{ fontSize: '1.25rem', marginTop: '2px' }}>
            {inquiry.clientName} ({inquiry.clientPhone})
          </h2>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            {inquiry.clientEmail} • Budget: {inquiry.estimatedBudget}
          </p>
        </div>
        <span className={`status-badge status-badge--${inquiry.status}`}>{inquiry.status}</span>
      </div>

      {inquiry.preferredMenuItems?.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
          {inquiry.preferredMenuItems.map((m) => (
            <span key={m} className="chip-tag">
              {m}
            </span>
          ))}
        </div>
      )}

      {inquiry.dietaryNotes && (
        <p style={{ fontSize: '0.86rem', color: 'var(--accent-champagne)', marginBottom: '14px' }}>
          Notes: {inquiry.dietaryNotes}
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '12px',
          alignItems: 'flex-end',
          paddingTop: '14px',
          borderTop: '1px solid var(--border-subtle)',
        }}
      >
        <div className="form-field" style={{ flex: '1 1 150px' }}>
          <label className="form-label" htmlFor={`inq-status-${inquiry.id}`}>
            Status
          </label>
          <select
            id={`inq-status-${inquiry.id}`}
            className="form-select"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {INQUIRY_STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st.toUpperCase()}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field" style={{ flex: '1 1 140px' }}>
          <label className="form-label" htmlFor={`inq-quote-${inquiry.id}`}>
            Quote ($)
          </label>
          <input
            id={`inq-quote-${inquiry.id}`}
            type="number"
            step="0.01"
            min="0"
            className="form-input"
            placeholder="1450.00"
            value={quotedAmount}
            onChange={(e) => setQuotedAmount(e.target.value)}
          />
        </div>

        <div className="form-field" style={{ flex: '2 1 240px' }}>
          <label className="form-label" htmlFor={`inq-notes-${inquiry.id}`}>
            Chef Response Note
          </label>
          <input
            id={`inq-notes-${inquiry.id}`}
            type="text"
            className="form-input"
            placeholder="Availability confirmed, includes setup & staff..."
            value={chefNotes}
            onChange={(e) => setChefNotes(e.target.value)}
          />
        </div>

        <button type="submit" className="btn btn--primary" disabled={saving}>
          <CheckCircle2 size={15} aria-hidden="true" />
          {saving ? 'Saving...' : 'Update Inquiry'}
        </button>
      </form>
    </article>
  );
}
