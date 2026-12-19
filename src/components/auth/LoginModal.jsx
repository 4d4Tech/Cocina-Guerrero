import { useEffect, useId, useRef, useState } from 'react';
import { X, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function LoginModal() {
  const dialogRef = useRef(null);
  const titleId = useId();
  const {
    isLoginModalOpen,
    authPromptMessage,
    closeLoginModal,
    signIn,
    signUp,
    signInWithGoogle,
  } = useAuth();
  const { showToast } = useToast();

  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isLoginModalOpen && !dialog.open) {
      setError('');
      dialog.showModal();
    } else if (!isLoginModalOpen && dialog.open) {
      dialog.close();
    }
  }, [isLoginModalOpen]);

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
      closeLoginModal();
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'signin') {
        await signIn(email, password);
        showToast('Welcome back to Cocina Guerrero!');
      } else {
        await signUp({ displayName, email, password, phone });
        showToast('Account created — welcome to Cocina Guerrero!');
      }
      setPassword('');
    } catch (err) {
      const code = err?.code || '';
      if (code.includes('invalid-credential') || code.includes('wrong-password')) {
        setError('Incorrect email or password. Please try again.');
      } else if (code.includes('email-already-in-use')) {
        setError('An account with this email already exists. Try signing in instead.');
      } else if (code.includes('weak-password')) {
        setError('Please choose a password with at least 6 characters.');
      } else {
        setError(err.message || 'Unable to authenticate right now.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setSubmitting(true);
    try {
      await signInWithGoogle();
      showToast('Signed in with Google!');
    } catch (err) {
      if (err?.code !== 'auth/popup-closed-by-user') {
        setError(err.message || 'Google sign-in could not be completed.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="cg-dialog cg-dialog--narrow"
      aria-labelledby={titleId}
      closedby="any"
      onClose={closeLoginModal}
      onPointerDown={handlePointerDown}
    >
      <div className="cg-dialog__header">
        <div>
          <p className="eyebrow" style={{ marginBottom: '2px' }}>
            Client Portal
          </p>
          <h1 id={titleId} className="cg-dialog__title">
            {mode === 'signin' ? 'Sign In' : 'Create Account'}
          </h1>
        </div>
        <button
          type="button"
          className="cg-dialog__close"
          onClick={closeLoginModal}
          aria-label="Close sign in dialog"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <div className="cg-dialog__body">
        {authPromptMessage && (
          <div className="alert-banner alert-banner--info" role="status">
            <span>{authPromptMessage}</span>
          </div>
        )}

        <div className="tab-bar" style={{ marginBottom: 0, paddingBottom: '12px' }}>
          <button
            type="button"
            className={`tab-btn ${mode === 'signin' ? 'tab-btn--active' : ''}`}
            onClick={() => {
              setMode('signin');
              setError('');
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === 'signup' ? 'tab-btn--active' : ''}`}
            onClick={() => {
              setMode('signup');
              setError('');
            }}
          >
            Create Account
          </button>
        </div>

        <button
          type="button"
          className="btn btn--outline btn--full"
          onClick={handleGoogle}
          disabled={submitting}
        >
          Continue with Google
        </button>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            color: 'var(--text-muted)',
            fontSize: '0.78rem',
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
          }}
        >
          <span style={{ flex: 1, height: '1px', background: 'var(--border-subtle)' }} />
          <span>or with email</span>
          <span style={{ flex: 1, height: '1px', background: 'var(--border-subtle)' }} />
        </div>

        {error && (
          <div className="alert-banner alert-banner--danger" role="alert">
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form className="form-stack" onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <>
              <div className="form-field">
                <label className="form-label" htmlFor="auth-name">
                  Full Name <span className="form-required" aria-hidden="true">*</span>
                </label>
                <input
                  id="auth-name"
                  name="name"
                  type="text"
                  className="form-input"
                  autoComplete="name"
                  enterKeyHint="next"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="auth-phone">
                  Phone Number
                </label>
                <input
                  id="auth-phone"
                  name="tel"
                  type="tel"
                  className="form-input"
                  autoComplete="tel"
                  inputMode="tel"
                  enterKeyHint="next"
                  placeholder="(555) 123-4567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </>
          )}

          <div className="form-field">
            <label className="form-label" htmlFor="auth-email">
              Email Address <span className="form-required" aria-hidden="true">*</span>
            </label>
            <input
              id="auth-email"
              name="email"
              type="email"
              className="form-input"
              autoComplete={mode === 'signin' ? 'username' : 'email'}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck="false"
              enterKeyHint="next"
              required
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-field">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="form-label" htmlFor="auth-password">
                Password <span className="form-required" aria-hidden="true">*</span>
              </label>
              <button
                type="button"
                aria-pressed={showPassword}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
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
              id="auth-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              className="form-input"
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              minLength={6}
              enterKeyHint="done"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {mode === 'signup' && (
              <span className="form-hint">Minimum 6 characters.</span>
            )}
          </div>

          <button type="submit" className="btn btn--primary btn--full" disabled={submitting}>
            {submitting
              ? 'Please wait...'
              : mode === 'signin'
                ? 'Sign In to Portal'
                : 'Create Cocina Guerrero Account'}
          </button>
        </form>
      </div>
    </dialog>
  );
}
