import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { BAR_NIGHTS } from '../data/restaurantData';

export default function BarNights() {
  const [activeKey, setActiveKey] = useState(null);
  const looped = [...BAR_NIGHTS, ...BAR_NIGHTS];

  return (
    <section className="wm-nights">
      <div className="wm-nights-band">
        <div className="wm-nights-head">
          <span className="wm-nights-eyebrow">AT THE BAR THIS WEEK</span>
          <h2 className="wm-nights-title">EVERY NIGHT HAS A MOOD.</h2>
        </div>

        <div className={`wm-nights-viewport ${activeKey ? 'is-paused' : ''}`}>
          <div className="wm-nights-track">
            {looped.map((item, idx) => {
              const key = `${item.id}-${idx}`;
              const isOpen = activeKey === key;
              const tilt = idx % 2 === 0 ? -1.8 : 1.8;
              return (
                <article
                  key={key}
                  className={`wm-night-card ${isOpen ? 'is-open' : ''}`}
                  style={{ '--card-tilt': `${tilt}deg` }}
                  onMouseEnter={() => {
                    if (window.innerWidth > 900) setActiveKey(key);
                  }}
                  onMouseLeave={() => {
                    if (window.innerWidth > 900) setActiveKey(null);
                  }}
                  onClick={() => setActiveKey((prev) => (prev === key ? null : key))}
                >
                  <div className="wm-night-photo-wrap">
                    <img src={item.image} alt={item.title} loading="lazy" />
                    <span className="wm-night-day">{item.day}</span>
                  </div>

                  <div className="wm-night-bar">
                    <h3>{item.title}</h3>
                    <span className="wm-night-arrow">
                      <ArrowUpRight size={15} />
                    </span>
                  </div>

                  <div className="wm-night-details">
                    <div className="wm-night-when">
                      <span>When</span>
                      <strong>{item.when}</strong>
                    </div>
                    <p>{item.desc}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
