import { Link } from 'react-router-dom';
import { Instagram, Facebook, Music2, Mail, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer" id="contact">
      <div className="container footer-inner">
        <div className="footer-top-row">
          <span className="footer-brand">Cocina Guerrero • Follow The Journey</span>
          <div className="footer-socials" aria-label="Cocina Guerrero social media">
            <a
              href="https://instagram.com/cocinaguerrero"
              target="_blank"
              rel="noreferrer"
              className="social-icon-btn"
              aria-label="Cocina Guerrero on Instagram"
            >
              <Instagram size={17} aria-hidden="true" />
            </a>
            <a
              href="https://facebook.com/cocinaguerrero"
              target="_blank"
              rel="noreferrer"
              className="social-icon-btn"
              aria-label="Cocina Guerrero on Facebook"
            >
              <Facebook size={17} aria-hidden="true" />
            </a>
            <a
              href="https://tiktok.com/@cocinaguerrero"
              target="_blank"
              rel="noreferrer"
              className="social-icon-btn"
              aria-label="Cocina Guerrero on TikTok"
            >
              <Music2 size={17} aria-hidden="true" />
            </a>
          </div>
        </div>

        <p className="footer-quote">
          “We cook when you don’t want to!” Homemade, delicious meals made completely from scratch.
        </p>

        <nav className="footer-links" aria-label="Footer navigation">
          <Link to="/menu">Order Online</Link>
          <Link to="/catering">Private Catering</Link>
          <Link to="/account">Client Portal</Link>
          <Link to="/admin">Chef Admin</Link>
          <a href="mailto:chef@cocinaguerrero.com" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <Mail size={14} aria-hidden="true" />
            chef@cocinaguerrero.com
          </a>
          <a href="tel:+15552345678" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <Phone size={14} aria-hidden="true" />
            Direct Catering Line
          </a>
        </nav>

        <p className="footer-copy">
          © {new Date().getFullYear()} Cocina Guerrero by Chef Guerrero. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
