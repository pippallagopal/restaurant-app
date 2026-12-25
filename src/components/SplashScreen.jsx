import React, { useEffect, useState } from 'react';

const EMBERS = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  left: 25 + ((i * 2.7) % 7),
  drift: ((i % 2 === 0 ? 1 : -1) * (8 + (i % 5) * 6)).toFixed(0),
  delay: (0.7 + ((i * 0.11) % 1.4)).toFixed(2),
  dur: (1.2 + (i % 4) * 0.28).toFixed(2),
  size: 3 + (i % 4) * 1.6,
}));

export default function SplashScreen({ onDone }) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const exitTimer = setTimeout(() => setExiting(true), 3100);
    const doneTimer = setTimeout(() => {
      document.body.style.overflow = '';
      onDone();
    }, 3850);
    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
      document.body.style.overflow = '';
    };
  }, [onDone]);

  const handleSkip = () => {
    if (exiting) return;
    setExiting(true);
    setTimeout(() => {
      document.body.style.overflow = '';
      onDone();
    }, 650);
  };

  return (
    <div
      className={`wm-splash ${exiting ? 'is-exiting' : ''}`}
      onClick={handleSkip}
      role="status"
      aria-label="Loading WOK MAWA"
    >
      <div className="wm-splash-vignette" aria-hidden="true" />

      <div className="wm-splash-lockup">
        <span className="wm-splash-bowl-glow" aria-hidden="true" />

        <div className="wm-splash-embers" aria-hidden="true">
          {EMBERS.map((e) => (
            <span
              key={e.id}
              className="wm-splash-ember"
              style={{
                left: `${e.left}%`,
                width: `${e.size}px`,
                height: `${e.size}px`,
                '--edrift': `${e.drift}px`,
                animationDelay: `${e.delay}s`,
                animationDuration: `${e.dur}s`,
              }}
            />
          ))}
        </div>

        <svg
          className="wm-logo-anim-svg"
          viewBox="0 0 900 320"
          role="img"
          aria-label="WOK MAWA — Asian Food. Indian Attitude."
        >
          <defs>
            <linearGradient id="wmGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF0B8" />
              <stop offset="32%" stopColor="#E6BD6A" />
              <stop offset="64%" stopColor="#C9963F" />
              <stop offset="100%" stopColor="#F5DA8D" />
            </linearGradient>

            <linearGradient id="wmBowlGold" x1="0%" y1="15%" x2="100%" y2="85%">
              <stop offset="0%" stopColor="#FFF3C4" />
              <stop offset="38%" stopColor="#DCAC52" />
              <stop offset="72%" stopColor="#9A6222" />
              <stop offset="100%" stopColor="#F2CE7E" />
            </linearGradient>

            <linearGradient id="wmFlameRed" x1="30%" y1="100%" x2="70%" y2="0%">
              <stop offset="0%" stopColor="#8F0712" />
              <stop offset="45%" stopColor="#E61A10" />
              <stop offset="82%" stopColor="#FF4814" />
              <stop offset="100%" stopColor="#FF8A2B" />
            </linearGradient>

            <filter id="wmFlameGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="7" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* 1. Red Flame erupting from the golden wok bowl */}
          <g className="anim-flame" filter="url(#wmFlameGlow)">
            <path
              d="M256 170 C226 136 226 98 248 76 C240 96 252 106 256 96 C254 68 274 38 292 16 C288 48 308 68 306 102 C306 126 288 148 268 174 Z"
              fill="url(#wmFlameRed)"
            />
            <path
              d="M268 174 C290 148 314 130 326 102 C330 124 320 148 302 168 C294 178 280 182 268 174 Z"
              fill="#FF2E12"
              opacity="0.92"
            />
            <path
              d="M264 162 C248 142 250 118 262 104 C262 120 274 126 278 108 C286 126 280 148 264 162 Z"
              fill="#FF7B24"
              opacity="0.72"
            />
          </g>

          {/* 2. Golden Wok Bowl (forms the "O") */}
          <g className="anim-wok">
            <path
              d="M196 156 C180 200 206 244 250 244 C294 244 322 206 316 166 C310 204 282 230 248 228 C214 226 192 194 204 158 Z"
              fill="url(#wmBowlGold)"
            />
            <path
              d="M190 166 C180 216 212 252 254 250 C296 248 324 212 320 170 C310 206 284 236 248 236 C210 236 186 202 196 166 Z"
              fill="url(#wmGold)"
              opacity="0.95"
            />
            <path
              d="M204 168 C220 188 266 196 306 176 C280 206 224 204 204 168 Z"
              fill="url(#wmBowlGold)"
              opacity="0.7"
            />
          </g>

          {/* 3. Diagonal Golden Chopsticks resting in the wok bowl */}
          <g className="anim-sticks">
            <polygon points="262,202 406,106 412,115 266,207" fill="url(#wmGold)" />
            <polygon points="270,212 418,122 424,132 275,217" fill="url(#wmGold)" />
          </g>

          {/* 4. Letter "W" */}
          <g className="anim-w">
            <path
              d="M36 146 L60 146 L78 208 L98 156 L116 156 L136 208 L154 146 L178 146 L150 238 L128 238 L107 184 L86 238 L64 238 Z"
              fill="url(#wmGold)"
            />
          </g>

          {/* 5. Ghost motion echoes + Letter "K" */}
          <g className="anim-k-ghost ghost-2">
            <path
              d="M332 146 L354 146 L354 186 L392 146 L418 146 L378 190 L422 238 L393 238 L354 195 L354 238 L332 238 Z"
              fill="#FFFFFF"
            />
          </g>
          <g className="anim-k-ghost ghost-1">
            <path
              d="M332 146 L354 146 L354 186 L392 146 L418 146 L378 190 L422 238 L393 238 L354 195 L354 238 L332 238 Z"
              fill="#F2CE7E"
            />
          </g>
          <g className="anim-k">
            <path
              d="M332 146 L354 146 L354 186 L392 146 L418 146 L378 190 L422 238 L393 238 L354 195 L354 238 L332 238 Z"
              fill="url(#wmGold)"
            />
          </g>

          {/* 6. "MAWA" ghost echo + crisp balanced letters with crimson inner triangles */}
          <g className="anim-mawa-ghost">
            <path d="M456 238 L456 146 L478 146 L505 192 L532 146 L554 146 L554 238 L534 238 L534 182 L505 222 L476 182 L476 238 Z" fill="#F5DA8D" />
            <path d="M564 238 L598 146 L616 146 L650 238 L628 238 L607 178 L586 238 Z" fill="#F5DA8D" />
            <path d="M656 146 L678 146 L693 206 L708 156 L724 156 L739 206 L754 146 L776 146 L751 238 L731 238 L716 188 L701 238 L681 238 Z" fill="#F5DA8D" />
            <path d="M780 238 L814 146 L832 146 L866 238 L844 238 L823 178 L802 238 Z" fill="#F5DA8D" />
          </g>
          <g className="anim-mawa">
            {/* M */}
            <path
              d="M456 238 L456 146 L478 146 L505 192 L532 146 L554 146 L554 238 L534 238 L534 182 L505 222 L476 182 L476 238 Z"
              fill="url(#wmGold)"
            />
            {/* A1 with crimson inner triangle */}
            <path
              d="M564 238 L598 146 L616 146 L650 238 L628 238 L607 178 L586 238 Z"
              fill="url(#wmGold)"
            />
            <polygon points="607,204 621,238 593,238" fill="#E31814" className="anim-red-tri" />
            {/* W */}
            <path
              d="M656 146 L678 146 L693 206 L708 156 L724 156 L739 206 L754 146 L776 146 L751 238 L731 238 L716 188 L701 238 L681 238 Z"
              fill="url(#wmGold)"
            />
            {/* A2 with crimson inner triangle */}
            <path
              d="M780 238 L814 146 L832 146 L866 238 L844 238 L823 178 L802 238 Z"
              fill="url(#wmGold)"
            />
            <polygon points="823,204 837,238 809,238" fill="#E31814" className="anim-red-tri" />
          </g>

          {/* 7. Bottom horizontal gold rules & tagline */}
          <line x1="68" y1="278" x2="220" y2="278" stroke="url(#wmGold)" strokeWidth="2.5" className="anim-rule left" />
          <text
            x="450"
            y="285"
            textAnchor="middle"
            fontFamily="'Archivo', 'Plus Jakarta Sans', sans-serif"
            fontWeight="700"
            fontSize="19"
            letterSpacing="4.5"
            fill="url(#wmGold)"
            className="anim-tagline"
          >
            ASIAN FOOD. INDIAN ATTITUDE.
          </text>
          <line x1="680" y1="278" x2="832" y2="278" stroke="url(#wmGold)" strokeWidth="2.5" className="anim-rule right" />
        </svg>
      </div>

      <div className="wm-splash-bottom">
        <span className="wm-splash-status">FIRING UP THE WOK…</span>
        <div className="wm-splash-bar">
          <div className="wm-splash-bar-fill" />
        </div>
        <span className="wm-splash-skip">Tap anywhere to enter</span>
      </div>
    </div>
  );
}
