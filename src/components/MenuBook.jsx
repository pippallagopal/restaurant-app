import React, { useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { BRAND, MENU_CHAPTERS, formatINR, getDishById } from '../data/restaurantData';

const SPREADS = [
  { id: 'cover', label: 'COVER' },
  ...MENU_CHAPTERS.map((c) => ({ id: c.id, label: c.title })),
];

export default function MenuBook({ onViewDish }) {
  // Active spread index: 0 = closed leather cover (with side title), 1..5 = open chapters (title hidden, bigger book!)
  const [spread, setSpread] = useState(0);
  const [turn, setTurn] = useState(null); // { dir: 'next'|'prev', from: idx, to: idx, key }
  const [logoError, setLogoError] = useState(false);
  const turningRef = useRef(false);

  const goToSpread = (nextIdx) => {
    const clamped = ((nextIdx % SPREADS.length) + SPREADS.length) % SPREADS.length;
    if (clamped === spread || turningRef.current) return;

    // If opening/closing cover, snap cleanly
    if (spread === 0 || clamped === 0) {
      setSpread(clamped);
      return;
    }

    turningRef.current = true;
    const dir = clamped > spread ? 'next' : 'prev';
    setTurn({ dir, from: spread, to: clamped, key: Date.now() });

    setTimeout(() => {
      setSpread(clamped);
      setTurn(null);
      turningRef.current = false;
    }, 760);
  };

  const chapter = useMemo(
    () => (spread === 0 ? null : MENU_CHAPTERS[spread - 1]),
    [spread]
  );

  const nextChapter = useMemo(() => {
    if (!turn || turn.to === 0) return null;
    return MENU_CHAPTERS[turn.to - 1];
  }, [turn]);

  const chapterDishes = useMemo(() => {
    if (!chapter || !chapter.dishIds) return [];
    return chapter.dishIds.map(getDishById).filter(Boolean);
  }, [chapter]);

  const nextDishes = useMemo(() => {
    if (!nextChapter || !nextChapter.dishIds) return [];
    return nextChapter.dishIds.map(getDishById).filter(Boolean);
  }, [nextChapter]);

  const renderLeftPage = (ch, idx) => (
    <div className="wm-book-page left">
      <div className="wm-page-photo-wrap">
        <img src={ch.bgImage} alt={ch.title} className="wm-page-photo" />
        {ch.image && (
          <img src={ch.image} alt="" className="wm-page-dish-inset" aria-hidden="true" />
        )}
      </div>

      <div className="wm-page-left-body">
        <div className="wm-page-kanji">{ch.chinese}</div>
        <h3 className="wm-page-welcome">
          WELCOME TO <span className="text-yellow">{BRAND.name}</span>
        </h3>
        <p className="wm-page-intro">
          {ch.tagline}. Click any dish on the right to see every real ingredient in 3D.
        </p>

        <div className="wm-page-toc">
          {MENU_CHAPTERS.map((c, i) => (
            <button
              key={c.id}
              type="button"
              className={`wm-toc-row ${idx === i + 1 ? 'is-current' : ''}`}
              onClick={() => goToSpread(i + 1)}
            >
              <span className="wm-toc-k">{c.chinese}</span>
              <span className="wm-toc-name">{c.title}</span>
              <span className="wm-toc-dots" />
              <span className="wm-toc-num">{String((i + 1) * 2 + 1).padStart(2, '0')}</span>
            </button>
          ))}
        </div>
      </div>
      <span className="wm-page-folio left">{String(idx * 2).padStart(2, '0')}</span>
    </div>
  );

  const renderRightPage = (ch, dishes, idx, animatePrint = false) => (
    <div
      className={`wm-book-page right ${animatePrint ? 'is-printing' : ''}`}
      key={animatePrint ? `print-${ch.id}-${idx}` : undefined}
    >
      <div className="wm-page-right-head">
        <span className="wm-page-vertical-k">{ch.chinese}</span>
        <div>
          <span className="wm-page-chap-label">{ch.chapter}</span>
          <h3 className="wm-page-chap-title">{ch.title}</h3>
        </div>
        <span className="wm-page-seal">{ch.seal}</span>
      </div>

      <div className="wm-page-rule" />
      <p className="wm-page-chap-sub">{ch.tagline}</p>

      <div className="wm-page-items">
        {dishes.map((dish, di) => (
          <button
            key={dish.id}
            type="button"
            className="wm-menu-item"
            style={animatePrint ? { '--pdelay': `${0.16 + di * 0.09}s` } : undefined}
            onClick={() => onViewDish(dish)}
          >
            <div className="wm-menu-item-top">
              <span className={`diet-mark ${dish.veg ? '' : 'nonveg'}`} />
              <span className="wm-menu-item-name">{dish.name}</span>
              <span className="wm-menu-leader" />
              <strong className="wm-menu-item-price">{formatINR(dish.price)}</strong>
            </div>
            <p className="wm-menu-item-desc">{dish.shortDesc}</p>
          </button>
        ))}

        {ch.customItems &&
          ch.customItems.map((it, di) => (
            <div
              className="wm-menu-item is-static"
              key={it.name}
              style={animatePrint ? { '--pdelay': `${0.16 + di * 0.09}s` } : undefined}
            >
              <div className="wm-menu-item-top">
                <span className="diet-mark" />
                <span className="wm-menu-item-name">{it.name}</span>
                <span className="wm-menu-leader" />
                <strong className="wm-menu-item-price">{formatINR(it.price)}</strong>
              </div>
              <p className="wm-menu-item-desc">{it.desc}</p>
            </div>
          ))}
      </div>

      <div className="wm-page-legend">
        <span><i className="diet-mark" /> Veg</span>
        <span><i className="diet-mark nonveg" /> Non-veg</span>
        <span>· ₹, taxes extra</span>
      </div>

      <span className="wm-page-folio right">{String(idx * 2 + 1).padStart(2, '0')}</span>
    </div>
  );

  return (
    <section
      id="menu"
      className={`wm-menu-book-section ${spread === 0 ? 'is-closed' : 'is-open'}`}
    >
      <div className="wm-menu-bg-wm" aria-hidden="true">镬</div>

      <div className={`wm-menu-layout ${spread === 0 ? 'is-closed' : 'is-open'}`}>
        {/* Shown on the LEFT of the closed book cover; hidden automatically when the book opens */}
        {spread === 0 && (
          <div className="wm-menu-head">
            <div className="section-eyebrow">THE MENU</div>
            <h2 className="wm-menu-title">
              OPEN THE <span className="text-yellow">BOOK</span>
            </h2>
          </div>
        )}

        <div className={`wm-book-stage ${spread === 0 ? 'is-closed' : 'is-open'}`}>
          {/* Side Page-Turn Arrows (shown when book is open, centered vertically on left & right of menu book) */}
          {spread > 0 && (
            <>
              <button
                type="button"
                className="wm-book-arrow wm-book-side-arrow left"
                onClick={() => goToSpread(spread - 1)}
                aria-label="Previous chapter"
              >
                <ArrowLeft size={18} />
              </button>

              <button
                type="button"
                className="wm-book-arrow wm-book-side-arrow right"
                onClick={() => goToSpread(spread + 1)}
                aria-label="Next chapter"
              >
                <ArrowRight size={18} />
              </button>
            </>
          )}

          {spread === 0 ? (
            <div className="wm-book-cover" onClick={() => goToSpread(1)}>
              <div className="wm-book-cover-frame">
                <span className="wm-book-cover-top">SIGNATURE EDITION</span>
                {!logoError ? (
                  <img
                    src={BRAND.logo}
                    alt={BRAND.name}
                    className="wm-book-cover-logo"
                    onError={() => setLogoError(true)}
                  />
                ) : (
                  <span className="wm-book-cover-mark">镬</span>
                )}
                <h3 className="wm-book-cover-title">{BRAND.name}</h3>
                <p className="wm-book-cover-sub">DUM BIRYANI · INDO-CHINESE · BAR</p>
                <button
                  type="button"
                  className="btn-gold wm-book-open-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    goToSpread(1);
                  }}
                >
                  OPEN THE MENU <ArrowRight size={14} />
                </button>
              </div>
            </div>
          ) : (
            <div className="wm-book-spread wm-book-3d-wrap">
              {/* Base left page (incoming when turning prev) */}
              {renderLeftPage(
                turn && turn.dir === 'prev' && nextChapter ? nextChapter : chapter,
                turn && turn.dir === 'prev' ? turn.to : spread
              )}

              <div className="wm-book-spine" aria-hidden="true" />

              {/* Base right page — prints dish names onto paper on arrival! */}
              {renderRightPage(
                turn && turn.dir === 'next' && nextChapter ? nextChapter : chapter,
                turn && turn.dir === 'next' ? nextDishes : chapterDishes,
                turn && turn.dir === 'next' ? turn.to : spread,
                true
              )}

              {/* TRUE 3D TURNING PAPER LEAF (front = outgoing, back = incoming, peels around center spine!) */}
              {turn && nextChapter && (
                <div
                  key={turn.key}
                  className={`wm-turn-leaf ${turn.dir === 'next' ? 'flip-next' : 'flip-prev'}`}
                  aria-hidden="true"
                >
                  <div className="wm-turn-face front">
                    {turn.dir === 'next'
                      ? renderRightPage(chapter, chapterDishes, spread)
                      : renderLeftPage(chapter, spread)}
                    <span className="wm-turn-shade" />
                  </div>
                  <div className="wm-turn-face back">
                    {turn.dir === 'next'
                      ? renderLeftPage(nextChapter, turn.to)
                      : renderRightPage(nextChapter, nextDishes, turn.to)}
                    <span className="wm-turn-shade back" />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Chapter Navigation Bar (chips only — page turn arrows sit on the sides of the book) */}
      <div className="wm-book-controls">
        <div className="wm-book-chips" role="tablist" aria-label="Menu chapters">
          {SPREADS.map((sp, i) => (
            <button
              key={sp.id}
              type="button"
              role="tab"
              aria-selected={spread === i}
              className={`wm-book-chip ${spread === i ? 'is-active' : ''}`}
              onClick={() => goToSpread(i)}
            >
              {sp.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
