import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Minus, Plus, Tag, X } from 'lucide-react';
import { CRAVINGS, DISHES, TABLE_TABS, formatINR, getOrderPricing } from '../data/restaurantData';

const MAX_VISIBLE_PLATES = 8;

// Computes collision-free coordinates (%) and plate size (%) with generous linen spacing
function getTableLayout(count) {
  if (count <= 0) return { size: 42, spots: [] };
  if (count === 1) return { size: 46, spots: [{ x: 50, y: 50 }] };
  if (count === 2) {
    return {
      size: 34,
      spots: [
        { x: 30, y: 50 },
        { x: 70, y: 50 },
      ],
    };
  }
  if (count <= 5) {
    const r = count === 3 ? 25 : count === 4 ? 27 : 29;
    const size = count === 3 ? 31 : count === 4 ? 28.5 : 26;
    return {
      size,
      spots: Array.from({ length: count }, (_, i) => {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / count;
        return { x: 50 + Math.cos(a) * r, y: 50 + Math.sin(a) * r };
      }),
    };
  }
  if (count === 6) {
    // 1 center + 5 evenly spaced outer dishes (huge breathing room all around)
    const r = 32;
    return {
      size: 23.5,
      spots: [
        { x: 50, y: 50 },
        ...Array.from({ length: 5 }, (_, i) => {
          const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
          return { x: 50 + Math.cos(a) * r, y: 50 + Math.sin(a) * r };
        }),
      ],
    };
  }
  // 7 or 8 dishes: 1 center + outer ring evenly spaced with clean linen gaps
  const outerCount = count - 1;
  const r = outerCount === 6 ? 33.5 : 34.5;
  const size = outerCount === 6 ? 22 : 20;
  return {
    size,
    spots: [
      { x: 50, y: 50 },
      ...Array.from({ length: outerCount }, (_, i) => {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / outerCount;
        return { x: 50 + Math.cos(a) * r, y: 50 + Math.sin(a) * r };
      }),
    ],
  };
}

