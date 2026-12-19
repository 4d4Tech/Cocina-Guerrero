import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, User, ShieldCheck, Calendar, UtensilsCrossed } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function MobileMenu({ isOpen, onClose }) {
  const dialogRef = useRef(null);
  const { user, profile, isAdmin, openLoginModal, signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Light-dismiss fallback for browsers lacking closedby="any"
  const handlePointerDown = (event) => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const rect = dialog.getBoundingClientRect();
    const clickedOutside =
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom;
    if (clickedOutside) {
      onClose();
    }
  };

  const navigateAndClose = (to) => {
    onClose();
    navigate(to);
  };

  const jumpToSection = (sectionId) => {
    onClose();
    navigate(`/#${sectionId}`);
    window.setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }, 120);
  };

  return (
    <dialog
      ref={dialogRef}
      className="drawer-dialog drawer-dialog--left"
      aria-label="Mobile Navigation"
      closedby="any"
      onClose={onClose}
      onPointerDown={handlePointerDown}
    >
      <div className="cg-dialog__header">
        <div>
          <p className="navbar-brand__title" style={{ fontSize: '1.1rem' }}>
            Cocina Guerrero
          </p>
          <p className="navbar-brand__sub">By Chef Guerrero</p>
        </div>
        <button
          type="button"
          className="cg-dialog__close"
          onClick={onClose}
          aria-label="Close navigation menu"
          autoFocus
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <nav className="cg-dialog__body" aria-label="Mobile menu links" style={{ gap: '8px' }}>
        <Link
          to="/"
          onClick={onClose}
          className="btn btn--ghost btn--full"
          style={{ justifyContent: 'flex-start' }}
        >
          Home
        </Link>
        <Link
          to="/menu"
          onClick={onClose}
          className="btn btn--ghost btn--full"
          style={{ justifyContent: 'flex-start' }}
        >
          <UtensilsCrossed size={16} aria-hidden="true" />
          El Menú — Order Online
        </Link>
        <Link
          to="/catering"
          onClick={onClose}
          className="btn btn--ghost btn--full"
          style={{ justifyContent: 'flex-start' }}
        >
          <Calendar size={16} aria-hidden="true" />
          Private Catering & Events
        </Link>
        <button
          type="button"
          className="btn btn--ghost btn--full"
          style={{ justifyContent: 'flex-start' }}
          onClick={() => jumpToSection('our-story')}
        >
          Our Story & Gallery
        </button>
        <button
          type="button"
          className="btn btn--ghost btn--full"
          style={{ justifyContent: 'flex-start' }}
          onClick={() => jumpToSection('testimonials')}
        >
          Testimonials
        </button>

        <hr style={{ border: 'none', borderTop: '1px solid var(--border-subtle)', marginBlock: '10px' }} />

        {user ? (
          <>
            <button
              type="button"
              className="btn btn--outline btn--full"
              onClick={() => navigateAndClose('/account')}
            >
              <User size={16} aria-hidden="true" />
              Client Portal ({profile?.displayName?.split(' ')[0] || 'Account'})
            </button>
            {isAdmin && (
              <button
                type="button"
                className="btn btn--outline btn--full"
                onClick={() => navigateAndClose('/admin')}
              >
                <ShieldCheck size={16} aria-hidden="true" />
                Chef Admin Dashboard
              </button>
            )}
            <button
              type="button"
              className="btn btn--ghost btn--full"
              onClick={async () => {
                await signOut();
                onClose();
              }}
            >
              Sign Out
            </button>
          </>
        ) : (
          <button
            type="button"
            className="btn btn--primary btn--full"
            onClick={() => {
              onClose();
              openLoginModal();
            }}
          >
            <User size={16} aria-hidden="true" />
            Client Portal / Sign In
          </button>
        )}
      </nav>

      <div className="cg-dialog__footer" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
        <button
          type="button"
          className="btn btn--primary btn--full"
          onClick={() => navigateAndClose('/catering')}
        >
          Book Chef Guerrero
        </button>
      </div>
    </dialog>
  );
}
