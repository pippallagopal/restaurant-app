import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Minus, Plus, UtensilsCrossed } from 'lucide-react';
import {
  BOOKING_TIMES,
  BRAND,
  SEAT_ZONES,
  formatINR,
  getOrderPricing,
} from '../data/restaurantData';

function getUpcomingDays() {
  const days = [];
  const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const month = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const info = BRAND.hours[d.getDay()];
    days.push({
      id: d.toISOString().slice(0, 10),
      dayLabel: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : weekday[d.getDay()],
      dateLabel: `${d.getDate()} ${month[d.getMonth()]}`,
      closed: Boolean(info?.closed),
    });
  }
  return days;
}

export default function BookingSection({ order, appliedCoupons = [], onClearOrder }) {
  const days = useMemo(getUpcomingDays, []);
  const [selectedDay, setSelectedDay] = useState(days[0].id);
  const [selectedTime, setSelectedTime] = useState(BOOKING_TIMES[3]);
  const [selectedZone, setSelectedZone] = useState(SEAT_ZONES[0].id);
  const [guests, setGuests] = useState(4);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const activeZone = SEAT_ZONES.find((z) => z.id === selectedZone) || SEAT_ZONES[0];
  const activeDay = days.find((d) => d.id === selectedDay) || days[0];

  const pricing = useMemo(
    () => getOrderPricing(order, appliedCoupons),
    [order, appliedCoupons]
  );

  const preOrderTotal = pricing.finalTotal;
  const preOrderCount = pricing.totalItems;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[+\d\s-]{8,}$/.test(phone.trim())) {
      setError('Please enter a valid phone number.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <section id="booking" className="wm-booking">
      <div className="wm-booking-card">
        {/* Left: Form */}
        <form className="wm-booking-form" onSubmit={handleSubmit} noValidate>
          <div className="wm-booking-head">
            <span className="wm-booking-eyebrow">RESERVATIONS</span>
            <h2>
              Book a <span className="text-crimson">table.</span>
            </h2>
          </div>

          {preOrderCount > 0 && (
            <div className="wm-preorder-banner">
              <UtensilsCrossed size={16} />
              <span>
                <strong>Pre-order · {formatINR(preOrderTotal)}</strong> · {preOrderCount}{' '}
                {preOrderCount === 1 ? 'item' : 'items'} attached
                {pricing.discount > 0 && (
                  <>
                    {' '}
                    <em className="wm-preorder-saved">
                      (Saved {formatINR(pricing.discount)} via coupon)
                    </em>
                  </>
                )}
              </span>
              <button type="button" onClick={onClearOrder}>
                Remove
              </button>
            </div>
          )}

          {/* Day chips */}
          <div className="wm-field">
            <label>Choose a day</label>
            <div className="wm-chip-scroll">
              {days.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  disabled={d.closed}
                  className={`wm-date-chip ${selectedDay === d.id ? 'is-active' : ''}`}
                  onClick={() => {
                    setSelectedDay(d.id);
                    setSubmitted(false);
                  }}
                >
                  <strong>{d.dayLabel}</strong>
                  <small>{d.dateLabel}</small>
                </button>
              ))}
            </div>
          </div>

          {/* Time chips */}
          <div className="wm-field">
            <label>Pick a time</label>
            <div className="wm-time-grid">
              {BOOKING_TIMES.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`wm-time-chip ${selectedTime === t ? 'is-active' : ''}`}
                  onClick={() => {
                    setSelectedTime(t);
                    setSubmitted(false);
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Seat zones */}
          <div className="wm-field">
            <label>Where would you like to sit?</label>
            <div className="wm-zone-grid">
              {SEAT_ZONES.map((zone) => (
                <button
                  key={zone.id}
                  type="button"
                  className={`wm-zone-chip ${selectedZone === zone.id ? 'is-active' : ''}`}
                  onClick={() => {
                    setSelectedZone(zone.id);
                    setSubmitted(false);
                  }}
                >
                  <img src={zone.image} alt={zone.label} loading="lazy" />
                  <div className="wm-zone-overlay">
                    <strong>{zone.label}</strong>
                    <small>{zone.desc}</small>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Guests + Contact */}
          <div className="wm-contact-grid">
            <div className="wm-field">
              <label>Guests</label>
              <div className="wm-stepper">
                <button
                  type="button"
                  onClick={() => setGuests((g) => Math.max(1, g - 1))}
                  aria-label="Decrease guests"
                >
                  <Minus size={15} />
                </button>
                <strong>{guests}</strong>
                <button
                  type="button"
                  onClick={() => setGuests((g) => Math.min(20, g + 1))}
                  aria-label="Increase guests"
                >
                  <Plus size={15} />
                </button>
              </div>
            </div>

            <div className="wm-field">
              <label htmlFor="bk-name">Your name</label>
              <input
                id="bk-name"
                type="text"
                placeholder="e.g. Arjun Reddy"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSubmitted(false);
                }}
              />
            </div>

            <div className="wm-field">
              <label htmlFor="bk-phone">Phone</label>
              <input
                id="bk-phone"
                type="tel"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setSubmitted(false);
                }}
              />
            </div>
          </div>

          {error && <p className="wm-form-error">{error}</p>}

          <div className="wm-booking-actions">
            <button type="submit" className="btn-crimson">
              REQUEST MY TABLE <ArrowRight size={14} />
            </button>
            <button
              type="button"
              className="btn-gold"
              onClick={() =>
                document.getElementById('set-table')?.scrollIntoView({ behavior: 'smooth' })
              }
            >
              EDIT PRE-ORDER
            </button>
          </div>
        </form>

        {/* Right: Dynamic Visual Cover + Live Ticket */}
        <div className="wm-booking-visual">
          <img
            src={activeZone.image}
            alt={activeZone.label}
            className="wm-booking-photo"
          />
          <div className="wm-booking-photo-shade" />

          <div className="wm-booking-mobile-title">
            <span>{BRAND.name}</span>
            <h3>{activeZone.label}</h3>
          </div>

          <div className="wm-live-ticket">
            <div className="wm-live-ticket-head">
              <strong>{BRAND.name}</strong>
              <span>TABLE PASS</span>
            </div>

            <div className="wm-live-ticket-rows">
              <div>
                <small>Date</small>
                <strong>{activeDay.dayLabel}, {activeDay.dateLabel}</strong>
              </div>
              <div>
                <small>Time</small>
                <strong>{selectedTime}</strong>
              </div>
              <div>
                <small>Zone</small>
                <strong>{activeZone.label}</strong>
              </div>
              <div>
                <small>Guests</small>
                <strong>{guests} {guests === 1 ? 'Guest' : 'Guests'}</strong>
              </div>
              {name.trim() && (
                <div className="span-2">
                  <small>Reserved for</small>
                  <strong>{name.trim()}</strong>
                </div>
              )}
              {preOrderCount > 0 && (
                <div className="span-2 wm-live-preorder">
                  <small>
                    Pre-order ({preOrderCount} items
                    {pricing.discount > 0 ? ` · −${formatINR(pricing.discount)}` : ''})
                  </small>
                  <strong>{formatINR(preOrderTotal)}</strong>
                </div>
              )}
            </div>

            {submitted ? (
              <div className="wm-ticket-stamp">
                <CheckCircle2 size={18} />
                <span>REQUESTED ✓ · SEE YOU SOON!</span>
              </div>
            ) : (
              <div className="wm-ticket-hint">Updates live as you pick your table</div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