export default function SetYourOwnTable({
  order,
  appliedCoupons = [],
  onApplyCoupon,
  onRemoveCoupon,
  onAdd,
  onRemove,
  onClear,
  onProceedToBooking,
  onViewDish,
}) {
  const [activeTab, setActiveTab] = useState('all');
  const [stripVisible, setStripVisible] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState(null);
  const cravingRef = useRef(null);

  useEffect(() => {
    const el = cravingRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setStripVisible(true);
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const filteredDishes = useMemo(() => {
    if (activeTab === 'all') return DISHES;
    if (activeTab === 'spicy') return DISHES.filter((d) => /hot|spicy/i.test(d.spice));
    if (activeTab === 'veg') return DISHES.filter((d) => d.veg);
    if (activeTab === 'prawns') return DISHES.filter((d) => /prawn/i.test(d.name));
    return DISHES.filter((d) => d.tab === activeTab);
  }, [activeTab]);

  const handleCravingClick = (c) => {
    if (c.scrollTo) {
      document.getElementById(c.scrollTo)?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    setActiveTab(c.key);
  };

  const pricing = useMemo(
    () => getOrderPricing(order, appliedCoupons),
    [order, appliedCoupons]
  );

  const {
    entries: orderEntries,
    totalItems,
    subtotal,
    discount,
    finalTotal,
    appliedList,
    eligibleList,
  } = pricing;

  const visibleEntries = orderEntries.slice(0, MAX_VISIBLE_PLATES);
  const tableLayout = useMemo(() => getTableLayout(visibleEntries.length), [visibleEntries.length]);

  const handleCouponSubmit = (e) => {
    e.preventDefault();
    if (!onApplyCoupon) return;
    const res = onApplyCoupon(couponInput);
    setCouponMsg(res);
    if (res.ok) setCouponInput('');
  };

  useEffect(() => {
    if (!couponMsg) return;
    const t = setTimeout(() => setCouponMsg(null), 2800);
    return () => clearTimeout(t);
  }, [couponMsg]);

  return (
    <section id="set-table" className="wm-set-table">
      <div className="wm-set-table-grid">
        {/* Left: Wooden-rimmed Round Linen Table */}
        <div className="wm-table-visual-col">
          <div className="wm-wood-table-outer">
            <div className="wm-wood-table-inner linen-surface">
              {orderEntries.length === 0 ? (
                <div className="wm-table-empty">
                  <span>Tap + on any dish</span>
                  <small>to set your own WOK MAWA table</small>
                </div>
              ) : (
                visibleEntries.map(({ dish, qty }, i) => {
                  const spot = tableLayout.spots[i];
                  return (
                      <button
                      key={dish.id}
                      type="button"
                      className={`wm-placed-plate ${dish.isDrink ? 'is-drink-plate' : ''}`}
                      style={{
                        left: `${spot.x}%`,
                        top: `${spot.y}%`,
                        width: `${tableLayout.size}%`,
                      }}
                      onClick={() => {
                        if (!dish.isDrink) onViewDish(dish);
                      }}
                      title={
                        dish.isDrink
                          ? `${dish.name} (×${qty})`
                          : `${dish.name} (×${qty}) — click to inspect ingredients`
                      }
                    >
                      <img src={dish.image} alt={dish.name} />
                      {qty > 1 && <span className="wm-plate-qty">×{qty}</span>}
                    </button>
                  );
                })
              )}
              {orderEntries.length > MAX_VISIBLE_PLATES && (
                <div className="wm-table-more-badge">
                  +{orderEntries.length - MAX_VISIBLE_PLATES} more
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Center: Heading, Tabs & Dish List */}
        <div className="wm-table-list-col">
          <h2 className="wm-section-title-left">
            SET YOUR OWN
            <br />
            TABLE
          </h2>

          <div className="wm-tab-row" role="tablist" aria-label="Dish categories">
            {TABLE_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.key}
                className={`wm-tab-chip ${activeTab === tab.key ? 'is-active' : ''}`}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="wm-dish-scroll" key={activeTab}>
            {filteredDishes.map((dish) => {
              const qty = order[dish.id] || 0;
              return (
                <div className="wm-dish-row" key={dish.id}>
                  <button
                    type="button"
                    className="wm-dish-thumb-btn"
                    onClick={() => onViewDish(dish)}
                    aria-label={`View ingredients for ${dish.name}`}
                  >
                    <img src={dish.image} alt={dish.name} className="wm-dish-thumb" loading="lazy" />
                    {qty > 0 && <span className="wm-thumb-count">{qty}</span>}
                  </button>

                  <div className="wm-dish-row-info" onClick={() => onViewDish(dish)}>
                    <div className="wm-dish-row-head">
                      <span className="wm-dish-row-name">{dish.name}</span>
                      <span className={`diet-mark ${dish.veg ? '' : 'nonveg'}`} />
                    </div>
                    <p className="wm-dish-row-desc">{dish.shortDesc}</p>
                  </div>

                  <div className="wm-dish-row-right">
                    <span className="wm-dish-row-price">{formatINR(dish.price)}</span>
                    <button
                      type="button"
                      className="wm-qty-plus"
                      onClick={() => onAdd(dish.id)}
                      aria-label={`Add ${dish.name}`}
                    >
                      <Plus size={15} strokeWidth={2.5} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Sticky Scalloped Receipt Ticket */}
        <div className="wm-ticket-col">
          <div className="wm-ticket">
            <div className="wm-ticket-head">
              <div>
                <span className="wm-ticket-count">
                  — {totalItems} {totalItems === 1 ? 'ITEM' : 'ITEMS'}
                </span>
                <h3 className="wm-ticket-title">YOUR TABLE</h3>
              </div>
              {totalItems > 0 && (
                <button type="button" className="wm-ticket-clear" onClick={onClear}>
                  CLEAR TABLE
                </button>
              )}
            </div>

            <div className="wm-ticket-body">
              {orderEntries.length === 0 ? (
                <p className="wm-ticket-empty">
                  Your table is empty. Add your favourite Dum Biryanis, Soups &amp; Wok Starters to pre-order with your booking.
                </p>
              ) : (
                <div className="wm-ticket-items">
                  {orderEntries.map(({ dish, qty }) => (
                    <div className="wm-ticket-line" key={dish.id}>
                      <span className="wm-ticket-item-name">
                        {qty > 1 ? <strong>{qty}× </strong> : null}
                        {dish.name}
                      </span>
                      <div className="wm-ticket-item-right">
                        <span>{formatINR(dish.price * qty)}</span>
                        <button
                          type="button"
                          className="wm-qty-minus"
                          onClick={() => onRemove(dish.id)}
                          aria-label={`Remove one ${dish.name}`}
                        >
                          <Minus size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="wm-ticket-divider" />

              {orderEntries.length > 0 && (
                <div className="wm-coupon-section">
                  {eligibleList.length > 0 && (
                    <div className="wm-coupon-suggest">
                      <Tag size={12} />
                      <span>
                        <strong>{eligibleList[0].code}</strong> · Save{' '}
                        {formatINR(eligibleList[0].combo.save * eligibleList[0].sets)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const res = onApplyCoupon(eligibleList[0].code);
                          setCouponMsg(res);
                        }}
                      >
                        APPLY
                      </button>
                    </div>
                  )}

                  {appliedList.map((item) => (
                    <div className="wm-coupon-applied" key={item.code}>
                      <span className="wm-coupon-applied-label">
                        <Tag size={11} />
                        <strong>{item.code}</strong>
                        {item.sets > 1 ? ` ×${item.sets}` : ''}
                      </span>
                      <span className="wm-coupon-applied-right">
                        <strong>−{formatINR(item.savings)}</strong>
                        <button
                          type="button"
                          onClick={() => onRemoveCoupon(item.code)}
                          aria-label={`Remove coupon ${item.code}`}
                        >
                          <X size={11} />
                        </button>
                      </span>
                    </div>
                  ))}

                  <form className="wm-coupon-form" onSubmit={handleCouponSubmit}>
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="Coupon code (e.g. WOKBOX20)"
                      aria-label="Coupon code"
                    />
                    <button type="submit">APPLY</button>
                  </form>

                  {couponMsg && (
                    <p className={`wm-coupon-msg ${couponMsg.ok ? 'is-ok' : 'is-err'}`}>
                      {couponMsg.message}
                    </p>
                  )}
                </div>
              )}

              {discount > 0 && (
                <div className="wm-ticket-subtotal-row">
                  <span>SUBTOTAL</span>
                  <span className="wm-ticket-subtotal-old">{formatINR(subtotal)}</span>
                </div>
              )}

              <div className="wm-ticket-total-row">
                <span>TOTAL</span>
                <strong>{formatINR(finalTotal)}</strong>
              </div>

              <button
                type="button"
                className="wm-ticket-cta"
                onClick={onProceedToBooking}
              >
                <span>ORDER WITH MY BOOKING</span>
                <span className="wm-ticket-cta-circle">
                  <ArrowRight size={13} strokeWidth={2.6} />
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Browse by Craving horizontal strip with wave float, hover spin & scroll-in animation */}
      <div
        className={`wm-craving-strip ${stripVisible ? 'is-visible' : ''}`}
        ref={cravingRef}
      >
        <div className="wm-craving-label">
          <span>BROWSE BY</span>
          <strong>craving</strong>
        </div>

        <div className="wm-craving-viewport">
          <div className="wm-craving-track wm-craving-marquee" role="tablist" aria-label="Browse by craving">
            {[...CRAVINGS, ...CRAVINGS].map((c, idx) => {
              const isActive = activeTab === c.key;
              return (
                <button
                  key={`${c.key}-${idx}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`wm-craving-item ${isActive ? 'is-active' : ''}`}
                  style={{ '--wdelay': `${(idx % CRAVINGS.length) * 0.25}s` }}
                  onClick={() => handleCravingClick(c)}
                >
                  <span className={`wm-craving-thumb ${c.isRoundPhoto ? 'is-photo' : ''}`}>
                    {isActive && <span className="wm-craving-pulse" aria-hidden="true" />}
                    <img src={c.image} alt={c.label} loading="lazy" />
                  </span>
                  <strong className="wm-craving-name">{c.label}</strong>
                  <small className="wm-craving-sub">{c.sub}</small>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
