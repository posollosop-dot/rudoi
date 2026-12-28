'use strict';
/* Animated SVG fighters: two fully-drawn athletes (dark kit vs light kit)
 * with a jointed skeleton, anticipation phases and cyclical sparring scenes.
 * Flat premium sports illustration: profile faces, shaped gloves, shorts,
 * muscle volumes. Transparent background; pauses off-screen; honors
 * prefers-reduced-motion. Tap/hover accelerates the scene. */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const GROUND = 184;
  /* base guard stance (local fighter space, facing right, origin at feet) */
  const GUARD = { x: 0, lift: 0, rot: 0, torso: 2, headX: 0, headY: 0,
    aF1: -52, aF2: -66, aR1: -32, aR2: -92,
    lF1: -27, sF: 36, lR1: 19, sR: 17 };
  const KEYS = Object.keys(GUARD);

  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  /* ---------- color helpers: shaded variants + per-fighter gradient defs ---------- */
  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    const adj = c => Math.max(0, Math.min(255, Math.round(f < 0 ? c * (1 + f) : c + (255 - c) * f)));
    const r = adj((n >> 16) & 255), g = adj((n >> 8) & 255), b = adj(n & 255);
    return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
  }
  function grad(parent, id, stops) {
    const defs = el('defs', {}, parent);
    const lg = el('linearGradient', { id, x1: '0', y1: '0', x2: '1', y2: '0.3', gradientUnits: 'objectBoundingBox' }, defs);
    stops.forEach(s => el('stop', { offset: s[0], 'stop-color': s[1], 'stop-opacity': 1 }, lg));
    return 'url(#' + id + ')';
  }

  /* limb segment drawn as a tapered volume along +y from the joint */
  function limb(parent, len, wTop, wBot, fill) {
    const hw1 = wTop / 2, hw2 = wBot / 2;
    return el('path', {
      d: `M${-hw1} 0 C${-hw1 - 1} ${len * 0.35} ${-hw2 - 0.5} ${len * 0.7} ${-hw2} ${len} L${hw2} ${len} C${hw2 + 0.5} ${len * 0.7} ${hw1 + 1} ${len * 0.35} ${hw1} 0 Z`,
      fill, stroke: 'none',
    }, parent);
  }

  function buildGlove(parent, cfg) {
    const g = el('g', { transform: `scale(${cfg.gloveW || 1} 1)` }, parent);
    const fillG = `url(#fg${cfg.gid}glove)`;
    /* wrist cuff + strap + stitching + brand dot */
    el('rect', { x: -6.5, y: 13.5, width: 13.5, height: 8.5, rx: 2.5, fill: cfg.gloveDark }, g);
    el('rect', { x: -6.5, y: 13.5, width: 13.5, height: 2, rx: 1, fill: 'rgba(255,255,255,.22)' }, g);
    el('rect', { x: -6.5, y: 20, width: 13.5, height: 2.2, fill: 'rgba(0,0,0,.28)' }, g);
    el('line', { x1: -5.2, y1: 17.8, x2: 5.8, y2: 17.8, stroke: 'rgba(255,255,255,.35)', 'stroke-width': 1, 'stroke-dasharray': '2 1.6' }, g);
    el('circle', { cx: 3.4, cy: 16.4, r: 1.3, fill: 'rgba(255,255,255,.8)' }, g);
    /* fist volume with knuckle scallops on the striking edge */
    el('path', { d: 'M-7.5 22 C-9.5 28 -8.5 35.5 -4 39 C-4.6 36.8 -4.2 34.8 -3 33.6 C-2.2 36.6 -0.4 38.4 1.8 38 C2.2 40.2 4.6 41.2 7 40 C11 38 12.6 31 10.8 25.4 C9.4 21.4 5 20.4 0 21 C-3.4 21.4 -6.6 20.9 -7.5 22 Z', fill: fillG }, g);
    /* thumb with separationshade */
    el('path', { d: 'M4.6 24 C9.2 25 11.2 29.4 9.6 34.2 C8.2 38 3.8 38.6 2 35.4 C0.4 32.2 1.2 25.4 4.6 24 Z', fill: fillG }, g);
    el('path', { d: 'M4.6 24 C9.2 25 11.2 29.4 9.6 34.2 C8.6 37 5.6 38 3.6 37.2 C6.8 34.6 7.6 29.2 4.6 24 Z', fill: 'rgba(0,0,0,.16)' }, g);
    /* knuckle seams */
    el('path', { d: 'M-3.6 33.8 C-2.8 35.8 -1.6 37.2 -0.2 37.9 M1.4 33.4 C1.9 35.8 3.2 37.4 4.9 38', stroke: 'rgba(0,0,0,.28)', 'stroke-width': 1.1, fill: 'none', 'stroke-linecap': 'round' }, g);
    /* laces: two X crosses */
    el('path', { d: 'M-3.4 23.4 L4.8 24.6 M4.8 23.8 L-3.2 25.2 M-3.2 27.4 L5.2 28.4 M5 27.6 L-3 28.8', stroke: 'rgba(255,255,255,.5)', 'stroke-width': 1.1, fill: 'none', 'stroke-linecap': 'round' }, g);
    /* highlight + base shade */
    el('path', { d: 'M-5 24.5 C-6.2 29 -5.4 34 -2.6 37', stroke: 'rgba(255,255,255,.34)', 'stroke-width': 2, fill: 'none', 'stroke-linecap': 'round' }, g);
    /* scuffs from contact */
    el('path', { d: 'M6.5 30.5 L9 32 M-1 35.5 L1.8 36.8', stroke: 'rgba(0,0,0,.35)', 'stroke-width': 1.2, 'stroke-linecap': 'round', fill: 'none' }, g);
    el('path', { d: 'M-4 15.2 L-1.5 15.6', stroke: 'rgba(0,0,0,.3)', 'stroke-width': 1.1, 'stroke-linecap': 'round', fill: 'none' }, g);
    el('path', { d: 'M-4 39 C0 41.4 5 41.2 8.6 38.6 C6 40.6 -1.4 40.8 -4 39 Z', fill: 'rgba(0,0,0,.22)' }, g);
    return g;
  }

  function buildArm(parent, sx, sy, cfg, dark) {
    const skinF = dark ? `url(#fg${cfg.gid}skinD)` : `url(#fg${cfg.gid}skin)`;
    const upper = el('g', { transform: `translate(${sx} ${sy})` }, parent);
    const inner = el('g', { transform: `scale(${cfg.armW || 1} 1)` }, upper);
    /* deltoid cap */
    el('ellipse', { cx: 0.5, cy: 1.5, rx: 8.2, ry: 7.4, fill: skinF, transform: 'rotate(-18 0.5 1.5)' }, inner);
    /* upper arm with bicep bulge toward the front (+x) */
    el('path', { d: 'M-6 -2 C-7.6 6 -6.8 15 -4.8 24.5 L4.8 24.5 C7 15.5 7.2 6 5.4 -1.2 C2 2 -3 2 -6 -2 Z', fill: skinF }, inner);
    /* bicep highlight + tricep shade */
    el('path', { d: 'M3.6 3.4 C4.6 9 4.4 15.5 3.2 21.5', stroke: 'rgba(255,255,255,.28)', 'stroke-width': 1.8, fill: 'none', 'stroke-linecap': 'round' }, inner);
    el('path', { d: 'M-5.9 1.5 C-6.9 8.5 -6.3 16 -5.1 22.5', stroke: 'rgba(255,170,110,.3)', 'stroke-width': 1.6, fill: 'none', 'stroke-linecap': 'round' }, inner);
    el('path', { d: 'M2.2 -3.4 C4.4 -2 5.8 0.2 6.2 2.8', stroke: 'rgba(255,255,255,.4)', 'stroke-width': 1.6, fill: 'none', 'stroke-linecap': 'round' }, inner);
    el('path', { d: 'M-5.4 3 C-6.2 9 -5.8 16 -4.6 22', stroke: 'rgba(0,0,0,.16)', 'stroke-width': 1.8, fill: 'none', 'stroke-linecap': 'round' }, inner);
    /* rashguard sleeve + cuff band + stitch */
    el('path', { d: 'M-7.2 -2.8 C-8.2 4.5 -7.6 11.5 -6.2 17.6 L6.4 17.6 C7.6 10 7.4 2.6 5.8 -2.4 C1.6 0.8 -3.6 0.8 -7.2 -2.8 Z', fill: `url(#fg${cfg.gid}top)` }, inner);
    el('path', { d: 'M-6.6 8.5 C-3 10.4 2.6 10.4 6.2 8.6', stroke: 'rgba(0,0,0,.22)', 'stroke-width': 1.2, fill: 'none' }, inner);
    el('path', { d: 'M-6.2 17.4 L6.4 17.4 L5.7 21.4 L-5.3 21.4 Z', fill: cfg.topTrim }, inner);
    el('path', { d: 'M-5.6 19.4 L6 19.4', stroke: 'rgba(255,255,255,.25)', 'stroke-width': 1, fill: 'none', 'stroke-dasharray': '2.4 1.8' }, inner);
    const fore = el('g', { transform: 'translate(0 26)' }, inner);
    const foreIn = el('g', { transform: `scale(${cfg.foreW || 1} 1)` }, fore);
    /* forearm: muscle bulge near elbow tapering to wrist */
    el('path', { d: 'M-5.2 -1 C-6.8 5.5 -6.2 12 -4.8 18 L-3.6 24 L3.6 24 C4.8 17 5.6 9 4.8 1.4 C2 4.4 -3 4.4 -5.2 -1 Z', fill: skinF }, foreIn);
    el('path', { d: 'M-5 3.4 C-2 5.4 2.2 5.4 4.7 3.6', stroke: cfg.skinDark, 'stroke-width': 1.3, fill: 'none', opacity: .7 }, foreIn);
    /* extensor highlight + vein */
    el('path', { d: 'M2.8 5 C3.4 10 3 15 2.2 20', stroke: 'rgba(255,255,255,.22)', 'stroke-width': 1.3, fill: 'none' }, foreIn);
    el('path', { d: 'M-1.4 7 C-0.6 10.5 -1.2 14 -0.4 17.5', stroke: cfg.skinDark, 'stroke-width': 0.9, fill: 'none', opacity: .55 }, foreIn);
    /* wrist shade under the cuff */
    el('path', { d: 'M-3.9 19.5 L3.8 19.5 L3.6 24 L-3.6 24 Z', fill: 'rgba(0,0,0,.12)' }, foreIn);
    buildGlove(foreIn, cfg);
    return { upper, fore };
  }

  function buildLeg(parent, hx, hy, cfg, dark) {
    const skinF = dark ? `url(#fg${cfg.gid}skinD)` : `url(#fg${cfg.gid}skin)`;
    const hip = el('g', { transform: `translate(${hx} ${hy})` }, parent);
    const inner = el('g', { transform: `scale(${cfg.legW || 1} 1)` }, hip);
    /* thigh with quadriceps bulge */
    el('path', { d: 'M-8.2 -2 C-10.2 12 -8.6 28 -5.4 43.5 L5.4 43.5 C8.2 28 8.6 12 6 -2.2 C1 2 -4.4 2 -8.2 -2 Z', fill: skinF }, inner);
    el('path', { d: 'M5.2 7 C6.6 19 6.4 31 5.2 42', stroke: 'rgba(0,0,0,.14)', 'stroke-width': 2, fill: 'none' }, inner);
    /* quad sweep highlight + vastus line + hamstring shade */
    el('path', { d: 'M2.4 4 C4.6 14 4.8 26 3.4 37', stroke: 'rgba(255,255,255,.26)', 'stroke-width': 2, fill: 'none', 'stroke-linecap': 'round' }, inner);
    el('path', { d: 'M-7.7 1 C-9.2 13 -8 28 -6 40', stroke: 'rgba(255,170,110,.27)', 'stroke-width': 1.8, fill: 'none', 'stroke-linecap': 'round' }, inner);
    el('path', { d: 'M0.8 5.5 C2.2 9 2.8 13.5 2.6 18', stroke: 'rgba(255,255,255,.34)', 'stroke-width': 1.5, fill: 'none', 'stroke-linecap': 'round' }, inner);
    el('path', { d: 'M-2.4 6 C-3.6 16 -3.2 27 -1.8 37', stroke: cfg.skinDark, 'stroke-width': 1.3, fill: 'none', opacity: .5 }, inner);
    el('path', { d: 'M-7 8 C-8 19 -7.2 31 -5.6 41', stroke: 'rgba(0,0,0,.15)', 'stroke-width': 2, fill: 'none' }, inner);
    const knee = el('g', { transform: 'translate(2 44)' }, inner);
    const kneeIn = el('g', { transform: `scale(${cfg.shinW || 1} 1)` }, knee);
    /* patella */
    el('ellipse', { cx: 1.6, cy: 1.2, rx: 3.6, ry: 3, fill: skinF }, kneeIn);
    el('ellipse', { cx: 2.6, cy: 0.4, rx: 1.8, ry: 1.4, fill: 'rgba(255,255,255,.22)' }, kneeIn);
    /* shin + calf bulge */
    el('path', { d: 'M-5 -1 C-6.8 7 -7 15.5 -5.4 24.5 C-4.6 30.5 -3.9 36 -3.3 41.5 L3.9 41.5 C4.5 32 5.1 22 4.4 12 C3.8 6 2.2 2 -0.4 -1 Z', fill: skinF }, kneeIn);
    el('path', { d: 'M-4.6 5 C-6 11 -5.8 18 -4.4 24', stroke: cfg.skinDark, 'stroke-width': 2.2, fill: 'none', opacity: .55 }, kneeIn);
    /* calf highlight + shin ridge */
    el('path', { d: 'M-2.8 8 C-3.8 14 -3.6 20 -2.6 26', stroke: 'rgba(255,255,255,.24)', 'stroke-width': 1.7, fill: 'none', 'stroke-linecap': 'round' }, kneeIn);
    el('path', { d: 'M-5.2 6 C-6.2 13 -5.8 21 -4.8 28', stroke: 'rgba(255,170,110,.26)', 'stroke-width': 1.4, fill: 'none', 'stroke-linecap': 'round' }, kneeIn);
    el('path', { d: 'M3.2 3 C3.8 12 3.6 24 3.1 34', stroke: cfg.skinDark, 'stroke-width': 1.1, fill: 'none', opacity: .45 }, kneeIn);
    /* bare foot: heel, arch, toes, ankle bones */
    el('path', { d: 'M-3.3 41 L3.9 41 C4.3 44 4.6 45.4 6.6 46.2 C9.4 47.3 10.4 48.6 9.9 50 C9.5 51.2 7.9 51.6 5.9 51.6 L-2.5 51.4 C-3.7 51.4 -4.1 50.4 -3.9 49 C-3.6 46.4 -3.4 43.6 -3.3 41 Z', fill: skinF }, kneeIn);
    el('circle', { cx: -3.2, cy: 41.2, r: 1.7, fill: skinF }, kneeIn);
    el('circle', { cx: 3.8, cy: 41.6, r: 1.5, fill: skinF }, kneeIn);
    el('path', { d: 'M6.4 47.4 C8.2 48.2 9.4 49.2 9.3 50.2', stroke: cfg.skinDark, 'stroke-width': 1.2, fill: 'none', opacity: .8 }, kneeIn);
    /* toe separations + arch shade */
    el('path', { d: 'M7.6 48.6 C8.4 49.4 8.8 50.2 8.7 51 M5.6 49.4 C6.2 50.2 6.5 50.9 6.4 51.5', stroke: cfg.skinDark, 'stroke-width': 0.9, fill: 'none', opacity: .75 }, kneeIn);
    el('path', { d: 'M-2 50.6 C0 49.8 2.5 49.8 4.6 50.4', stroke: 'rgba(0,0,0,.18)', 'stroke-width': 1.2, fill: 'none' }, kneeIn);
    return { hip, knee };
  }

  function buildHead(parent, cfg) {
    const head = el('g', {}, parent);
    const skinD = cfg.skinDark;
    const skinG = `url(#fg${cfg.gid}skin)`;
    /* neck flowing into trapezius */
    el('path', { d: 'M-4.5 -147 L7 -147.5 L10.5 -135 C4 -131 -4.5 -131.5 -9.5 -135.5 Z', fill: skinD }, head);
    el('path', { d: 'M9.6 -146 L10.5 -135 C7.4 -133.4 3.4 -132.8 0 -133.2 C3.4 -137 6.8 -141.6 9.6 -146 Z', fill: 'rgba(0,0,0,.14)' }, head);
    /* sternocleidomastoid tension lines (clenched, straining neck) */
    el('path', { d: 'M5.8 -145.5 C3 -141.8 -0.4 -138.4 -4.2 -136.2', stroke: skinD, 'stroke-width': 1.2, fill: 'none', opacity: .65 }, head);
    el('path', { d: 'M-2.6 -146.8 C-0.8 -143.2 1.2 -139.8 3.4 -137.2', stroke: 'rgba(255,255,255,.18)', 'stroke-width': 1.1, fill: 'none' }, head);
    const wrap = el('g', { transform: `translate(0 -150) scale(${(cfg.headW || 1) / (cfg.torsoW || 1)} ${cfg.headH || 1}) translate(0 150)` }, head);
    /* skull profile: forehead, brow notch, nose, lips, chin, jaw */
    el('path', {
      d: 'M-8.5 -150 C-10 -161 -4 -170.5 4.5 -170.5 C10.5 -170.5 14.5 -166.5 15.5 -160.5 L18 -154.5 L15 -152 L16.8 -148.6 C16.4 -147 15.2 -146 13.6 -145.6 C15.2 -143.4 14.6 -140.8 12 -139.6 C8.4 -138 2.4 -138.4 -1.8 -140.8 C-6 -143.2 -7.8 -146.4 -8.5 -150 Z',
      fill: skinG,
    }, wrap);
    /* under-jaw + cheek shading + cheekbone light */
    el('path', { d: 'M-1.8 -140.8 C2.4 -138.4 8.4 -138 12 -139.6 C9.2 -136.8 3 -136 -0.8 -137.4 Z', fill: skinD, opacity: .6 }, wrap);
    el('ellipse', { cx: 3.5, cy: -150, rx: 5.2, ry: 6.6, fill: skinD, opacity: .16 }, wrap);
    el('ellipse', { cx: 9, cy: -151.5, rx: 2.6, ry: 3.6, fill: 'rgba(255,255,255,.09)' }, wrap);
    el('ellipse', { cx: -3.5, cy: -156, rx: 4.2, ry: 5.4, fill: skinD, opacity: .07 }, wrap);
    /* masseter bulge: clenched jaw */
    el('ellipse', { cx: 0.8, cy: -146.5, rx: 3.1, ry: 4.3, fill: skinD, opacity: .2, transform: 'rotate(14 0.8 -146.5)' }, wrap);
    /* ear with helix detail */
    el('ellipse', { cx: -1, cy: -154.5, rx: 2.4, ry: 3.1, fill: skinD }, wrap);
    el('path', { d: 'M-1.8 -156 C-0.6 -155.4 -0.4 -153.6 -1.2 -152.4', stroke: skinD, 'stroke-width': 1, fill: 'none' }, wrap);
    el('path', { d: 'M-2.2 -157.4 C-0.4 -157.8 0.4 -156.2 0.2 -154.6', stroke: 'rgba(0,0,0,.2)', 'stroke-width': 0.8, fill: 'none' }, wrap);
    /* facial hair (fighter A) */
    if (cfg.beard) {
      el('path', { d: 'M-6.2 -146.5 C-2.5 -139.4 5.5 -137.4 11.4 -139.3 C12.8 -140 13.2 -141.6 12.4 -143.2 C7.6 -141.4 1.6 -142 -1.8 -144.8 C-3.6 -146.2 -5.2 -146.8 -6.2 -146.5 Z', fill: cfg.hair, opacity: .38 }, wrap);
      el('path', { d: 'M8.8 -145.8 C10.9 -146.8 13.4 -146.6 15 -145.4 L14.8 -144.3 C12.9 -144.9 11 -144.9 9.5 -144.5 Z', fill: cfg.hair, opacity: .65 }, wrap);
    }
    /* hair styles */
    if (cfg.hairStyle === 'crop') {
      el('path', {
        d: 'M-9 -151 C-11 -163.5 -3.5 -172.5 5.5 -172.3 C12.5 -172.1 16.8 -167.2 17.2 -160.4 C14.6 -163.2 11 -164.4 7.2 -164.2 L6.4 -162.3 L4.4 -164.1 L2.8 -162.2 L0.8 -163.9 C-3.4 -162.2 -7.2 -157.4 -9 -151 Z',
        fill: cfg.hair,
      }, wrap);
      el('path', { d: 'M-6 -166 C-3 -168.6 1.5 -169.4 6 -168.4 M-4 -162.8 C-1 -164.6 3 -165.2 7 -164.6', stroke: 'rgba(255,255,255,.13)', 'stroke-width': 1.1, fill: 'none' }, wrap);
      el('path', { d: 'M-9 -151 C-8 -155.5 -5.5 -160 -2 -162 C-4.6 -157.2 -6.2 -153.2 -6.9 -149.6 Z', fill: cfg.hair, opacity: .3 }, wrap);
    } else {
      /* buzz cut: tight cap + temple fade */
      el('path', {
        d: 'M-8.8 -151.5 C-10.2 -162 -3.8 -170.8 4.8 -170.8 C11.2 -170.8 15.8 -166.8 16.8 -161 C11.5 -165.2 4 -166 -2.4 -162.4 C-5.6 -160.6 -8 -156 -8.8 -151.5 Z',
        fill: cfg.hair,
      }, wrap);
      el('path', { d: 'M-8.8 -151.5 C-8 -155.8 -5.4 -160 -2.2 -162.2 C-4.8 -157.4 -6.2 -153.4 -6.8 -149.8 Z', fill: cfg.hair, opacity: .35 }, wrap);
      el('path', { d: 'M-5 -166.5 C-1.5 -168.8 3.5 -169.2 8 -167.8', stroke: 'rgba(255,255,255,.1)', 'stroke-width': 1.1, fill: 'none' }, wrap);
    }
    /* focused eye: almond + catchlight + brow + lid lines */
    el('path', { d: 'M10 -156.8 C11.4 -158.1 13.3 -158.1 14.5 -156.8 C13.3 -155.5 11.4 -155.5 10 -156.8 Z', fill: '#14161a' }, wrap);
    el('circle', { cx: 12.7, cy: -156.9, r: 0.75, fill: 'rgba(255,255,255,.9)' }, wrap);
    el('path', { d: 'M8.8 -160.5 L14.1 -158.2', stroke: cfg.hair, 'stroke-width': cfg.browW || 2, 'stroke-linecap': 'round', fill: 'none' }, wrap);
    el('path', { d: 'M9.8 -157.6 C11.4 -158.6 13.4 -158.6 14.8 -157.4', stroke: 'rgba(0,0,0,.35)', 'stroke-width': .9, fill: 'none' }, wrap);
    /* furrowed glabella + temple sweat bead */
    el('path', { d: 'M12.9 -158.9 L12.4 -155.9', stroke: skinD, 'stroke-width': 1.1, fill: 'none', opacity: .6 }, wrap);
    el('circle', { cx: 5.6, cy: -164.2, r: 1.05, fill: 'rgba(255,255,255,.65)' }, wrap);
    el('path', { d: 'M5.6 -163.2 C5.8 -161.8 5.7 -160.6 5.3 -159.5', stroke: 'rgba(255,255,255,.4)', 'stroke-width': 0.9, fill: 'none' }, wrap);
    el('path', { d: 'M10.4 -155.2 C11.8 -154.4 13.2 -154.4 14.2 -155', stroke: 'rgba(0,0,0,.18)', 'stroke-width': .8, fill: 'none' }, wrap);
    /* nose wing, nostril, bridge light */
    el('ellipse', { cx: 14.9, cy: -148.7, rx: 1.5, ry: 2.3, fill: skinD, opacity: .35, transform: 'rotate(-18 14.9 -148.7)' }, wrap);
    el('circle', { cx: 15.1, cy: -147.5, r: 0.8, fill: 'rgba(0,0,0,.4)' }, wrap);
    el('path', { d: 'M13.9 -152.6 C14.6 -150.8 14.4 -149.4 13.8 -148.2', stroke: 'rgba(255,255,255,.22)', 'stroke-width': 1, fill: 'none' }, wrap);
    /* clenched teeth behind a mouthguard + lower-lip light + chin crease */
    el('path', { d: 'M11.7 -143.3 L15 -143.5 L14.8 -141.8 L12 -141.6 Z', fill: 'rgba(238,244,247,.95)' }, wrap);
    el('path', { d: 'M12.9 -143.3 L12.9 -141.7 M13.9 -143.4 L13.9 -141.8', stroke: 'rgba(90,100,110,.55)', 'stroke-width': 0.7, fill: 'none' }, wrap);
    el('path', { d: 'M11.6 -143 C12.9 -142.4 14.2 -142.6 15.1 -143.2', stroke: skinD, 'stroke-width': 1.1, fill: 'none' }, wrap);
    el('path', { d: 'M12.2 -141.9 C13.2 -141.4 14.3 -141.5 15 -141.9', stroke: 'rgba(255,255,255,.25)', 'stroke-width': 0.9, fill: 'none' }, wrap);
    el('path', { d: 'M9.5 -140.6 C11 -140 12.6 -140 13.9 -140.5', stroke: skinD, 'stroke-width': 0.8, fill: 'none', opacity: .5 }, wrap);
    return head;
  }

  function buildFighter(parent, cfg) {
    const root = el('g', {}, parent);
    /* per-fighter gradient definitions (unique ids via cfg.gid) */
    grad(root, `fg${cfg.gid}skin`, [[0, shade(cfg.skin, -0.2)], [0.45, cfg.skin], [1, shade(cfg.skin, 0.24)]]);
    grad(root, `fg${cfg.gid}skinD`, [[0, shade(cfg.skinDark, 0.14)], [0.5, cfg.skinDark], [1, shade(cfg.skinDark, -0.24)]]);
    grad(root, `fg${cfg.gid}top`, [[0, shade(cfg.top, -0.22)], [0.5, cfg.top], [1, shade(cfg.top, 0.3)]]);
    grad(root, `fg${cfg.gid}shorts`, [[0, shade(cfg.shorts, -0.28)], [0.5, cfg.shorts], [1, shade(cfg.shorts, 0.26)]]);
    grad(root, `fg${cfg.gid}glove`, [[0, shade(cfg.glove, 0.36)], [0.45, cfg.glove], [1, shade(cfg.glove, -0.32)]]);
    const rearLeg = buildLeg(root, -8, -92, cfg, true);
    const frontLeg = buildLeg(root, 7, -92, cfg, false);
    /* fight shorts: waistband, side slit, hem bands, fold creases, drawstring */
    const shortsG = el('g', { transform: `scale(${cfg.torsoW || 1} 1)` }, root);
    const shortsF = `url(#fg${cfg.gid}shorts)`;
    el('path', { d: 'M-16 -101 L16 -101 L20 -64.5 L7 -61.5 L1.5 -80.5 L-2.5 -61.5 L-19 -64.5 Z', fill: shortsF }, shortsG);
    el('path', { d: 'M12.8 -99.5 L16 -99.5 L19.6 -66.5 L15.8 -65.5 Z', fill: cfg.shortsTrim }, shortsG);
    el('path', { d: 'M-16 -99.5 L-12.8 -99.5 L-15.4 -65.5 L-18.8 -66.5 Z', fill: cfg.shortsTrim }, shortsG);
    el('path', { d: 'M-18.6 -68 L-15 -67 L-14.4 -64.4 L-18.4 -65.2 Z M15.8 -65.5 L19.4 -66.4 L19.8 -63.8 L16.2 -62.8 Z', fill: 'rgba(0,0,0,.25)' }, shortsG);
    el('rect', { x: -16, y: -103, width: 32, height: 6, rx: 2.5, fill: cfg.shortsTrim }, shortsG);
    el('path', { d: 'M-7 -84 C-6 -76 -5.4 -69 -4.6 -63.5 M8 -85 C8.6 -77 9 -70 9.4 -64', stroke: 'rgba(255,255,255,.13)', 'stroke-width': 1.6, fill: 'none' }, shortsG);
    /* hem stitching */
    el('path', { d: 'M-18 -67.5 L-14.6 -64.8 M15.6 -68.4 L19.2 -66', stroke: 'rgba(255,255,255,.28)', 'stroke-width': 1, 'stroke-dasharray': '2 1.6', fill: 'none' }, shortsG);
    /* drawstring knot at the front waist */
    el('path', { d: 'M9 -101.5 C10.5 -99.8 10.6 -98.2 9.8 -96.8 M9 -101.5 C11.4 -100.6 12.4 -99.2 12.2 -97.6', stroke: 'rgba(0,0,0,.4)', 'stroke-width': 1.3, fill: 'none', 'stroke-linecap': 'round' }, shortsG);
    el('circle', { cx: 0, cy: -100, r: 1.8, fill: 'rgba(255,255,255,.75)' }, shortsG);
    /* torso group (rotates around hips) */
    const torso = el('g', {}, root);
    const torsoIn = el('g', { transform: `scale(${cfg.torsoW || 1} 1)` }, torso);
    /* athletic torso: chest, lat taper, trapezius into neck */
    el('path', {
      d: 'M-13 -95 C-17 -111 -16 -129 -10.5 -141 C-6.5 -148.5 2 -150.5 9.5 -148 C16 -145.5 19 -138 17.8 -126 C16.8 -112 14.5 -102 12.5 -95 Z',
      fill: `url(#fg${cfg.gid}top)`,
    }, torsoIn);
    /* front chest light + back shade */
    el('path', { d: 'M12.8 -137 C15.4 -125 14.4 -108 12.4 -97.5', stroke: 'rgba(255,255,255,.16)', 'stroke-width': 2.4, fill: 'none' }, torsoIn);
    el('path', { d: 'M-13 -117 C-14.6 -128 -13.6 -137 -11 -143.5', stroke: 'rgba(0,0,0,.22)', 'stroke-width': 3, fill: 'none' }, torsoIn);
    /* cinematic rim light along the back contour */
    el('path', { d: 'M-12.9 -96 C-16.6 -110 -15.9 -127 -10.8 -140', stroke: 'rgba(255,170,110,.38)', 'stroke-width': 1.9, fill: 'none', 'stroke-linecap': 'round' }, torsoIn);
    /* trapezius tension + chest sweat sheen */
    el('path', { d: 'M-8.4 -140 C-4.4 -136.2 0 -134.6 4.4 -134.6', stroke: 'rgba(0,0,0,.2)', 'stroke-width': 1.4, fill: 'none' }, torsoIn);
    el('path', { d: 'M5.4 -135.5 C7.4 -131.5 7.9 -127.5 7.2 -123.5', stroke: 'rgba(255,255,255,.28)', 'stroke-width': 1.8, fill: 'none', 'stroke-linecap': 'round' }, torsoIn);
    /* pec seam, side panel seam, hem line */
    el('path', { d: 'M-9.5 -133.5 C-2.5 -137 6 -137 13.2 -134', stroke: 'rgba(0,0,0,.15)', 'stroke-width': 1.6, fill: 'none' }, torsoIn);
    el('path', { d: 'M-6.5 -128 C-7.4 -116 -6.8 -105 -5.2 -97', stroke: 'rgba(0,0,0,.15)', 'stroke-width': 1.6, fill: 'none' }, torsoIn);
    el('path', { d: 'M-12.6 -99.2 L12.2 -99.2', stroke: 'rgba(0,0,0,.20)', 'stroke-width': 1.6, fill: 'none' }, torsoIn);
    /* faint abdominal hint through the rashguard + oblique */
    el('path', { d: 'M-4 -113 C0 -111.4 5.5 -111.4 9.5 -113 M-2.5 -106.5 C1 -105.2 5 -105.2 8 -106.5', stroke: 'rgba(0,0,0,.09)', 'stroke-width': 1.3, fill: 'none' }, torsoIn);
    el('path', { d: 'M2.8 -118 L2.6 -103', stroke: 'rgba(0,0,0,.10)', 'stroke-width': 1.2, fill: 'none' }, torsoIn);
    el('path', { d: 'M-9 -121 C-7 -114 -6.4 -107 -7 -100.5', stroke: 'rgba(255,255,255,.12)', 'stroke-width': 1.6, fill: 'none' }, torsoIn);
    /* chest accent stripe */
    el('rect', { x: 2, y: -144.5, width: 10, height: 2.8, rx: 1.4, fill: cfg.shortsTrim, opacity: .92 }, torsoIn);
    /* waistband */
    el('rect', { x: -13.5, y: -100.5, width: 27, height: 6, rx: 2, fill: cfg.topTrim }, torsoIn);
    el('path', { d: 'M-12.5 -97.6 L12 -97.6', stroke: 'rgba(255,255,255,.18)', 'stroke-width': 1, 'stroke-dasharray': '2.4 1.8', fill: 'none' }, torsoIn);
    const head = buildHead(torsoIn, cfg);
    const armR = buildArm(torsoIn, -5, -139, cfg, true);
    const armF = buildArm(torsoIn, 11, -137, cfg, false);
    return {
      root, torso, head,
      aF: armF.upper, aF2: armF.fore, aR: armR.upper, aR2: armR.fore,
      lF: frontLeg.hip, sF: frontLeg.knee, lR: rearLeg.hip, sR: rearLeg.knee,
      dir: cfg.dir, baseX: cfg.baseX, scale: cfg.scale || 1,
    };
  }

