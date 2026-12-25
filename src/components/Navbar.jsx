import React, { useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { BRAND } from '../data/restaurantData';

const NAV_LINKS = [
  { id: 'home', label: 'HOME' },
  { id: 'cocktails', label: 'COCKTAILS' },
  { id: 'menu', label: 'MENU' },
  { id: 'kitchen', label: 'KITCHEN' },
];

export default function Navbar({ activeSection, cartCount }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const handleNav = (id) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <header className="wm-nav-wrap">
      <nav className="wm-nav" aria-label="Main navigation">
        <a
          href="#home"
          className="wm-nav-brand"
          onClick={(e) => {
            e.preventDefault();
            handleNav('home');
          }}
        >
          {!logoError ? (
            <img
              src={BRAND.logo}
              alt={BRAND.name}
              className="wm-nav-logo"
              onError={() => setLogoError(true)}
            />
          ) : (
            <span className="wm-nav-title">{BRAND.name}</span>
          )}
        </a>

        <div className="wm-nav-links">
          {NAV_LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              className={`wm-nav-link ${activeSection === link.id ? 'is-active' : ''}`}
              onClick={() => handleNav(link.id)}
            >
              {link.label}
            </button>
          ))}
        </div>

        <div className="wm-nav-actions">
          <button
            type="button"
            className="wm-nav-outline"
            onClick={() => handleNav('set-table')}
          >
            SET TABLE{cartCount > 0 ? ` (${cartCount})` : ''}
          </button>
          <button
            type="button"
            className="wm-nav-cta"
            onClick={() => handleNav('booking')}
          >
            <span>BOOK A TABLE</span>
            <span className="wm-nav-cta-circle">
              <ArrowRight size={13} strokeWidth={2.6} />
            </span>
          </button>
          <button
            type="button"
            className="wm-nav-burger"
            aria-label="Toggle menu"
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="wm-mobile-drawer">
          {[...NAV_LINKS, { id: 'offers', label: 'OFFERS' }, { id: 'set-table', label: `SET TABLE${cartCount > 0 ? ` (${cartCount})` : ''}` }, { id: 'booking', label: 'BOOK A TABLE' }].map((item) => (
            <button
              key={item.id}
              type="button"
              className="wm-mobile-link"
              onClick={() => handleNav(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
