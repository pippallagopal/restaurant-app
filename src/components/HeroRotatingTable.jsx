import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BRAND,
  HERO_DISHES,
} from '../data/restaurantData';

function getOpenStatus() {
  const now = new Date();
  const day = now.getDay();
  const info = BRAND.hours[day];
  if (!info || info.closed) return { open: false, text: 'CLOSED TODAY' };
  const mins = now.getHours() * 60 + now.getMinutes();
  const [oh, om] = info.open.split(':').map(Number);
  const [ch, cm] = info.close.split(':').map(Number);
  const openMins = oh * 60 + om;
  const closeMins = ch <= oh ? ch * 60 + cm + 1440 : ch * 60 + cm;
  const isOpen = mins >= openMins && mins <= closeMins;
  return {
    open: isOpen,
    text: isOpen ? `OPEN NOW · UNTIL ${info.close}` : `OPENS TODAY · ${info.open}`,
  };
}

export default function HeroRotatingTable({ splashDone = true }) {
  // Pure automatic circular loop (cursor does NOT pause, tilt, or drag the table!):
  // 1) 'intro'     -> Full centered 8-dish round table spins gently (1.6s)
  // 2) 'table'     -> Table glides to ~25–30% sweeping view & rotates smoothly to next dish (0.95s)
  // 3) 'showcase'  -> Focused dish highlights + enlarges in place & displays its ingredient images (2.0s)
  // 4) 'combining' -> All ingredient images fly inward and combine together into the dish bowl (0.82s)
  //                   Then rotates automatically to the next dish in an endless circle!
  const [viewMode, setViewMode] = useState('intro');
  const [current, setCurrent] = useState(0);
  const [displayRotation, setDisplayRotation] = useState(0);

  const targetRotRef = useRef(0);
  const currentRotRef = useRef(0);
  const stepCountRef = useRef(0);
  const lastTimeRef = useRef(0);

  const count = HERO_DISHES.length;
  const step = 360 / count;
  const dish = HERO_DISHES[current];
  const openStatus = useMemo(getOpenStatus, []);

  const isIntro = viewMode === 'intro';
  const isShowcase = viewMode === 'showcase';
  const isCombining = viewMode === 'combining';
  const isFocusedPhase = isShowcase || isCombining;

  // Automatic circular loop — never blocked by cursor movement over the table!
  useEffect(() => {
    if (!splashDone) return;

    if (viewMode === 'intro') {
      const timer = setTimeout(() => {
        stepCountRef.current = 0;
        const snapped = Math.round(targetRotRef.current / 360) * 360;
        targetRotRef.current = snapped;
        setCurrent(0);
        setViewMode('table');
      }, 1600);
      return () => clearTimeout(timer);
    }

    if (viewMode === 'table') {
      const timer = setTimeout(() => {
        setViewMode('showcase');
      }, 950);
      return () => clearTimeout(timer);
    }

    if (viewMode === 'showcase') {
      const timer = setTimeout(() => {
        setViewMode('combining');
      }, 2000);
      return () => clearTimeout(timer);
    }

    if (viewMode === 'combining') {
      const timer = setTimeout(() => {
        stepCountRef.current += 1;
        const nextIdx = stepCountRef.current % count;
        targetRotRef.current -= step;
        setCurrent(nextIdx);
        setViewMode('table');
      }, 820);
      return () => clearTimeout(timer);
    }
  }, [splashDone, viewMode, current, count, step]);

  // Smooth continuous RAF loop driving the circular table rotation
  useEffect(() => {
    let raf;
    lastTimeRef.current = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTimeRef.current) / 1000);
      lastTimeRef.current = now;

      if (viewMode === 'intro') {
        targetRotRef.current -= 30 * dt;
      }

      const diff = targetRotRef.current - currentRotRef.current;
      if (Math.abs(diff) > 0.03) {
        currentRotRef.current += diff * 0.1;
        setDisplayRotation(currentRotRef.current);
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [viewMode]);

  return (
    <section
      id="home"
      className={`wm-hero-crimson ${isIntro ? 'is-intro' : 'is-revealed'} ${isFocusedPhase ? 'is-showcase' : ''}`}
    >
      {/* Clean, steady left hero column with bold typography & staggered reveal animations */}
      <div className="wm-hero-copy wm-reveal-copy">
        <div className="wm-hero-eyebrow">
          <span className="wm-hero-kanji" key={`kanji-${dish.id}`}>{dish.chinese}</span>
          <span className="wm-hero-line" />
          <span className="wm-hero-brand-sub">{BRAND.eyebrow}</span>
        </div>

        <div className="wm-hero-counter" key={`counter-${dish.id}`}>
          <strong>{String(current + 1).padStart(2, '0')}</strong>
          <span>/ {String(count).padStart(2, '0')}</span>
          <span className="wm-hero-counter-dash" />
          <span className="wm-hero-cat">{dish.category}</span>
        </div>

        <h1 className="wm-hero-title" key={`title-${dish.id}`}>
          <span className="wm-hero-title-mask">
            <span className="wm-hero-title-white">{dish.titleLine1}</span>
          </span>
          <span className="wm-hero-title-mask">
            <span className="wm-hero-title-yellow">{dish.titleLine2}</span>
          </span>
        </h1>

        <p className="wm-hero-desc" key={`desc-${dish.id}`}>{dish.description}</p>
      </div>

      {/* PURE AUTOMATIC ROTATING TABLE — Cursor does NOT pause, drag, or tilt this table */}
      <div className={`wm-hero-glide-stage is-auto-only ${isIntro ? 'is-intro' : 'is-revealed'} ${isFocusedPhase ? 'is-showcase' : ''}`}>
        <div className="wm-hero-glide-table">
          <svg className="wm-hero-ring-svg" viewBox="0 0 600 600" aria-hidden="true">
            <defs>
              <path
                id="wmTableArc"
                d="M 300,300 m -176,0 a 176,176 0 1,1 352,0 a 176,176 0 1,1 -352,0"
              />
            </defs>
            <circle cx="300" cy="300" r="204" fill="none" stroke="rgba(110,74,40,0.14)" strokeWidth="1.2" />
            <circle cx="300" cy="300" r="150" fill="none" stroke="rgba(110,74,40,0.12)" strokeWidth="1.2" />
            <text className="wm-hero-ring-text">
              <textPath href="#wmTableArc" startOffset="0%">
                WOK MAWA · FIRE &amp; SMOKE · DUM BIRYANI · WOK HEI ·
              </textPath>
            </text>
          </svg>

          <div
            className="wm-hero-ring"
            style={{ transform: `rotate(${displayRotation.toFixed(2)}deg)` }}
          >
            {HERO_DISHES.map((item, idx) => {
              const baseAngle = 222 + idx * step;
              const isActive = !isIntro && idx === current;
              const isOtherHidden = isFocusedPhase && !isActive;
              const itemIngredients = item.ingredients;
              const ingCount = itemIngredients.length;

              return (
                <div
                  key={item.id}
                  className={`wm-hero-slot ${isActive ? 'is-active-slot' : ''} ${isOtherHidden ? 'is-dim-out' : ''}`}
                  style={{
                    transform: `rotate(${baseAngle}deg) translate(var(--orbit-r)) rotate(${-baseAngle}deg)`,
                  }}
                >
                  <div
                    className={`wm-hero-dish-upright ${isActive ? 'is-active' : ''} ${isActive && isFocusedPhase ? 'is-focused-big' : ''} ${isActive && isCombining ? 'is-combining' : ''}`}
                    style={{ transform: `rotate(${(-displayRotation).toFixed(2)}deg)` }}
                  >
                    {isActive && (
                      <>
                        <span
                          className={`wm-hero-brush-halo ${item.veg ? 'is-veg' : ''} ${isFocusedPhase ? 'is-strong' : ''} ${isCombining ? 'is-combining' : ''}`}
                          aria-hidden="true"
                        />
                        {isFocusedPhase && (
                          <>
                            <span className={`wm-hero-brush-outer ${item.veg ? 'is-veg' : ''}`} aria-hidden="true" />
                            <span className="wm-hero-aroma a1" aria-hidden="true" />
                            <span className="wm-hero-aroma a2" aria-hidden="true" />
                          </>
                        )}
                      </>
                    )}

                    {/* IMAGE-ONLY Ingredient Ring around EVERY focused dish (2s showcase → combine inward → next dish) */}
                    {isActive && isFocusedPhase && (
                      <div
                        className={`wm-orbit-ing-ring ${isCombining ? 'is-combining' : ''}`}
                        key={`ring-${item.id}`}
                      >
                        {itemIngredients.map((ing, i) => {
                          const angleRad = ((i / ingCount) * 360 - 90) * (Math.PI / 180);
                          const radiusPct = 78;
                          const tx = Math.cos(angleRad) * radiusPct;
                          const ty = Math.sin(angleRad) * radiusPct;
                          return (
                            <span
                              key={ing.image}
                              className="wm-orbit-ing-node"
                              style={{
                                '--itx': `${tx.toFixed(1)}%`,
                                '--ity': `${ty.toFixed(1)}%`,
                                animationDelay: isCombining ? `${i * 0.022}s` : `${0.04 + i * 0.04}s`,
                              }}
                            >
                              <img src={ing.image} alt={ing.label} draggable={false} />
                            </span>
                          );
                        })}
                      </div>
                    )}

                    <img
                      src={item.image}
                      alt={item.name}
                      className="wm-hero-dish-img"
                      draggable={false}
                    />

                    {isActive && isFocusedPhase && (
                      <span className={`wm-slot-3d-badge ${isCombining ? 'is-combining' : ''}`}>
                        {item.name.toUpperCase()}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {!isIntro && (
        <div className="wm-open-pill">
          <span className={`wm-open-dot ${openStatus.open ? 'is-open' : ''}`} />
          <span>{openStatus.text}</span>
        </div>
      )}
    </section>
  );
}
