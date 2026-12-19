import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { AuthProvider } from './context/AuthContext';
import { MenuProvider } from './context/MenuContext';
import { CartProvider, useCart } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';

import Navbar from './components/layout/Navbar';
import MobileMenu from './components/layout/MobileMenu';
import Footer from './components/layout/Footer';
import DishDetailModal from './components/menu/DishDetailModal';
import CartDrawer from './components/menu/CartDrawer';
import LoginModal from './components/auth/LoginModal';
import ProtectedRoute from './components/auth/ProtectedRoute';

import HomePage from './pages/HomePage';
import MenuPage from './pages/MenuPage';
import CateringPage from './pages/CateringPage';
import AccountPage from './pages/AccountPage';
import AdminPage from './pages/AdminPage';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [pathname, hash]);
  return null;
}

function MobileCartBar() {
  const { itemCount, total, openCart } = useCart();
  if (itemCount === 0) return null;
  return (
    <button
      type="button"
      className="mobile-cart-bar"
      onClick={openCart}
      aria-label={`View your order cart (${itemCount} items, $${total.toFixed(2)})`}
    >
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
        <ShoppingBag size={18} aria-hidden="true" />
        View Order ({itemCount})
      </span>
      <span>${total.toFixed(2)}</span>
    </button>
  );
}

function AppShell() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <ScrollToTop />
      <Navbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

      <main id="main-content" className="main-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/catering" element={<CateringPage />} />
          <Route
            path="/account"
            element={
              <ProtectedRoute>
                <AccountPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute requireAdmin>
                <AdminPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>

      <Footer />
      <MobileCartBar />

      {/* Global Native Top-Layer Dialogs & Drawers */}
      <MobileMenu isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
      <DishDetailModal />
      <CartDrawer />
      <LoginModal />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <MenuProvider>
            <CartProvider>
              <AppShell />
            </CartProvider>
          </MenuProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
