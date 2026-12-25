import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { assetUrl } from '../data/restaurantData';

export default function FireAndSteam() {
  const [split, setSplit] = useState(50);
  const frameRef = useRef(null);
  const fireVideoRef = useRef(null);

  // Lazy load & play/pause the Fire station video when visible
  useEffect(() => {
    const video = fireVideoRef.current;
    const frame = frameRef.current;
    if (!video || !frame) return;
    let loaded = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!loaded) {
            video.src = assetUrl('images/kitchen-fire.mp4');
            loaded = true;
          }
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { rootMargin: '400px 0px', threshold: 0.08 }
    );
    io.observe(frame);
    return () => io.disconnect();
  }, []);

  // Pure automatic full-width sweep across the complete image (0% -> 100% -> 0%), never manual
  useEffect(() => {
    let t = 0;
    let last = performance.now();
    let raf;
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt * 0.72;
      setSplit(50 + Math.sin(t) * 50);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <section className="wm-fire-steam">
      {/* Giant outlined background marquee */}
      <div className="wm-fs-marquee top" aria-hidden="true">
        <div className="wm-fs-marquee-track">
          <span>FIRE &amp; STEAM · WOK HEI · DUM BIRYANI ·&nbsp;</span>
          <span>FIRE &amp; STEAM · WOK HEI · DUM BIRYANI ·&nbsp;</span>
        </div>
      </div>

      <div className="wm-fs-frame" ref={frameRef}>
        {/* Right / Base Layer: STEAM */}
        <div className="wm-fs-layer steam">
          <img src={assetUrl('images/station-steam.jpg')} alt="Dum steam station" loading="lazy" />
          <div className="wm-fs-shade" />
          <div className="wm-steam-puff p1" aria-hidden="true" />
          <div className="wm-steam-puff p2" aria-hidden="true" />
          <div className="wm-fs-label right">
            <span className="wm-fs-num">03</span>
            <strong>STEAM</strong>
            <small>DUM, SLOW &amp; SOFT</small>
          </div>
        </div>

        {/* Left / Clipped Layer: FIRE */}
        <div
          className="wm-fs-layer fire"
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
        >
          <video
            ref={fireVideoRef}
            poster={assetUrl('images/kitchen-fire.jpg')}
            muted
            loop
            playsInline
            preload="none"
            className="wm-fs-video"
            aria-label="Wok fire station video"
          />
          <div className="wm-fs-shade fire-tint" />
          <div className="wm-fs-label left">
            <span className="wm-fs-num">02</span>
            <strong>FIRE</strong>
            <small>WOK HEI AT 400°</small>
          </div>
        </div>

        {/* Automatic full-height glowing sweep divider (0% -> 100% -> 0%, no manual drag handle) */}
        <div className="wm-fs-divider" style={{ left: `${split}%` }} aria-hidden="true" />

        {/* Centered Headline */}
        <div className="wm-fs-center">
          <h2>
            <span>TWO STATIONS.</span>
            <span className="text-yellow">ONE KITCHEN.</span>
          </h2>
          <p>Watch both stations fire up from your table.</p>
          <button
            type="button"
            className="btn-gold"
            onClick={(e) => {
              e.stopPropagation();
              document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            BOOK A RESERVATION <ArrowRight size={14} />
          </button>
        </div>

        {/* Top-Right floating glass card */}
        <div className="wm-fs-float-card" onClick={(e) => e.stopPropagation()}>
          <span className="wm-fs-float-tag">TONIGHT · FROM 6 PM</span>
          <strong>Pre-order your table</strong>
          <button
            type="button"
            className="wm-fs-float-btn"
            onClick={() => document.getElementById('set-table')?.scrollIntoView({ behavior: 'smooth' })}
          >
            SET YOUR TABLE <ArrowRight size={13} />
          </button>
        </div>
      </div>

      <div className="wm-fs-marquee bottom" aria-hidden="true">
        <div className="wm-fs-marquee-track reverse">
          <span>FLAME · MADE TO ORDER · DUM HANDI ·&nbsp;</span>
          <span>FLAME · MADE TO ORDER · DUM HANDI ·&nbsp;</span>
        </div>
      </div>
    </section>
  );
}
