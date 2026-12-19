import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, ShoppingBag, User, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

export default function Navbar({ onOpenMobileMenu }) {
  const [scrolled, setScrolled] = useState(false);
  const { user, profile, isAdmin, openLoginModal } = useAuth();
  const { itemCount, openCart } = useCart();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleHashJump = (sectionId) => (event) => {
    event.preventDefault();
    if (location.pathname !== '/') {
      navigate(`/#${sectionId}`);
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="navbar-wrap">
      <nav
        className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}
        aria-label="Primary navigation"
      >
        <Link to="/" className="navbar-brand" aria-label="Cocina Guerrero Home">
          <span className="navbar-brand__title">Cocina Guerrero</span>
          <span className="navbar-brand__sub">By Chef Guerrero</span>
        </Link>

        <div className="navbar-links">
          <NavLink
            to="/menu"
            className={({ isActive }) =>
              `navbar-link ${isActive ? 'navbar-link--active' : ''}`
            }
          >
            Menu
          </NavLink>
          <NavLink
            to="/catering"
            className={({ isActive }) =>
              `navbar-link ${isActive ? 'navbar-link--active' : ''}`
            }
          >
            Catering
          </NavLink>
          <a href="/#our-story" onClick={handleHashJump('our-story')} className="navbar-link">
            Our Story
          </a>
          <a
            href="/#testimonials"
            onClick={handleHashJump('testimonials')}
            className="navbar-link"
          >
            Testimonials
          </a>
          <a href="/#contact" onClick={handleHashJump('contact')} className="navbar-link">
            Contact
          </a>
          {isAdmin && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `navbar-link ${isActive ? 'navbar-link--active' : ''}`
              }
            >
              Chef Admin
            </NavLink>
          )}
        </div>

        <div className="navbar-actions">
          {user ? (
            <Link to="/account" className="navbar-portal-btn" aria-label="Client Portal">
              {isAdmin ? (
                <ShieldCheck size={16} color="#d4af37" aria-hidden="true" />
              ) : (
                <User size={16} aria-hidden="true" />
              )}
              <span>{profile?.displayName?.split(' ')[0] || 'My Portal'}</span>
            </Link>
          ) : (
            <button
              type="button"
              className="navbar-portal-btn"
              onClick={() => openLoginModal()}
            >
              <User size={16} aria-hidden="true" />
              <span>Client Portal / Sign In</span>
            </button>
          )}

          <button
            type="button"
            className="navbar-cart-btn"
            onClick={openCart}
            aria-label={`Open order cart (${itemCount} items)`}
          >
            <ShoppingBag size={20} aria-hidden="true" />
            {itemCount > 0 && <span className="navbar-cart-badge">{itemCount}</span>}
          </button>

          <Link to="/catering" className="btn btn--primary btn--sm navbar-cta">
            Book Catering
          </Link>

          <button
            type="button"
            className="navbar-menu-btn"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
          >
            <Menu size={22} aria-hidden="true" />
          </button>
        </div>
      </nav>
    </header>
  );
}
