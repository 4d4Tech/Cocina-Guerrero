import { Lock, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { user, isAdmin, loading, openLoginModal } = useAuth();

  if (loading) {
    return (
      <section className="page-hero">
        <div className="container">
          <div className="panel-card" style={{ textAlign: 'center', paddingBlock: '56px' }}>
            <p className="eyebrow">Authenticating</p>
            <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
              Loading your Cocina Guerrero portal...
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="page-hero">
        <div className="container" style={{ maxWidth: '600px' }}>
          <div className="panel-card" style={{ textAlign: 'center', padding: '42px 28px' }}>
            <Lock size={34} color="#d4af37" style={{ margin: '0 auto 14px' }} aria-hidden="true" />
            <p className="eyebrow">Authentication Required</p>
            <h1 style={{ fontSize: '2rem', marginBlock: '8px 12px' }}>
              Sign In to Continue
            </h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
              Access your food-on-the-go order tracker, one-click reordering, and private catering
              booking status.
            </p>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => openLoginModal('Sign in to view your Cocina Guerrero portal.')}
            >
              Sign In / Create Account
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (requireAdmin && !isAdmin) {
    return (
      <section className="page-hero">
        <div className="container" style={{ maxWidth: '640px' }}>
          <div className="panel-card" style={{ textAlign: 'center', padding: '42px 28px' }}>
            <ShieldAlert
              size={36}
              color="#d4af37"
              style={{ margin: '0 auto 14px' }}
              aria-hidden="true"
            />
            <p className="eyebrow">Chef Access Only</p>
            <h1 style={{ fontSize: '1.9rem', marginBlock: '8px 12px' }}>
              Chef Admin Authorization Required
            </h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '18px' }}>
              This dashboard is reserved for Chef Guerrero. To enable admin access for your account
              in Firestore, set <code>role: &quot;admin&quot;</code> on your document at{' '}
              <code>users/{user.uid}</code>.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <Link to="/account" className="btn btn--primary">
                Go to Client Portal
              </Link>
              <Link to="/menu" className="btn btn--outline">
                Browse the Menú
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return children;
}
