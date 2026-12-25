import React, { useState } from 'react';
import { Instagram, MapPin, Phone, Clock } from 'lucide-react';
import { BRAND } from '../data/restaurantData';

export default function Footer() {
  const [logoError, setLogoError] = useState(false);

  return (
    <footer className="wm-footer">
      <div className="wm-footer-inner">
        <div className="wm-footer-brand">
          <div className="wm-footer-logo-row">
            {!logoError ? (
              <img
                src={BRAND.logo}
                alt={BRAND.name}
                className="wm-footer-logo"
                onError={() => setLogoError(true)}
              />
            ) : (
              <span className="wm-footer-title">{BRAND.name}</span>
            )}
          </div>
          <p>{BRAND.tagline}. Slow charcoal dum biryani meets 400° wok fire and lively cocktail nights.</p>
        </div>

        <div className="wm-footer-col">
          <h4>EXPLORE</h4>
          <a href="#home">Home</a>
          <a href="#set-table">Set Your Table</a>
          <a href="#kitchen">The Kitchen</a>
          <a href="#cocktails">Cocktails</a>
          <a href="#menu">Menu Book</a>
          <a href="#booking">Book a Table</a>
        </div>

        <div className="wm-footer-col">
          <h4>VISIT US</h4>
          <p className="wm-footer-line"><MapPin size={14} /> {BRAND.address}</p>
          <p className="wm-footer-line"><Phone size={14} /> {BRAND.phone}</p>
          <p className="wm-footer-line"><Clock size={14} /> Open Daily · 12:00 PM – 11:30 PM (Fri–Sat till 12:30 AM)</p>
          <a href="#booking" className="wm-footer-line"><Instagram size={14} /> @wokmawa</a>
        </div>
      </div>

      <div className="wm-footer-bottom">
        <span>© {new Date().getFullYear()} {BRAND.name}. All rights reserved.</span>
        <span>{BRAND.website}</span>
      </div>
    </footer>
  );
}
