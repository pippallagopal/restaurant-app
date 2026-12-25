import React, { useEffect, useRef, useState } from 'react';
import { COCKTAILS } from '../data/restaurantData';

const TYPING_WORDS = ['WILDLY', 'SERIOUSLY', 'DELICIOUSLY'];

export default function CocktailReel() {
  const sectionRef = useRef(null);
  const ribbonRef = useRef(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5, active: false });

  const [typedWord, setTypedWord] = useState('WILDLY');

  // Kinetic typing word cycle
  useEffect(() => {
    let wordIdx = 0;
    let charIdx = 0;
    let deleting = false;
    let timer;

    const tick = () => {
      const target = TYPING_WORDS[wordIdx];
      if (!deleting) {
        charIdx++;
        setTypedWord(target.slice(0, charIdx));
        if (charIdx === target.length) {
          deleting = true;
          timer = setTimeout(tick, 1400);
          return;
        }
        timer = setTimeout(tick, 85);
      } else {
        charIdx--;
        setTypedWord(target.slice(0, charIdx));
        if (charIdx === 0) {
          deleting = false;
          wordIdx = (wordIdx + 1) % TYPING_WORDS.length;
          timer = setTimeout(tick, 220);
          return;
        }
        timer = setTimeout(tick, 50);
      }
    };
    timer = setTimeout(tick, 600);
    return () => clearTimeout(timer);
  }, []);

  // Jelly SVG ribbon wavy path reacting to mouse
  useEffect(() => {
    const pathEl = ribbonRef.current;
    if (!pathEl) return;
    let t = 0;
    let raf;
    let visible = true;

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.01 }
    );
    if (sectionRef.current) io.observe(sectionRef.current);

    const draw = () => {
      if (visible) {
        t += 0.032;
        const pts = 16;
        const width = 1600;
        const midY = 58;
        const m = mouseRef.current;
        const dParts = [];
        for (let i = 0; i <= pts; i++) {
          const frac = i / pts;
          const x = frac * width;
          let y = midY + Math.sin(frac * Math.PI * 3 + t) * 14;
          if (m.active) {
            const dist = Math.abs(frac - m.x);
            if (dist < 0.25) {
              const force = Math.cos((dist / 0.25) * (Math.PI / 2));
              y += (m.y - 0.5) * 44 * force;
            }
          }
          dParts.push(i === 0 ? `M ${x.toFixed(1)},${y.toFixed(1)}` : `L ${x.toFixed(1)},${y.toFixed(1)}`);
        }
        pathEl.setAttribute('d', dParts.join(' '));
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  const onRibbonMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseRef.current = {
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
      active: true,
    };
  };

  return (
    <section id="cocktails" className="wm-reel-section" ref={sectionRef}>
      <div className="wm-reel-sticky">
        {/* Interactive Jelly Ribbon */}
        <div
          className="wm-jelly-ribbon"
          onMouseMove={onRibbonMove}
          onMouseLeave={() => {
            mouseRef.current.active = false;
          }}
        >
          <svg viewBox="0 0 1600 116" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <path
                id="wmJellyPath"
                ref={ribbonRef}
                d="M 0,58 L 1600,58"
                fill="none"
              />
            </defs>
            <use
              href="#wmJellyPath"
              stroke="#7F081F"
              strokeWidth="48"
              strokeLinecap="round"
              fill="none"
            />
            <text className="wm-jelly-text" dy="7">
              <textPath href="#wmJellyPath" startOffset="0%">
                <animate
                  attributeName="startOffset"
                  from="0%"
                  to="-50%"
                  dur="20s"
                  repeatCount="indefinite"
                />
                LYCHEE SPRITZ ◆ YUZU SUNSET ◆ NEON SOUR ◆ OOLONG FASHIONED ◆ MANGO CHILLI ◆ CHILLI RITA ◆ LYCHEE SPRITZ ◆ YUZU SUNSET ◆ NEON SOUR ◆ OOLONG FASHIONED ◆ MANGO CHILLI ◆ CHILLI RITA ◆
              </textPath>
            </text>
          </svg>
        </div>

        {/* Kinetic Giant Headline — completely clear above the cards & numbers! */}
        <div className="wm-reel-headline" aria-hidden="true">
          <span className="wm-reel-typed">
            {typedWord}
            <i className="wm-caret" />
          </span>
          <span className="wm-reel-static">DELICIOUS.</span>
        </div>

        {/* Continuous Automatic Horizontal Marquee Cards Track */}
        <div className="wm-reel-viewport">
          <div className="wm-reel-track is-auto-marquee">
            {[...COCKTAILS, ...COCKTAILS].map((c, idx) => (
              <article
                className="wm-reel-card"
                key={`${c.num}-${idx}`}
                style={{ transform: `rotate(${idx % 2 === 0 ? -2 : 2}deg)` }}
              >
                <span className="wm-reel-num">{c.num}</span>
                <div className="wm-reel-card-inner">
                  <img src={c.image} alt={c.name} loading="lazy" />
                  <div className="wm-reel-card-shade" />
                  <div className="wm-reel-card-copy">
                    <h3>{c.name}</h3>
                    <p>{c.desc}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
