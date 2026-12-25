import React, { useEffect, useRef, useState } from 'react';
import { X, Plus, Flame, Box } from 'lucide-react';
import { formatINR } from '../data/restaurantData';

export default function DishModal({ dish, onClose, onAdd }) {
  const [orbitAngle, setOrbitAngle] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const pausedRef = useRef(false);
  const stageRef = useRef(null);

  useEffect(() => {
    if (!dish) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [dish, onClose]);

  // Continuous smooth 3D orbit for ingredients (pauses on hover so user can inspect labels)
  useEffect(() => {
    if (!dish) return;
    let raf;
    let last = performance.now();
    let angle = 0;

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!pausedRef.current) {
        angle += dt * 0.48; // smooth cinematic 3D orbit speed
        setOrbitAngle(angle);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [dish]);

  if (!dish) return null;

  const total = dish.ingredients.length;
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const radiusX = isMobile ? 142 : 255;
  const radiusY = isMobile ? 76 : 112;
  const radiusZ = isMobile ? 105 : 190;

  const onMouseMove = (e) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(1, rect.width);
    const py = (e.clientY - rect.top) / Math.max(1, rect.height);
    setTilt({
      rx: (0.5 - py) * 24,
      ry: (px - 0.5) * 28,
      gx: px * 100,
      gy: py * 100,
    });
  };

  const onMouseLeave = () => {
    pausedRef.current = false;
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  return (
    <div
      className="wm-modal-backdrop"
      style={{ background: dish.heroBg }}
      role="dialog"
      aria-modal="true"
      aria-label={dish.name}
      onClick={onClose}
    >
      <button type="button" className="wm-modal-close" onClick={onClose} aria-label="Close dish view">
        <X size={22} />
      </button>

      <div className="wm-modal-stage" onClick={(e) => e.stopPropagation()}>
        {/* True 3D Interactive Dish & Orbiting Ingredients Stage */}
        <div
          className="wm-modal-orbit wm-3d-scene"
          ref={stageRef}
          onMouseMove={onMouseMove}
          onMouseLeave={onMouseLeave}
          onMouseEnter={() => {
            pausedRef.current = false;
          }}
        >
          <span className="wm-3d-pill">
            <Box size={12} /> 3D VIEW · MOVE MOUSE
          </span>

          <div
            className="wm-3d-rig"
            style={{
              transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
            }}
          >
            {/* Dynamic cast shadow plane behind the floating plate */}
            <span
              className="wm-3d-shadow"
              style={{
                transform: `translate(-50%, -50%) translate3d(${(-tilt.ry * 1.1).toFixed(1)}px, ${(tilt.rx * 0.9 + 26).toFixed(1)}px, -55px)`,
              }}
              aria-hidden="true"
            />

            {/* Tilted 3D orbital track ring */}
            <span className="wm-3d-orbit-ring" aria-hidden="true" />

            {/* Real 3D orbiting ingredient sprites (pass behind & in front of the dish!) */}
            {dish.ingredients.map((ing, i) => {
              const theta = orbitAngle + (i / total) * Math.PI * 2;
              const x = Math.cos(theta) * radiusX;
              const y = Math.sin(theta) * radiusY;
              const z = Math.sin(theta) * radiusZ;
              // Normalize depth 0 (far back) -> 1 (front)
              const depth = (Math.sin(theta) + 1) / 2;
              const scale = 0.62 + depth * 0.56;
              const opacity = 0.48 + depth * 0.52;
              const zIndex = z >= 0 ? 12 : 2;
              const selfTilt = (Math.cos(theta) * 14).toFixed(1);

              return (
                <div
                  key={ing.image}
                  className="wm-ing-3d"
                  style={{
                    zIndex,
                    opacity: opacity.toFixed(2),
                    transform: `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), ${z.toFixed(1)}px) scale(${scale.toFixed(3)}) rotateZ(${selfTilt}deg)`,
                  }}
                  onMouseEnter={() => {
                    pausedRef.current = true;
                  }}
                  onMouseLeave={() => {
                    pausedRef.current = false;
                  }}
                >
                  <div className="wm-ing-img-wrap">
                    <img src={ing.image} alt={ing.label} draggable={false} />
                  </div>
                  <span className="wm-ing-label">{ing.label}</span>
                </div>
              );
            })}

            {/* Center floating 3D plate with dynamic specular highlight */}
            <div className="wm-modal-plate-wrap wm-3d-plate-layer">
              <div className="wm-modal-plate-ring" style={{ borderColor: dish.accent }} />
              <img src={dish.image} alt={dish.name} className="wm-modal-plate" draggable={false} />
              <span
                className="wm-3d-glare"
                style={{
                  background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 58%)`,
                }}
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        <div className="wm-modal-info">
          <div className="wm-modal-meta">
            <span className={`diet-mark light ${dish.veg ? 'is-veg' : ''}`} />
            <span>{dish.category}</span>
            <span className="wm-modal-spice">
              <Flame size={13} /> {dish.spice}
            </span>
          </div>
          <h2 className="wm-modal-title">{dish.name}</h2>
          <p className="wm-modal-desc">{dish.description}</p>
          <div className="wm-modal-actions">
            <span className="wm-modal-price">{formatINR(dish.price)}</span>
            <button
              type="button"
              className="btn-gold"
              onClick={() => {
                onAdd(dish.id);
                onClose();
              }}
            >
              <Plus size={16} strokeWidth={2.8} />
              ADD TO MY TABLE
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
