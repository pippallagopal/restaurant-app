import React from 'react';
import { BRAND } from '../data/restaurantData';

export default function Ticker({ fixed = false }) {
  const items = [...BRAND.ticker, ...BRAND.ticker];
  return (
    <div className={`wm-ticker ${fixed ? 'is-fixed' : ''}`} aria-hidden="true">
      <div className="wm-ticker-track">
        {items.map((text, idx) => (
          <span className="wm-ticker-item" key={idx}>
            <span className="wm-ticker-text">{text}</span>
            <span className="wm-ticker-star">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