const CFG_A = { dir: 1, baseX: 112, gid: 'A', scale: 1.05, torsoW: 1.14, armW: 1.16, foreW: 1.2, legW: 1.12, shinW: 1.06, headW: 1.05, headH: 1.0, gloveW: 1.08, hairStyle: 'buzz', beard: true, browW: 2.3, skin: '#d29a6b', skinDark: '#b57e52', hair: '#20160f', top: '#262932', topShade: '#394c5c', topTrim: '#454c5c', shorts: '#17181f', shortsTrim: '#d62431', glove: '#cf2230', gloveDark: '#8f121d', shoe: '#2e313a', guard: { torso: 5, headY: 2, aF1: -58, aF2: -72, aR1: -38, aR2: -100, lF1: -30, sF: 40, lR1: 21, sR: 19 } };
  const CFG_B = { dir: -1, baseX: 224, gid: 'B', scale: 0.95, torsoW: 0.92, armW: 0.94, foreW: 0.95, legW: 0.94, shinW: 0.92, headW: 0.94, headH: 0.99, gloveW: 0.96, hairStyle: 'crop', beard: false, browW: 1.7, skin: '#e9bb95', skinDark: '#cf9c72', hair: '#2b211b', top: '#eceef2', topShade: '#c3c7d1', topTrim: '#9aa0ac', shorts: '#d8dbe1', shortsTrim: '#23252c', glove: '#2b4c9b', gloveDark: '#1d376e', shoe: '#40444e', guard: { torso: -1, headY: -2, aF1: -46, aF2: -60, aR1: -28, aR2: -84, lF1: -23, sF: 31, lR1: 23, sR: 21 } };
  const BASE_A = { ...GUARD, ...(CFG_A.guard || {}) };
  const BASE_B = { ...GUARD, ...(CFG_B.guard || {}) };

  /* ---------- poses (partials over GUARD) ---------- */
  const POSE = {
    guard: {},
    bow: { torso: 34, headY: 7, aF1: -10, aF2: -8, aR1: -6, aR2: -10, lF1: -7, sF: 9, lR1: 9, sR: 9 },
    /* anticipation: crouch + weight shift before an action */
    coil: { x: 7, lift: 5, torso: -6, headY: 4, lF1: -36, sF: 50, lR1: 27, sR: 28, aF1: -58, aF2: -72, aR1: -38, aR2: -98 },
    stepIn: { x: 17, torso: 3, lF1: -40, sF: 30, lR1: 12, sR: 22, aF1: -56, aF2: -68 },
    jabWind: { x: 12, torso: -10, aF1: -66, aF2: -30, aR1: -44, aR2: -104, lF1: -32, sF: 34 },
    jab: { x: 27, rot: 2, torso: -8, aF1: -92, aF2: -4, aR1: -42, aR2: -96, lF1: -38, sF: 24 },
    jabHalf: { x: 15, torso: -4, aF1: -74, aF2: -34, aR1: -40, aR2: -98, lF1: -34, sF: 30 },
    crossWind: { x: 16, torso: -13, aR1: -52, aR2: -52, aF1: -62, aF2: -74, lF1: -34, sF: 36 },
    cross: { x: 30, rot: 5, torso: 12, aF1: -48, aF2: -80, aR1: -98, aR2: -3, lF1: -34, sF: 27 },
    slip: { x: -10, torso: 16, headX: -6, headY: 12, aF1: -42, aF2: -86, lF1: -38, sF: 50, lR1: 28, sR: 28, lift: 4 },
    duck: { x: -6, torso: 24, headY: 16, headX: -3, aF1: -36, aF2: -90, aR1: -28, aR2: -88, lF1: -42, sF: 56, lR1: 32, sR: 34, lift: 6 },
    block: { x: -5, torso: 8, aF1: -22, aF2: -136, aR1: -36, aR2: -96, headX: 5, headY: 4, lF1: -30, sF: 38 },
    blockLow: { x: -7, torso: 12, aF1: -30, aF2: -58, aR1: -24, aR2: -70, headY: 6, lF1: -36, sF: 46, lift: 3 },
    retreat: { x: -21, torso: 8, lF1: -18, sF: 30, lR1: 29, sR: 22 },
    advance: { x: 13, torso: 4, lF1: -34, sF: 32, lR1: 15, sR: 20 },
    frontKickWind: { x: 8, lift: 4, torso: -6, lF1: -52, sF: 64, aF1: -60, aF2: -50, aR1: -44, aR2: -80 },
    frontKick: { x: 19, torso: -3, lF1: -98, sF: -2, aF1: -70, aF2: -32, aR1: -54, aR2: -58 },
    rearKickWind: { x: 8, lift: 5, torso: -12, lR1: -38, sR: 58, aF1: -40, aF2: -44, aR1: -64, aR2: -52, lF1: -22, sF: 30 },
    rearKick: { x: 15, torso: -9, lR1: -96, sR: 1, aF1: -34, aF2: -38, aR1: -74, aR2: -42, lF1: -13, sF: 17 },
    sweepWind: { x: 14, lift: 4, torso: 8, lF1: -30, sF: 52, aF1: -44, aF2: -52, aR1: -52, aR2: -70 },
    sweepA: { x: 27, torso: 18, lF1: -54, sF: 36, aF1: -28, aF2: -28, aR1: -60, aR2: -48, lift: 2 },
    fallen: { rot: -73, x: -32, lift: 2, torso: 6, aF1: -150, aF2: -42, aR1: 44, aR2: -24, lF1: -6, sF: 9, lR1: 15, sR: 11, headY: 4 },
    rising: { rot: -12, x: 10, torso: 24, headY: 9, aF1: -28, aF2: -58, aR1: -22, aR2: -68, lF1: -46, sF: 54, lR1: 30, sR: 34, lift: 6 },
    elbowIn: { x: 17, torso: 13, aF1: -44, aF2: -130, aR1: -54, aR2: -122, lF1: -40, sF: 36 },
    /* MMA: low kick, clinch knee, takedown chain */
    lowKick: { x: 14, rot: -3, torso: -10, lR1: -52, sR: 14, aF1: -42, aF2: -52, aR1: -54, aR2: -64, lF1: -18, sF: 22 },
    knee: { x: 18, torso: 8, lift: 3, lF1: -80, sF: 92, aF1: -32, aF2: -46, aR1: -46, aR2: -66 },
    clinch: { x: 24, torso: 15, headY: 6, aF1: -62, aF2: -98, aR1: -56, aR2: -106, lF1: -34, sF: 40, lR1: 25, sR: 28 },
    shot: { x: 27, lift: 7, torso: 34, headY: 12, headX: -4, aF1: -50, aF2: -112, aR1: -42, aR2: -98, lF1: -52, sF: 66, lR1: 37, sR: 46 },
    drive: { x: 46, torso: 32, headY: 10, aF1: -56, aF2: -120, aR1: -48, aR2: -104, lF1: -40, sF: 50, lR1: 31, sR: 38 },
    topCtrl: { x: 44, torso: 46, headY: 8, aF1: -38, aF2: -88, aR1: -32, aR2: -74, lF1: -48, sF: 64, lR1: 22, sR: 42 },
    sprawl: { x: -14, lift: 2, torso: 27, headY: 8, aF1: -28, aF2: -62, aR1: -24, aR2: -66, lF1: -14, sF: 26, lR1: 36, sR: 32 },
    hook: { x: 26, rot: 6, torso: 14, headY: 5, aF1: -58, aF2: -108, aR1: -40, aR2: -96, lF1: -36, sF: 30, lift: 2 },
    uppercut: { x: 20, lift: 7, torso: -8, headY: 6, aR1: -24, aR2: -58, aF1: -64, aF2: -74, lF1: -44, sF: 58, lR1: 30, sR: 36 },
    midKick: { x: 16, rot: -4, torso: -12, lift: 1, lR1: -86, sR: 10, aF1: -38, aF2: -56, aR1: -52, aR2: -88, lF1: -20, sF: 24 },
    highKick: { x: 24, rot: -8, torso: -18, lift: 2, lR1: -138, sR: 6, aF1: -30, aF2: -64, aR1: -62, aR2: -96, lF1: -16, sF: 20 },
    checkKick: { x: -4, torso: 6, lift: 2, lF1: -34, sF: 76, aF1: -44, aF2: -80, aR1: -34, aR2: -92 },
    pivot: { x: -8, torso: -8, headY: 3, lF1: -46, sF: 28, lR1: 32, sR: 16, aF1: -56, aF2: -70 },
    circle: { x: -16, torso: 4, lF1: -20, sF: 34, lR1: 10, sR: 30 },
    reset: { x: 4, torso: 4, lF1: -30, sF: 38, lR1: 20, sR: 20 },
  };
  function S(A, B, dur, hold, ease) { return { A: POSE[A] || {}, B: POSE[B] || {}, dur: dur || 460, hold: hold || 300, ease: ease || 'io' }; }
  /* Independent scenes with anticipation → action → recovery phases. */
  const SCENARIOS = [
    /* 0 — facing off, bow in, guard */
    [S('bow', 'bow', 800, 550), S('reset', 'reset', 520, 300), S('guard', 'guard', 560, 700)],
    /* 1 — step in, jab, slip */
    [S('advance', 'guard', 480, 180), S('jabWind', 'guard', 320, 90), S('jab', 'slip', 400, 220, 'out'), S('jabHalf', 'duck', 420, 140), S('reset', 'reset', 520, 240), S('guard', 'jab', 400, 220, 'out'), S('guard', 'slip', 420, 160), S('guard', 'guard', 540, 380)],
    /* 2 — combination vs block */
    [S('coil', 'guard', 440, 140), S('jab', 'block', 380, 130, 'out'), S('crossWind', 'block', 300, 80), S('cross', 'slip', 400, 180, 'out'), S('reset', 'elbowIn', 460, 200), S('guard', 'guard', 540, 360)],
    /* 3 — footwork exchange across the platform */
    [S('advance', 'retreat', 620, 160), S('jabHalf', 'blockLow', 380, 150), S('reset', 'cross', 400, 200, 'out'), S('retreat', 'advance', 620, 160), S('blockLow', 'jab', 380, 220, 'out'), S('guard', 'guard', 560, 420)],
    /* 4 — clinch knee, then low kick */
    [S('clinch', 'blockLow', 480, 140), S('knee', 'blockLow', 420, 220, 'out'), S('reset', 'guard', 440, 140), S('coil', 'guard', 400, 110), S('lowKick', 'blockLow', 460, 240, 'out'), S('retreat', 'guard', 520, 340)],
    /* 5 — takedown: level change, sprawl defence, drive, top control, rise, bow */
    [S('coil', 'guard', 440, 120), S('shot', 'sprawl', 500, 170), S('drive', 'fallen', 540, 260, 'in'), S('topCtrl', 'fallen', 560, 720), S('topCtrl', 'rising', 620, 300), S('reset', 'reset', 540, 240), S('guard', 'guard', 560, 300), S('bow', 'bow', 760, 650)],
    /* 6 — full combination: jab-cross-front kick, defender retreats, counter */
    [S('coil', 'guard', 420, 120), S('jab', 'retreat', 380, 130, 'out'), S('cross', 'retreat', 380, 130, 'out'), S('frontKickWind', 'duck', 340, 90), S('frontKick', 'slip', 500, 280, 'out'), S('reset', 'advance', 480, 180), S('guard', 'jab', 400, 240, 'out'), S('guard', 'guard', 560, 460)],
    /* 7 — power strikes: uppercut, mid kick, high kick */
    [S('coil', 'guard', 420, 120), S('uppercut', 'duck', 440, 200, 'out'), S('reset', 'reset', 460, 200), S('midKick', 'blockLow', 480, 220, 'out'), S('highKick', 'slip', 520, 260, 'out'), S('retreat', 'guard', 520, 340)],
    /* 8 — hook vs block, low kick checked */
    [S('coil', 'guard', 400, 110), S('hook', 'block', 440, 220, 'out'), S('reset', 'reset', 460, 180), S('lowKick', 'checkKick', 460, 240, 'out'), S('retreat', 'guard', 520, 340)],
  ];

  const EASE = {
    io: k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2,
    in: k => k * k * k,
    out: k => 1 - Math.pow(1 - k, 3),
  };

  function mergePose(p, base) { const out = { ...(base || GUARD) }; for (const k in p) out[k] = p[k]; return out; }

  let SCENE_UID = 0;

  class FighterScene {
    constructor(svg) {
      this.svg = svg;
      svg.setAttribute('viewBox', '0 0 340 202');
      svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', 'Анимация тренировки ММА: двое бойцов');
      /* cinematic backdrop: soft top light pool, floor glow, light bar */
      const uid = ++SCENE_UID;
      const bdefs = el('defs', {}, svg);
      const rg = el('radialGradient', { id: 'fsSpot' + uid, cx: '50%', cy: '16%', r: '95%' }, bdefs);
      el('stop', { offset: '0%', 'stop-color': '#ffd9c2', 'stop-opacity': .10 }, rg);
      el('stop', { offset: '55%', 'stop-color': '#ff7a5c', 'stop-opacity': .016 }, rg);
      el('stop', { offset: '80%', 'stop-color': '#ff7a5c', 'stop-opacity': 0 }, rg);
      el('stop', { offset: '100%', 'stop-color': '#000000', 'stop-opacity': 0 }, rg);
      el('rect', { x: 0, y: 0, width: 340, height: 202, fill: `url(#fsSpot${uid})` }, svg);
      el('ellipse', { cx: 170, cy: 190, rx: 155, ry: 11, fill: 'rgba(255,84,58,.07)' }, svg);
      el('rect', { x: 30, y: 7, width: 280, height: 3, rx: 1.5, fill: 'rgba(255,196,168,.08)' }, svg);
      /* RED RAGE energy: shared clash glow + per-fighter halos behind the athletes */
      const hg = el('radialGradient', { id: 'fsHalo' + uid, cx: '50%', cy: '50%', r: '50%' }, bdefs);
      el('stop', { offset: '0%', 'stop-color': '#ff3524', 'stop-opacity': .5 }, hg);
      el('stop', { offset: '45%', 'stop-color': '#c81e2b', 'stop-opacity': .27 }, hg);
      el('stop', { offset: '72%', 'stop-color': '#6d0a12', 'stop-opacity': .10 }, hg);
      el('stop', { offset: '100%', 'stop-color': '#6d0a12', 'stop-opacity': 0 }, hg);
      this.glowMid = el('ellipse', { cx: 170, cy: 106, rx: 178, ry: 102, fill: `url(#fsHalo${uid})`, opacity: .3 }, svg);
      this.haloA = el('ellipse', { cx: CFG_A.baseX, cy: GROUND - 72, rx: 60, ry: 86, fill: `url(#fsHalo${uid})`, opacity: .35 }, svg);
      this.haloB = el('ellipse', { cx: CFG_B.baseX, cy: GROUND - 72, rx: 54, ry: 80, fill: `url(#fsHalo${uid})`, opacity: .35 }, svg);
      this.shadowA = el('ellipse', { class: 'shadow', cx: CFG_A.baseX, cy: GROUND + 7, rx: 48, ry: 6 }, svg);
      this.shadowB = el('ellipse', { class: 'shadow', cx: CFG_B.baseX, cy: GROUND + 7, rx: 48, ry: 6 }, svg);
      el('line', { x1: 18, y1: GROUND + 2, x2: 322, y2: GROUND + 2, stroke: 'rgba(255,255,255,.10)', 'stroke-width': 1.5, 'stroke-linecap': 'round' }, svg);
      this.A = buildFighter(svg, CFG_A);
      this.B = buildFighter(svg, CFG_B);
      /* impact burst fx (hidden; fired on strike contact) */
      this.burst = el('g', { opacity: 0 }, svg);
      el('circle', { r: 4, fill: 'none', stroke: 'rgba(255,120,120,.9)', 'stroke-width': 2 }, this.burst);
      for (let bi = 0; bi < 8; bi++) {
        const ba = (bi / 8) * Math.PI * 2 + 0.4, br1 = 6, br2 = 12 + (bi % 3) * 3;
        el('line', { x1: (Math.cos(ba) * br1).toFixed(1), y1: (Math.sin(ba) * br1).toFixed(1), x2: (Math.cos(ba) * br2).toFixed(1), y2: (Math.sin(ba) * br2).toFixed(1), stroke: 'rgba(255,244,244,.95)', 'stroke-width': 2, 'stroke-linecap': 'round' }, this.burst);
      }
      el('circle', { r: 2.4, fill: '#ffffff' }, this.burst);
      this._burstAt = 0; this._burstStart = 0; this._burstDef = null;
      this.curA = { ...BASE_A }; this.curB = { ...BASE_B };
      this.fromA = { ...BASE_A }; this.fromB = { ...BASE_B };
      this.toA = { ...BASE_A }; this.toB = { ...BASE_B };
      this.gx = 0; this.gy = 0; this.gazeTX = 0; this.gazeTY = 0;
      this.scen = 0; this.step = 0; this.phase = 'anim';
      this.time = 0; this.stepStart = -500; this.holdStart = 0;
      this.dur = 700; this.hold = 500; this.ease = EASE.io;
      this.visible = true; this.running = false; this.speedBoostUntil = 0; this.hover = false;
      this._bindTap();
      this.apply(0);
      if (reduced) { this.applyPose(this.A, BASE_A, 0, this.shadowA, 0); this.applyPose(this.B, BASE_B, 0, this.shadowB, 0); }
    }
    _bindTap() {
      const svg = this.svg;
      svg.addEventListener('pointerdown', () => {
        if (reduced) return;
        this.speedBoostUntil = performance.now() + 1900;
        this.scen = (this.scen + 1) % SCENARIOS.length;
        this.step = 0; this.phase = 'anim';
        this.stepStart = this.time - 1;
        this._setupStep();
      });
      svg.addEventListener('pointerenter', () => { this.hover = true; });
      svg.addEventListener('pointerleave', () => { this.hover = false; this.gazeTX = 0; this.gazeTY = 0; });
      svg.addEventListener('pointermove', (e) => {
        const r = svg.getBoundingClientRect();
        if (!r.width || !r.height) return;
        this.gazeTX = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
        this.gazeTY = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      });
    }
    _setupStep() {
      const steps = SCENARIOS[this.scen];
      const st = steps[this.step % steps.length];
      this.toA = mergePose(st.A, BASE_A); this.toB = mergePose(st.B, BASE_B);
      this.fromA = { ...this.curA }; this.fromB = { ...this.curB };
      this.dur = st.dur; this.hold = st.hold; this.ease = EASE[st.ease] || EASE.io;
      const STRIKES = [POSE.jab, POSE.cross, POSE.hook, POSE.uppercut, POSE.lowKick, POSE.midKick, POSE.highKick, POSE.frontKick, POSE.knee, POSE.elbowIn, POSE.rearKick, POSE.sweepA].filter(Boolean);
      const isStrike = STRIKES.indexOf(st.A) >= 0;
      this._burstAt = isStrike ? this.time + this.dur * 0.82 : 0;
      this._burstDef = isStrike ? 'B' : null;
      this.stepStart = this.time; this.phase = 'anim';
    }
    start() { if (reduced || this.running) return; this.running = true; RRF._add(this); }
    stop() { this.running = false; RRF._remove(this); }
    setVisible(v) { this.visible = v; }
    frame(now, dtRaw) {
      if (!this.visible || reduced) return;
      let speed = 1;
      if (now < this.speedBoostUntil) speed = 1.75; else if (this.hover) speed = 1.3;
      this.time += dtRaw * speed;
      if (this.phase === 'anim') {
        const k = Math.min(1, Math.max(0, (this.time - this.stepStart) / this.dur));
        const e = this.ease(k);
        for (const key of KEYS) {
          this.curA[key] = this.fromA[key] + (this.toA[key] - this.fromA[key]) * e;
          this.curB[key] = this.fromB[key] + (this.toB[key] - this.fromB[key]) * e;
        }
        if (k >= 1) { this.phase = 'hold'; this.holdStart = this.time; }
      } else if (this.time - this.holdStart >= this.hold) {
        this.step++;
        const steps = SCENARIOS[this.scen];
        if (this.step >= steps.length) { this.step = 0; this.scen = (this.scen + 1) % SCENARIOS.length; }
        this._setupStep();
      }
      if (this._burstAt && this.time >= this._burstAt) {
        this._burstAt = 0; this._burstStart = this.time; this._flare = 1;
        const bf = this._burstDef === 'A' ? this.A : this.B;
        const bp = this._burstDef === 'A' ? this.curA : this.curB;
        const bsc = bf.scale || 1;
        const btr = Math.abs(bp.torso) * Math.PI / 180;
        const bhx = bf.baseX + bf.dir * bsc * (bp.x + bp.headX + Math.sin(btr) * 52);
        const bhy = GROUND - bsc * (148 * Math.cos(btr) - bp.headY);
        this.burst.setAttribute('transform', `translate(${bhx.toFixed(1)} ${bhy.toFixed(1)})`);
      }
      if (this._burstStart) {
        const bk = (this.time - this._burstStart) / 210;
        if (bk >= 1) { this.burst.setAttribute('opacity', 0); this._burstStart = 0; }
        else this.burst.setAttribute('opacity', (1 - bk).toFixed(2));
      }
      this.gx += (this.gazeTX - this.gx) * 0.08;
      this.gy += (this.gazeTY - this.gy) * 0.08;
      this.apply(this.time);
    }
    apply(t) {
      const bobA = Math.sin(t / 290) * 1.7;
      const bobB = Math.sin(t / 310 + 1.7) * 1.7;
      this.applyPose(this.A, this.curA, bobA, this.shadowA, t);
      this.applyPose(this.B, this.curB, bobB, this.shadowB, t);
      this._rageFx();
    }
    /* RED RAGE: halo intensity follows fighter proximity (clash), pulse at rest,
       flare on strike contact, stretch trails sharp movement direction */
    _rageFx() {
      const A = this.A, B = this.B;
      if (!A || !B || !this.haloA || !this.haloB) return;
      const ax = A._hx !== undefined ? A._hx : A.baseX;
      const bx = B._hx !== undefined ? B._hx : B.baseX;
      const dist = Math.abs(bx - ax);
      const prox = Math.max(0, Math.min(1, (188 - dist) / 82));
      const pulse = 0.5 + 0.5 * Math.sin((this.time || 0) / 950);
      this._flare = (this._flare || 0) * 0.90;
      const inten = 0.30 + 0.10 * pulse + prox * (0.46 + 0.10 * pulse) + this._flare * 0.40;
      const place = (f, halo, baseRx) => {
        const hx = f._hx !== undefined ? f._hx : f.baseX;
        const vx = f._vx || 0;
        const sc = f.scale || 1;
        const stretch = Math.min(0.55, Math.abs(vx) * 0.05);
        halo.setAttribute('cx', (hx + Math.max(-26, Math.min(26, vx * 1.25))).toFixed(1));
        halo.setAttribute('cy', (GROUND - 72 * sc).toFixed(1));
        halo.setAttribute('rx', (baseRx * sc * (1 + stretch)).toFixed(1));
        halo.setAttribute('opacity', Math.min(0.95, inten).toFixed(2));
      };
      place(A, this.haloA, 60);
      place(B, this.haloB, 54);
      if (this.glowMid) {
        this.glowMid.setAttribute('cx', ((ax + bx) / 2).toFixed(1));
        this.glowMid.setAttribute('opacity', (0.20 + prox * 0.36 + pulse * 0.05 + this._flare * 0.30).toFixed(2));
      }
    }
    applyPose(f, p, bob, shadow, t) {
      const sc = f.scale || 1;
      const lift = p.lift + (Math.abs(p.rot) < 3 ? bob : bob * 0.25);
      f.root.setAttribute('transform',
        `translate(${f.baseX} ${GROUND}) scale(${(f.dir * sc).toFixed(3)} ${sc.toFixed(3)}) rotate(${p.rot.toFixed(2)} 0 0) translate(${p.x.toFixed(2)} ${lift.toFixed(2)})`);
      /* breathing: subtle chest rise around the hip pivot */
      const bs = 1 + 0.013 * Math.sin((t || 0) / 620 + (f.dir < 0 ? 1.4 : 0));
      f.torso.setAttribute('transform', `translate(0 -92) scale(1 ${bs.toFixed(4)}) rotate(${p.torso.toFixed(2)}) translate(0 92)`);
      /* gaze follows the pointer (mirrored by facing direction) */
      const gx = (this.gx || 0) * f.dir * 3.1, gy = (this.gy || 0) * 2.1;
      f.head.setAttribute('transform', `translate(${(p.headX + gx).toFixed(2)} ${(p.headY + gy).toFixed(2)})`);
      f.aF.setAttribute('transform', `translate(11 -136) rotate(${p.aF1.toFixed(2)})`);
      f.aF2.setAttribute('transform', `translate(0 26) rotate(${p.aF2.toFixed(2)})`);
      f.aR.setAttribute('transform', `translate(-5 -138) rotate(${p.aR1.toFixed(2)})`);
      f.aR2.setAttribute('transform', `translate(0 26) rotate(${p.aR2.toFixed(2)})`);
      f.lF.setAttribute('transform', `translate(7 -92) rotate(${p.lF1.toFixed(2)})`);
      f.sF.setAttribute('transform', `translate(2 44) rotate(${p.sF.toFixed(2)})`);
      f.lR.setAttribute('transform', `translate(-8 -92) rotate(${p.lR1.toFixed(2)})`);
      f.sR.setAttribute('transform', `translate(2 44) rotate(${p.sR.toFixed(2)})`);
      const r = Math.abs(p.rot) * Math.PI / 180;
      const shift = (f.dir * p.x * Math.cos(r) - f.dir * Math.sin(r) * 46) * sc;
      shadow.setAttribute('cx', (f.baseX + shift).toFixed(1));
      shadow.setAttribute('rx', ((48 + Math.sin(r) * 40) * sc).toFixed(1));
      shadow.setAttribute('opacity', (0.85 - Math.sin(r) * 0.25).toFixed(2));
      f._hx = f.baseX + shift;
      f._vx = f._hx - (f._phx !== undefined ? f._phx : f._hx);
      f._phx = f._hx;
    }
  }

  const RRF = {
    _scenes: new Set(), _raf: 0, _last: 0,
    create(svg) {
      if (!svg) return null;
      return new FighterScene(svg);
    },
    _add(s) {
      this._scenes.add(s);
      if (!this._raf) {
        this._last = performance.now();
        const loop = (now) => {
          const dt = Math.min(80, now - this._last); this._last = now;
          this._scenes.forEach(sc => { try { sc.frame(now, dt); } catch (e) { /* keep loop alive */ } });
          this._raf = requestAnimationFrame(loop);
        };
        this._raf = requestAnimationFrame(loop);
      }
    },
    _remove(s) {
      this._scenes.delete(s);
      if (!this._scenes.size && this._raf) { cancelAnimationFrame(this._raf); this._raf = 0; }
    },
    watchVisibility(scene, targetEl) {
      if (!window.IntersectionObserver) return;
      const io = new IntersectionObserver(entries => {
        entries.forEach(en => scene.setVisible(en.isIntersecting));
      }, { threshold: 0.08 });
      io.observe(targetEl || scene.svg);
      scene._io = io;
    },
  };
  window.RRF = RRF;
})();
