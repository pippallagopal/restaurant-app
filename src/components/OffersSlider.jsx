import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { BRAND, OFFERS } from '../data/restaurantData';

export default function OffersSlider() {
  const [idx, setIdx] = useState(0);
  const [wipeKey, setWipeKey] = useState(0);
  const [isWiping, setIsWiping] = useState(false);
  const wipingRef = useRef(false);
  const swapTimerRef = useRef(null);
  const endTimerRef = useRef(null);

  const changeSlide = (nextIndex) => {
    if (wipingRef.current) return;
    wipingRef.current = true;
    setWipeKey((k) => k + 1);
    setIsWiping(true);
    clearTimeout(swapTimerRef.current);
    clearTimeout(endTimerRef.current);
    // Swap slide content right behind the bold angled crimson + yellow diagonal stripe wipe!
    swapTimerRef.current = setTimeout(() => {
      setIdx(((nextIndex % OFFERS.length) + OFFERS.length) % OFFERS.length);
    }, 360);
    endTimerRef.current = setTimeout(() => {
      setIsWiping(false);
      wipingRef.current = false;
    }, 920);
  };

  // Pure automatic looping carousel — never freezes when cursor sits on the full-screen section!
  useEffect(() => {
    const t = setTimeout(() => {
      changeSlide(idx + 1);
    }, 3600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx]);

  useEffect(() => {
    return () => {
      clearTimeout(swapTimerRef.current);
      clearTimeout(endTimerRef.current);
    };
  }, []);

  const offer = OFFERS[idx];

  return (
    <section id="offers" className="wm-offers">
      <div className="wm-offer-card">
        <div className="wm-offer-sunburst" aria-hidden="true" />

        {/* Angled Diagonal Crimson + Sun Yellow Curtain Wipe — mounts ONLY during transition & exits completely off-screen */}
        {isWiping && (
          <div className="wm-offer-wipe-layer" key={wipeKey} aria-hidden="true">
            <div className="wm-wipe-track">
              <span className="wm-wipe-stripe crimson-1" />
              <span className="wm-wipe-stripe gold" />
              <span className="wm-wipe-stripe crimson-2" />
            </div>
          </div>
        )}

        <button
          type="button"
          className="wm-offer-arrow left"
          onClick={() => changeSlide(idx - 1)}
          aria-label="Previous offer"
        >
          <ChevronLeft size={20} />
        </button>

        <div className="wm-offer-content" key={offer.id}>
          <div className="wm-offer-left">
            <div className="wm-offer-brand">
              <strong>{BRAND.name}</strong>
              <span>DUM &amp; WOK KITCHEN</span>
            </div>

            <div className="wm-offer-script">{offer.scriptTop}</div>
            <h2 className="wm-offer-title">
              <span>{offer.line1}</span>
              <span className="text-yellow">{offer.line2}</span>
            </h2>
            <div className="wm-offer-pill">{offer.pill}</div>

            <div className="wm-offer-cta-row">
              <button
                type="button"
                className="btn-gold"
                onClick={() =>
                  document.getElementById('set-table')?.scrollIntoView({ behavior: 'smooth' })
                }
              >
                {offer.cta}
              </button>
              <span className="wm-offer-note">{offer.note}</span>
            </div>
          </div>

          <div className="wm-offer-right">
            <div className="wm-offer-dish-stage">
              <div className="wm-offer-orbit-dashed" aria-hidden="true" />
              <img src={offer.dishImage} alt={offer.line1} className="wm-offer-dish" />
              <div className="wm-offer-props-orbit" aria-hidden="true">
                {offer.props.map((src, i) => {
                  const deg = (i / Math.max(offer.props.length, 1)) * 360 - 45;
                  return (
                    <span
                      key={src}
                      className="wm-offer-prop-slot"
                      style={{
                        transform: `rotate(${deg}deg) translate(var(--offer-orbit-r, 178px)) rotate(${-deg}deg)`,
                      }}
                    >
                      <img src={src} alt="" className="wm-offer-prop" />
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="wm-offer-badge">
              <span className="wm-offer-badge-top">{offer.badgeTop}</span>
              <strong>{offer.badgeBig}</strong>
              <span className="wm-offer-badge-sub">{offer.badgeSub}</span>
            </div>
            <div className="wm-offer-site">{BRAND.website}</div>
          </div>
        </div>

        <button
          type="button"
          className="wm-offer-arrow right"
          onClick={() => changeSlide(idx + 1)}
          aria-label="Next offer"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <div className="wm-offer-dots">
        {OFFERS.map((o, i) => (
          <button
            key={o.id}
            type="button"
            className={`wm-offer-dot ${i === idx ? 'is-active' : ''}`}
            onClick={() => {
              if (i !== idx) changeSlide(i);
            }}
            aria-label={`View offer ${i + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
