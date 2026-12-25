import React, { useCallback, useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import Ticker from './components/Ticker';
import HeroRotatingTable from './components/HeroRotatingTable';
import SetYourOwnTable from './components/SetYourOwnTable';
import KitchenSection from './components/KitchenSection';
import DiningStrips from './components/DiningStrips';
import CocktailReel from './components/CocktailReel';
import OffersSlider from './components/OffersSlider';
import MenuBook from './components/MenuBook';
import FireAndSteam from './components/FireAndSteam';
import BarNights from './components/BarNights';
import BookingSection from './components/BookingSection';
import Footer from './components/Footer';
import DishModal from './components/DishModal';
import SplashScreen from './components/SplashScreen';
import { COMBOS, formatINR, getMaxComboSets } from './data/restaurantData';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [order, setOrder] = useState({});
  const [appliedCoupons, setAppliedCoupons] = useState([]);
  const [activeDish, setActiveDish] = useState(null);
  const [activeSection, setActiveSection] = useState('home');
  const [toast, setToast] = useState('');

  const showToast = useCallback((msg) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  // Scroll-spy for navbar pill highlight
  useEffect(() => {
    const ids = ['home', 'kitchen', 'cocktails', 'menu'];
    const onScroll = () => {
      const y = window.scrollY + 260;
      let current = 'home';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= y) current = id;
      }
      setActiveSection(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Direct single-wheel snap between Hero (#home) and Page 2 (#set-table) so scrolling never stops halfway
  useEffect(() => {
    let snapping = false;
    const onWheel = (e) => {
      if (snapping || activeDish || window.innerWidth <= 900) return;
      // Allow inner scrollable lists (e.g., 4-dish list & ticket) to scroll normally!
      if (e.target.closest('.wm-dish-scroll, .wm-ticket-items')) return;
      const setTableEl = document.getElementById('set-table');
      if (!setTableEl) return;
      const page2Top = setTableEl.offsetTop;
      const y = window.scrollY;

      if (e.deltaY > 18 && y < page2Top - 40) {
        e.preventDefault();
        snapping = true;
        window.scrollTo({ top: page2Top, behavior: 'smooth' });
        setTimeout(() => {
          snapping = false;
        }, 720);
      } else if (e.deltaY < -18 && y > 40 && y <= page2Top + 80) {
        e.preventDefault();
        snapping = true;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setTimeout(() => {
          snapping = false;
        }, 720);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    return () => window.removeEventListener('wheel', onWheel);
  }, [activeDish]);

  const addDish = useCallback((id) => {
    setOrder((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
    showToast('Added to your table');
  }, [showToast]);

  const removeDish = useCallback((id) => {
    setOrder((prev) => {
      const next = { ...prev };
      if (!next[id]) return prev;
      if (next[id] <= 1) delete next[id];
      else next[id] = next[id] - 1;
      // Drop any applied coupon whose combo items are no longer complete in the cart
      setAppliedCoupons((codes) =>
        codes.filter((code) => {
          const combo = COMBOS.find((c) => c.couponCode === code);
          return combo && getMaxComboSets(next, combo) > 0;
        })
      );
      return next;
    });
  }, []);

  const clearOrder = useCallback(() => {
    setOrder({});
    setAppliedCoupons([]);
  }, []);

  const applyCoupon = useCallback(
    (rawCode) => {
      const code = String(rawCode || '').trim().toUpperCase();
      if (!code) return { ok: false, message: 'Enter a coupon code.' };
      const combo = COMBOS.find((c) => c.couponCode === code);
      if (!combo) {
        return { ok: false, message: `Invalid code "${code}".` };
      }
      if (appliedCoupons.includes(code)) {
        return { ok: false, message: `${code} is already applied.` };
      }
      if (getMaxComboSets(order, combo) < 1) {
        return {
          ok: false,
          message: `Add all ${combo.title} items to use ${code}.`,
        };
      }
      setAppliedCoupons((prev) => [...prev, code]);
      showToast(`Coupon ${code} applied · Saved ${formatINR(combo.save)}`);
      return { ok: true, message: `Applied! Saved ${formatINR(combo.save)}` };
    },
    [appliedCoupons, order, showToast]
  );

  const removeCoupon = useCallback(
    (code) => {
      setAppliedCoupons((prev) => prev.filter((c) => c !== code));
      showToast(`Coupon ${code} removed`);
    },
    [showToast]
  );

  const addCombo = useCallback((combo) => {
    setOrder((prev) => {
      const next = { ...prev };
      combo.dishIds.forEach((id) => {
        next[id] = (next[id] || 0) + 1;
      });
      return next;
    });
    setAppliedCoupons((prev) =>
      prev.includes(combo.couponCode) ? prev : [...prev, combo.couponCode]
    );
    showToast(`${combo.title} added · ${combo.couponCode} applied (-${formatINR(combo.save)})`);
    document.getElementById('set-table')?.scrollIntoView({ behavior: 'smooth' });
  }, [showToast]);

  const proceedToBooking = useCallback(() => {
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const cartCount = Object.values(order).reduce((a, b) => a + b, 0);

  return (
    <div className="wm-app">
      {showSplash && <SplashScreen onDone={() => setShowSplash(false)} />}
      <Navbar activeSection={activeSection} cartCount={cartCount} />

      <main>
        <HeroRotatingTable
          splashDone={!showSplash}
          onViewDish={setActiveDish}
          onAddDish={addDish}
        />
        <SetYourOwnTable
          order={order}
          appliedCoupons={appliedCoupons}
          onApplyCoupon={applyCoupon}
          onRemoveCoupon={removeCoupon}
          onAdd={addDish}
          onRemove={removeDish}
          onClear={clearOrder}
          onProceedToBooking={proceedToBooking}
          onViewDish={setActiveDish}
        />
        <KitchenSection onAddCombo={addCombo} />
        <DiningStrips />
        <CocktailReel />
        <OffersSlider />
        <MenuBook onViewDish={setActiveDish} />
        <FireAndSteam />
        <BarNights />
        <BookingSection
          order={order}
          appliedCoupons={appliedCoupons}
          onClearOrder={clearOrder}
        />
      </main>

      <Footer />
      <Ticker fixed />

      <DishModal
        dish={activeDish}
        onClose={() => setActiveDish(null)}
        onAdd={addDish}
      />

      {toast && <div className="wm-toast">{toast}</div>}
    </div>
  );
}
