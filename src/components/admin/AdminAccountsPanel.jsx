import { useCallback, useEffect, useState } from 'react';
import { ShieldCheck, UserPlus, UserMinus, Eye, EyeOff, RefreshCw, AlertCircle } from 'lucide-react';
import {
  createAdminAccountFn,
  fetchAdminAccounts,
  revokeAdminAccountFn,
} from '../../firebase/firestoreService';
import { useToast } from '../../context/ToastContext';

export default function AdminAccountsPanel({ currentUid }) {
  const { showToast } = useToast();

  const [admins, setAdmins] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState('');

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [revokingUid, setRevokingUid] = useState(null);

  const loadAdmins = useCallback(async () => {
    setLoadingList(true);
    setListError('');
    try {
      const list = await fetchAdminAccounts();
      setAdmins(list);
    } catch (err) {
      setListError(
        err.message ||
          'Unable to load admin list. Make sure the latest Cloud Functions have been deployed.'
      );
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    loadAdmins();
  }, [loadAdmins]);

  const handleCreateAdmin = async (event) => {
    event.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      const created = await createAdminAccountFn({
        displayName: displayName.trim(),
        email: email.trim(),
        password,
        phone: phone.trim(),
      });
      showToast(
        created.createdNew
          ? `Created admin account for ${created.email}!`
          : `Promoted ${created.email} to Admin!`
      );
      setDisplayName('');
      setEmail('');
      setPassword('');
      setPhone('');
      await loadAdmins();
    } catch (err) {
      setFormError(err.message || 'Unable to add admin account.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevoke = async (adminItem) => {
    setRevokingUid(adminItem.uid);
    try {
      await revokeAdminAccountFn(adminItem.uid);
      showToast(`Removed admin privileges for ${adminItem.email}.`);
      await loadAdmins();
    } catch (err) {
      showToast(err.message || 'Unable to revoke admin access.', 'error');
    } finally {
      setRevokingUid(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px', alignItems: 'flex-start' }}>
      {/* Create / Promote Admin Form */}
      <div className="panel-card" style={{ flex: '1 1 380px' }}>
        <span className="eyebrow">Super Admin Control</span>
        <h2 style={{ fontSize: '1.45rem', marginBlock: '4px 10px' }}>Add Admin Account</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '18px' }}>
          Create a new Chef / Manager admin login or enter an existing customer&apos;s email to
          promote them to Admin.
        </p>

        {formError && (
          <div className="alert-banner alert-banner--danger" role="alert" style={{ marginBottom: '16px' }}>
            <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        <form className="form-stack" onSubmit={handleCreateAdmin}>
          <div className="form-field">
            <label className="form-label" htmlFor="new-admin-name">
              Full Name <span className="form-required">*</span>
            </label>
            <input
              id="new-admin-name"
              type="text"
              className="form-input"
              required
              placeholder="e.g., Chef Guerrero"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="new-admin-email">
              Email Address <span className="form-required">*</span>
            </label>
            <input
              id="new-admin-email"
              type="email"
              className="form-input"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck="false"
              required
              placeholder="chef@cocinaguerrero.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-field">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="form-label" htmlFor="new-admin-password">
                Password <span className="form-required">*</span>
              </label>
              <button
                type="button"
                aria-pressed={showPassword}
                onClick={() => setShowPassword((prev) => !prev)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  fontSize: '0.78rem',
                  color: 'var(--accent-champagne)',
                }}
              >
                {showPassword ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
                <span>{showPassword ? 'Hide' : 'Show'}</span>
              </button>
            </div>
            <input
              id="new-admin-password"
              type={showPassword ? 'text' : 'password'}
              className="form-input"
              autoComplete="new-password"
              minLength={6}
              required
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <span className="form-hint">
              Sets the login password for a new account (or updates it if promoting an existing email).
            </span>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="new-admin-phone">
              Phone Number (Optional)
            </label>
            <input
              id="new-admin-phone"
              type="tel"
              className="form-input"
              inputMode="tel"
              placeholder="(555) 123-4567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn--primary btn--full" disabled={submitting}>
            <UserPlus size={16} aria-hidden="true" />
            {submitting ? 'Provisioning Admin...' : 'Create / Grant Admin Access'}
          </button>
        </form>
      </div>

      {/* Existing Admins List */}
      <div className="panel-card" style={{ flex: '1 1 420px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '16px',
          }}
        >
          <div>
            <span className="eyebrow">Authorized Team</span>
            <h2 style={{ fontSize: '1.45rem', marginTop: '2px' }}>
              Active Admin Accounts ({admins.length})
            </h2>
          </div>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={loadAdmins}
            disabled={loadingList}
          >
            <RefreshCw size={14} aria-hidden="true" />
            Refresh
          </button>
        </div>

        {listError && (
          <div className="alert-banner alert-banner--danger" role="alert" style={{ marginBottom: '14px' }}>
            {listError}
          </div>
        )}

        {loadingList ? (
          <p style={{ color: 'var(--text-secondary)' }}>Loading authorized admins...</p>
        ) : admins.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)' }}>No admin accounts found yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {admins.map((adminItem) => {
              const isSelf = adminItem.uid === currentUid;
              return (
                <div
                  key={adminItem.uid}
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    padding: '14px 16px',
                    borderRadius: '12px',
                    background: 'rgba(16, 18, 20, 0.6)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <strong style={{ color: 'var(--text-ivory)', fontSize: '0.96rem' }}>
                        {adminItem.displayName}
                      </strong>
                      {adminItem.isSuperAdmin ? (
                        <span className="chip-tag chip-tag--gold">
                          <ShieldCheck size={12} style={{ marginInlineEnd: '4px' }} aria-hidden="true" />
                          Super Admin
                        </span>
                      ) : (
                        <span className="status-badge status-badge--available">Admin</span>
                      )}
                      {isSelf && <span className="chip-tag">You</span>}
                    </div>
                    <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '3px' }}>
                      {adminItem.email}
                      {adminItem.phone ? ` • ${adminItem.phone}` : ''}
                    </p>
                  </div>

                  {!adminItem.isSuperAdmin && !isSelf && (
                    <button
                      type="button"
                      className="btn btn--danger btn--sm"
                      disabled={revokingUid === adminItem.uid}
                      onClick={() => handleRevoke(adminItem)}
                    >
                      <UserMinus size={14} aria-hidden="true" />
                      {revokingUid === adminItem.uid ? 'Revoking...' : 'Revoke Admin'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
