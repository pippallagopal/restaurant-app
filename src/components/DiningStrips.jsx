import React, { useEffect, useRef, useState } from 'react';
import { DINING_STRIPS } from '../data/restaurantData';

export default function DiningStrips() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const tapLockRef = useRef({ locked: false, scrollY: 0 });
  const containerRef = useRef(null);

  // Smooth automatic accordion sweep matching the video (pauses when hovered or tapped)
  useEffect(() => {
    if (isHovered || tapLockRef.current.locked) return;
    const timer = setInterval(() => {
      setActiveIdx((i) => (i + 1) % DINING_STRIPS.length);
    }, 2600);
    return () => clearInterval(timer);
  }, [isHovered]);

  // On mobile: scroll opens strip under 55% of viewport; a tap overrides scroll until ~1/3 screen scrolled
  useEffect(() => {
    const onScroll = () => {
      if (window.innerWidth > 900) return;
      if (tapLockRef.current.locked) {
        if (Math.abs(window.scrollY - tapLockRef.current.scrollY) > window.innerHeight * 0.33) {
          tapLockRef.current.locked = false;
        } else {
          return;
        }
      }
      const el = containerRef.current;
      if (!el) return;
      const strips = Array.from(el.querySelectorAll('.wm-strip'));
      const targetY = window.innerHeight * 0.55;
      let best = -1;
      let bestDist = Infinity;
      strips.forEach((s, i) => {
        const rect = s.getBoundingClientRect();
        const center = rect.top + rect.height / 2;
        const dist = Math.abs(center - targetY);
        if (dist < bestDist && rect.bottom > 0 && rect.top < window.innerHeight) {
          bestDist = dist;
          best = i;
        }
      });
      if (best >= 0) setActiveIdx(best);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleTap = (idx) => {
    setActiveIdx(idx);
    if (window.innerWidth <= 900) {
      tapLockRef.current = { locked: true, scrollY: window.scrollY };
    }
  };

  return (
    <section className="wm-dining">
      <div className="wm-dining-head">
        <div className="section-eyebrow">FOOD &amp; DRINKS</div>
        <h2 className="wm-dining-title">DINING AT WOK MAWA</h2>
        <p className="wm-dining-sub">
          A bold kitchen menu: honest plates built around fragrant spices, slow dum and fierce fire.
        </p>
      </div>

      <div
        className="wm-strips-row"
        ref={containerRef}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {DINING_STRIPS.map((strip, idx) => {
          const isOpen = idx === activeIdx;
          return (
            <button
              key={strip.id}
              type="button"
              className={`wm-strip ${isOpen ? 'is-open' : ''}`}
              onMouseEnter={() => {
                if (window.innerWidth > 900) setActiveIdx(idx);
              }}
              onClick={() => handleTap(idx)}
              aria-expanded={isOpen}
            >
              <img
                src={strip.bgImage}
                alt={strip.title}
                className="wm-strip-bg"
                loading="lazy"
              />
              <div className="wm-strip-shade" />

              {strip.dishImage && (
                <img
                  src={strip.dishImage}
                  alt=""
                  className="wm-strip-dish"
                  loading="lazy"
                  aria-hidden="true"
                />
              )}

              <span className="wm-strip-vertical">{strip.label}</span>

              <div className="wm-strip-caption">
                <span className="wm-strip-brand">{strip.subtitle}</span>
                <strong className="wm-strip-name">{strip.title}</strong>
                <span className="wm-strip-note">{strip.note}</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
