import React, { useEffect, useRef } from 'react';
import { ArrowRight, Star } from 'lucide-react';
import { COMBOS, assetUrl, formatINR } from '../data/restaurantData';

export default function KitchenSection({ onAddCombo }) {
  const canvasRef = useRef(null);
  const bannerRef = useRef(null);
  const videoRef = useRef(null);

  // Lazy load & play/pause wok-fire video only while visible (fast initial load!)
  useEffect(() => {
    const video = videoRef.current;
    const banner = bannerRef.current;
    if (!video || !banner) return;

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
    io.observe(banner);
    return () => io.disconnect();
  }, []);

  // Subtle glowing wok embers using ONE pre-blurred glow sprite (per HOW-WE-MADE.md)
  useEffect(() => {
    const canvas = canvasRef.current;
    const banner = bannerRef.current;
    if (!canvas || !banner) return;
    const ctx = canvas.getContext('2d');
    let rafId;
    let visible = true;

    const sprite = document.createElement('canvas');
    sprite.width = 32;
    sprite.height = 32;
    const sctx = sprite.getContext('2d');
    const grad = sctx.createRadialGradient(16, 16, 1, 16, 16, 15);
    grad.addColorStop(0, 'rgba(255, 214, 92, 0.95)');
    grad.addColorStop(0.45, 'rgba(255, 118, 28, 0.55)');
    grad.addColorStop(1, 'rgba(255, 70, 12, 0)');
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 32, 32);

    const resize = () => {
      canvas.width = banner.clientWidth;
      canvas.height = banner.clientHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    io.observe(banner);

    const particles = Array.from({ length: 28 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vy: 0.4 + Math.random() * 1.1,
      vx: (Math.random() - 0.5) * 0.45,
      size: 10 + Math.random() * 20,
      alpha: 0.25 + Math.random() * 0.55,
    }));

    const loop = () => {
      if (visible) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (const p of particles) {
          p.y -= p.vy;
          p.x += p.vx;
          if (p.y < -30) {
            p.y = canvas.height + 20;
            p.x = Math.random() * canvas.width;
          }
          ctx.globalAlpha = p.alpha;
          ctx.drawImage(sprite, p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        }
        ctx.globalAlpha = 1;
      }
      rafId = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, []);

  const scrollToMenu = () => {
    document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="kitchen" className="wm-kitchen">
      <div className="wm-kitchen-banner" ref={bannerRef}>
        <video
          ref={videoRef}
          className="wm-kitchen-bg-img wm-kitchen-video"
          poster={assetUrl('images/kitchen-fire.jpg')}
          muted
          loop
          playsInline
          preload="none"
          aria-label="Wok Mawa chef tossing wok over live open flame"
        />
        <div className="wm-kitchen-overlay" />
        <canvas ref={canvasRef} className="wm-embers-canvas" aria-hidden="true" />

        <div className="wm-kitchen-copy">
          <div className="wm-kitchen-eyebrow">
            <span className="wm-kitchen-line" />
            <span>THE KITCHEN</span>
          </div>
          <h2 className="wm-kitchen-title">
            CLEAN FLAVOURS, FIERCE FIRE,
            <br />
            <span className="text-yellow">HONEST</span> INGREDIENTS
          </h2>
          <p className="wm-kitchen-desc">
            No clutter, no shortcuts. A seasoned carbon wok, slow charcoal dum, and bold ingredients that speak for themselves — fired fresh on our line.
          </p>
          <button type="button" className="wm-kitchen-btn" onClick={scrollToMenu}>
            <span>SEE THE MENU</span>
            <ArrowRight size={14} />
          </button>
          <div className="wm-kitchen-tag">01 FULL FLAME · LIVE FROM THE LINE</div>
        </div>
      </div>

      {/* 4 Overlapping Combo Cards */}
      <div className="wm-combos-wrap">
        <div className="wm-combos-grid">
          {COMBOS.map((combo) => (
            <article className="wm-combo-card" key={combo.id}>
              <div className="wm-combo-media" style={{ background: combo.bg }}>
                <span className="wm-combo-tag">{combo.tag}</span>
                <img src={combo.image} alt={combo.title} className="wm-combo-img" loading="lazy" />
                <div className="wm-combo-media-bottom">
                  <span className="wm-combo-badge">{combo.badge}</span>
                  <span className="wm-combo-rating">
                    {combo.rating} <Star size={11} fill="#1e1210" stroke="#1e1210" /> · {combo.reviews}
                  </span>
                </div>
              </div>

              <div className="wm-combo-body">
                <h3 className="wm-combo-title">{combo.title}</h3>
                <p className="wm-combo-sub">{combo.subtitle}</p>
                <div className="wm-combo-price-row">
                  <div className="wm-combo-prices">
                    <span className="wm-combo-old">{formatINR(combo.oldPrice)}</span>
                    <strong className="wm-combo-new">{formatINR(combo.price)}</strong>
                  </div>
                  <button
                    type="button"
                    className="wm-combo-save"
                    onClick={() => onAddCombo(combo)}
                    title={`Add combo items & apply coupon ${combo.couponCode}`}
                  >
                    Save {formatINR(combo.save)}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
