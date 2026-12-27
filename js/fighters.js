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

  /* limb segment drawn as a tapered volume along +y from the joint */
  function limb(parent, len, wTop, wBot, fill) {
    const hw1 = wTop / 2, hw2 = wBot / 2;
    return el('path', {
      d: `M${-hw1} 0 C${-hw1 - 1} ${len * 0.35} ${-hw2 - 0.5} ${len * 0.7} ${-hw2} ${len} L${hw2} ${len} C${hw2 + 0.5} ${len * 0.7} ${hw1 + 1} ${len * 0.35} ${hw1} 0 Z`,
      fill, stroke: 'none',
    }, parent);
  }

  function buildGlove(parent, cfg) {
    const g = el('g', {}, parent);
    /* wrist cuff + strap */
    el('rect', { x: -6.5, y: 13.5, width: 13.5, height: 8.5, rx: 2.5, fill: cfg.gloveDark }, g);
    el('rect', { x: -6.5, y: 20, width: 13.5, height: 2.2, fill: 'rgba(0,0,0,.28)' }, g);
    /* fist volume with knuckle scallops on the striking edge */
    el('path', { d: 'M-7.5 22 C-9.5 28 -8.5 35.5 -4 39 C-4.6 36.8 -4.2 34.8 -3 33.6 C-2.2 36.6 -0.4 38.4 1.8 38 C2.2 40.2 4.6 41.2 7 40 C11 38 12.6 31 10.8 25.4 C9.4 21.4 5 20.4 0 21 C-3.4 21.4 -6.6 20.9 -7.5 22 Z', fill: cfg.glove }, g);
    /* thumb */
    el('path', { d: 'M4.6 24 C9.2 25 11.2 29.4 9.6 34.2 C8.2 38 3.8 38.6 2 35.4 C0.4 32.2 1.2 25.4 4.6 24 Z', fill: cfg.glove }, g);
    el('path', { d: 'M4.6 24 C9.2 25 11.2 29.4 9.6 34.2 C8.6 37 5.6 38 3.6 37.2 C6.8 34.6 7.6 29.2 4.6 24 Z', fill: 'rgba(0,0,0,.14)' }, g);
    /* laces */
    el('path', { d: 'M-3.4 23.6 L4.8 24.4 M-3.2 27.4 L5.2 28.2', stroke: 'rgba(255,255,255,.45)', 'stroke-width': 1.2, fill: 'none', 'stroke-linecap': 'round' }, g);
    /* highlight + base shade */
    el('path', { d: 'M-5 24.5 C-6.2 29 -5.4 34 -2.6 37', stroke: 'rgba(255,255,255,.30)', 'stroke-width': 2, fill: 'none', 'stroke-linecap': 'round' }, g);
    el('path', { d: 'M-4 39 C0 41.4 5 41.2 8.6 38.6 C6 40.6 -1.4 40.8 -4 39 Z', fill: 'rgba(0,0,0,.20)' }, g);
    return g;
  }

  function buildArm(parent, sx, sy, cfg, dark) {
    const skin = dark ? cfg.skinDark : cfg.skin;
    const upper = el('g', { transform: `translate(${sx} ${sy})` }, parent);
    /* deltoid cap */
    el('ellipse', { cx: 0.5, cy: 1.5, rx: 8.2, ry: 7.4, fill: skin, transform: 'rotate(-18 0.5 1.5)' }, upper);
    /* upper arm with bicep bulge toward the front (+x) */
    el('path', { d: 'M-6 -2 C-7.6 6 -6.8 15 -4.8 24.5 L4.8 24.5 C7 15.5 7.2 6 5.4 -1.2 C2 2 -3 2 -6 -2 Z', fill: skin }, upper);
    /* rashguard sleeve + cuff band + stitch */
    el('path', { d: 'M-7.2 -2.8 C-8.2 4.5 -7.6 11.5 -6.2 17.6 L6.4 17.6 C7.6 10 7.4 2.6 5.8 -2.4 C1.6 0.8 -3.6 0.8 -7.2 -2.8 Z', fill: cfg.top }, upper);
    el('path', { d: 'M-6.2 17.4 L6.4 17.4 L5.7 21.4 L-5.3 21.4 Z', fill: cfg.topTrim }, upper);
    el('path', { d: 'M-5.6 19.4 L6 19.4', stroke: 'rgba(255,255,255,.22)', 'stroke-width': 1, fill: 'none' }, upper);
    const fore = el('g', { transform: 'translate(0 26)' }, upper);
    /* forearm: muscle bulge near elbow tapering to wrist */
    el('path', { d: 'M-5.2 -1 C-6.8 5.5 -6.2 12 -4.8 18 L-3.6 24 L3.6 24 C4.8 17 5.6 9 4.8 1.4 C2 4.4 -3 4.4 -5.2 -1 Z', fill: skin }, fore);
    el('path', { d: 'M-5 3.4 C-2 5.4 2.2 5.4 4.7 3.6', stroke: cfg.skinDark, 'stroke-width': 1.3, fill: 'none', opacity: .7 }, fore);
    buildGlove(fore, cfg);
    return { upper, fore };
  }

  function buildLeg(parent, hx, hy, cfg, dark) {
    const skin = dark ? cfg.skinDark : cfg.skin;
    const hip = el('g', { transform: `translate(${hx} ${hy})` }, parent);
    /* thigh with quadriceps bulge */
    el('path', { d: 'M-8.2 -2 C-10.2 12 -8.6 28 -5.4 43.5 L5.4 43.5 C8.2 28 8.6 12 6 -2.2 C1 2 -4.4 2 -8.2 -2 Z', fill: skin }, hip);
    el('path', { d: 'M5.2 7 C6.6 19 6.4 31 5.2 42', stroke: 'rgba(0,0,0,.14)', 'stroke-width': 2, fill: 'none' }, hip);
    const knee = el('g', { transform: 'translate(2 44)' }, hip);
    /* shin + calf bulge */
    el('path', { d: 'M-5 -1 C-6.8 7 -7 15.5 -5.4 24.5 C-4.6 30.5 -3.9 36 -3.3 41.5 L3.9 41.5 C4.5 32 5.1 22 4.4 12 C3.8 6 2.2 2 -0.4 -1 Z', fill: skin }, knee);
    el('path', { d: 'M-4.6 5 C-6 11 -5.8 18 -4.4 24', stroke: cfg.skinDark, 'stroke-width': 2.2, fill: 'none', opacity: .55 }, knee);
    /* bare foot: heel, arch, toes */
    el('path', { d: 'M-3.3 41 L3.9 41 C4.3 44 4.6 45.4 6.6 46.2 C9.4 47.3 10.4 48.6 9.9 50 C9.5 51.2 7.9 51.6 5.9 51.6 L-2.5 51.4 C-3.7 51.4 -4.1 50.4 -3.9 49 C-3.6 46.4 -3.4 43.6 -3.3 41 Z', fill: skin }, knee);
    el('path', { d: 'M6.4 47.4 C8.2 48.2 9.4 49.2 9.3 50.2', stroke: cfg.skinDark, 'stroke-width': 1.2, fill: 'none', opacity: .8 }, knee);
    return { hip, knee };
  }

  function buildHead(parent, cfg) {
    const head = el('g', {}, parent);
    const skinD = cfg.skinDark;
    /* neck flowing into trapezius */
    el('path', { d: 'M-4.5 -147 L7 -147.5 L10.5 -135 C4 -131 -4.5 -131.5 -9.5 -135.5 Z', fill: skinD }, head);
    /* skull profile: forehead, brow notch, nose, lips, chin, jaw */
    el('path', {
      d: 'M-8.5 -150 C-10 -161 -4 -170.5 4.5 -170.5 C10.5 -170.5 14.5 -166.5 15.5 -160.5 L18 -154.5 L15 -152 L16.8 -148.6 C16.4 -147 15.2 -146 13.6 -145.6 C15.2 -143.4 14.6 -140.8 12 -139.6 C8.4 -138 2.4 -138.4 -1.8 -140.8 C-6 -143.2 -7.8 -146.4 -8.5 -150 Z',
      fill: cfg.skin,
    }, head);
    /* under-jaw + cheek shading */
    el('path', { d: 'M-1.8 -140.8 C2.4 -138.4 8.4 -138 12 -139.6 C9.2 -136.8 3 -136 -0.8 -137.4 Z', fill: skinD, opacity: .6 }, head);
    el('ellipse', { cx: 3.5, cy: -150, rx: 5.2, ry: 6.6, fill: skinD, opacity: .16 }, head);
    /* ear with inner detail */
    el('ellipse', { cx: -1, cy: -154.5, rx: 2.4, ry: 3.1, fill: skinD }, head);
    el('path', { d: 'M-1.8 -156 C-0.6 -155.4 -0.4 -153.6 -1.2 -152.4', stroke: cfg.skin, 'stroke-width': 1, fill: 'none' }, head);
    /* hair: main cap + temple fade */
    el('path', {
      d: 'M-9 -151 C-10.5 -162.5 -4 -171.5 5 -171.5 C11.5 -171.5 16 -167 17 -160.8 C12 -164.8 4.5 -165.8 -2 -162 C-5.5 -160 -8 -155.5 -9 -151 Z',
      fill: cfg.hair,
    }, head);
    el('path', { d: 'M-9 -151 C-8 -155.5 -5.5 -160 -2 -162 C-4.6 -157.2 -6.2 -153.2 -6.9 -149.6 Z', fill: cfg.hair, opacity: .35 }, head);
    /* focused eye: almond + thick brow + lid line */
    el('path', { d: 'M10 -156.8 C11.4 -158.1 13.3 -158.1 14.5 -156.8 C13.3 -155.5 11.4 -155.5 10 -156.8 Z', fill: '#14161a' }, head);
    el('path', { d: 'M8.4 -160.2 L14.2 -158.6', stroke: cfg.hair, 'stroke-width': 2, 'stroke-linecap': 'round', fill: 'none' }, head);
    el('path', { d: 'M9.8 -157.6 C11.4 -158.6 13.4 -158.6 14.8 -157.4', stroke: 'rgba(0,0,0,.35)', 'stroke-width': .9, fill: 'none' }, head);
    /* nose base + mouth */
    el('path', { d: 'M13.4 -145.6 C14.4 -144.6 14.2 -143.8 13.2 -143.4', stroke: skinD, 'stroke-width': 1, fill: 'none' }, head);
    el('path', { d: 'M11.6 -143 C12.9 -142.4 14.2 -142.6 15.1 -143.2', stroke: skinD, 'stroke-width': 1.1, fill: 'none' }, head);
    return head;
  }

  function buildFighter(parent, cfg) {
    const root = el('g', {}, parent);
    const rearLeg = buildLeg(root, -8, -92, cfg, true);
    const frontLeg = buildLeg(root, 7, -92, cfg, false);
    /* fight shorts: waistband, side slit, hem bands, fold creases */
    el('path', { d: 'M-16 -101 L16 -101 L20 -64.5 L7 -61.5 L1.5 -80.5 L-2.5 -61.5 L-19 -64.5 Z', fill: cfg.shorts }, root);
    el('path', { d: 'M12.8 -99.5 L16 -99.5 L19.6 -66.5 L15.8 -65.5 Z', fill: cfg.shortsTrim }, root);
    el('path', { d: 'M-16 -99.5 L-12.8 -99.5 L-15.4 -65.5 L-18.8 -66.5 Z', fill: cfg.shortsTrim }, root);
    el('path', { d: 'M-18.6 -68 L-15 -67 L-14.4 -64.4 L-18.4 -65.2 Z M15.8 -65.5 L19.4 -66.4 L19.8 -63.8 L16.2 -62.8 Z', fill: 'rgba(0,0,0,.25)' }, root);
    el('rect', { x: -16, y: -103, width: 32, height: 6, rx: 2.5, fill: cfg.shortsTrim }, root);
    el('path', { d: 'M-7 -84 C-6 -76 -5.4 -69 -4.6 -63.5 M8 -85 C8.6 -77 9 -70 9.4 -64', stroke: 'rgba(255,255,255,.13)', 'stroke-width': 1.6, fill: 'none' }, root);
    el('circle', { cx: 0, cy: -100, r: 1.8, fill: 'rgba(255,255,255,.75)' }, root);
    /* torso group (rotates around hips) */
    const torso = el('g', {}, root);
    /* athletic torso: chest, lat taper, trapezius into neck */
    el('path', {
      d: 'M-13 -95 C-17 -111 -16 -129 -10.5 -141 C-6.5 -148.5 2 -150.5 9.5 -148 C16 -145.5 19 -138 17.8 -126 C16.8 -112 14.5 -102 12.5 -95 Z',
      fill: cfg.top,
    }, torso);
    /* front chest light + back shade */
    el('path', { d: 'M12.8 -137 C15.4 -125 14.4 -108 12.4 -97.5', stroke: 'rgba(255,255,255,.16)', 'stroke-width': 2.4, fill: 'none' }, torso);
    el('path', { d: 'M-13 -117 C-14.6 -128 -13.6 -137 -11 -143.5', stroke: 'rgba(0,0,0,.22)', 'stroke-width': 3, fill: 'none' }, torso);
    /* pec seam, side panel seam, hem line */
    el('path', { d: 'M-9.5 -133.5 C-2.5 -137 6 -137 13.2 -134', stroke: 'rgba(0,0,0,.15)', 'stroke-width': 1.6, fill: 'none' }, torso);
    el('path', { d: 'M-6.5 -128 C-7.4 -116 -6.8 -105 -5.2 -97', stroke: 'rgba(0,0,0,.15)', 'stroke-width': 1.6, fill: 'none' }, torso);
    el('path', { d: 'M-12.6 -99.2 L12.2 -99.2', stroke: 'rgba(0,0,0,.20)', 'stroke-width': 1.6, fill: 'none' }, torso);
    /* chest accent stripe */
    el('rect', { x: 2, y: -144.5, width: 10, height: 2.8, rx: 1.4, fill: cfg.shortsTrim, opacity: .92 }, torso);
    /* waistband */
    el('rect', { x: -13.5, y: -100.5, width: 27, height: 6, rx: 2, fill: cfg.topTrim }, torso);
    const head = buildHead(torso, cfg);
    const armR = buildArm(torso, -5, -139, cfg, true);
    const armF = buildArm(torso, 11, -137, cfg, false);
    return {
      root, torso, head,
      aF: armF.upper, aF2: armF.fore, aR: armR.upper, aR2: armR.fore,
      lF: frontLeg.hip, sF: frontLeg.knee, lR: rearLeg.hip, sR: rearLeg.knee,
      dir: cfg.dir, baseX: cfg.baseX,
    };
  }

const CFG_A = { dir: 1, baseX: 112, skin: '#d29a6b', skinDark: '#b57e52', hair: '#20160f', top: '#262932', topShade: '#39404e', topTrim: '#454c5c', shorts: '#17181f', shortsTrim: '#d62431', glove: '#cf2230', gloveDark: '#8f121d', shoe: '#2e313a' };
  const CFG_B = { dir: -1, baseX: 224, skin: '#e9bb95', skinDark: '#cf9c72', hair: '#2b211b', top: '#eceef2', topShade: '#c3c7d1', topTrim: '#9aa0ac', shorts: '#d8dbe1', shortsTrim: '#23252c', glove: '#2b4c9b', gloveDark: '#1d376e', shoe: '#40444e' };

  /* ---------- poses (partials over GUARD) ---------- */
  const POSE = {
    guard: {},
    bow: { torso: 34, headY: 7, aF1: -10, aF2: -8, aR1: -6, aR2: -10, lF1: -7, sF: 9, lR1: 9, sR: 9 },
    /* anticipation: crouch + weight shift before an action */
    coil: { x: 7, lift: 5, torso: -6, headY: 4, lF1: -36, sF: 50, lR1: 27, sR: 28, aF1: -58, aF2: -72, aR1: -38, aR2: -98 },
    stepIn: { x: 17, torso: 3, lF1: -40, sF: 30, lR1: 12, sR: 22, aF1: -56, aF2: -68 },
    jabWind: { x: 12, torso: -10, aF1: -66, aF2: -30, aR1: -44, aR2: -104, lF1: -32, sF: 34 },
    jab: { x: 27, torso: -8, aF1: -92, aF2: -4, aR1: -42, aR2: -96, lF1: -38, sF: 24 },
    jabHalf: { x: 15, torso: -4, aF1: -74, aF2: -34, aR1: -40, aR2: -98, lF1: -34, sF: 30 },
    crossWind: { x: 16, torso: -13, aR1: -52, aR2: -52, aF1: -62, aF2: -74, lF1: -34, sF: 36 },
    cross: { x: 30, torso: 12, aF1: -48, aF2: -80, aR1: -98, aR2: -3, lF1: -34, sF: 27 },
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
    lowKick: { x: 14, torso: -10, lR1: -52, sR: 14, aF1: -42, aF2: -52, aR1: -54, aR2: -64, lF1: -18, sF: 22 },
    knee: { x: 18, torso: 8, lift: 3, lF1: -80, sF: 92, aF1: -32, aF2: -46, aR1: -46, aR2: -66 },
    clinch: { x: 24, torso: 15, headY: 6, aF1: -62, aF2: -98, aR1: -56, aR2: -106, lF1: -34, sF: 40, lR1: 25, sR: 28 },
    shot: { x: 27, lift: 7, torso: 34, headY: 12, headX: -4, aF1: -50, aF2: -112, aR1: -42, aR2: -98, lF1: -52, sF: 66, lR1: 37, sR: 46 },
    drive: { x: 46, torso: 32, headY: 10, aF1: -56, aF2: -120, aR1: -48, aR2: -104, lF1: -40, sF: 50, lR1: 31, sR: 38 },
    topCtrl: { x: 44, torso: 46, headY: 8, aF1: -38, aF2: -88, aR1: -32, aR2: -74, lF1: -48, sF: 64, lR1: 22, sR: 42 },
    sprawl: { x: -14, lift: 2, torso: 27, headY: 8, aF1: -28, aF2: -62, aR1: -24, aR2: -66, lF1: -14, sF: 26, lR1: 36, sR: 32 },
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
  ];

  const EASE = {
    io: k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2,
    in: k => k * k * k,
    out: k => 1 - Math.pow(1 - k, 3),
  };

  function mergePose(p) { const out = { ...GUARD }; for (const k in p) out[k] = p[k]; return out; }

  class FighterScene {
    constructor(svg) {
      this.svg = svg;
      svg.setAttribute('viewBox', '0 0 340 202');
      svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', 'Анимация тренировки ММА: двое бойцов');
      this.shadowA = el('ellipse', { class: 'shadow', cx: CFG_A.baseX, cy: GROUND + 7, rx: 48, ry: 6 }, svg);
      this.shadowB = el('ellipse', { class: 'shadow', cx: CFG_B.baseX, cy: GROUND + 7, rx: 48, ry: 6 }, svg);
      el('line', { x1: 18, y1: GROUND + 2, x2: 322, y2: GROUND + 2, stroke: 'rgba(255,255,255,.10)', 'stroke-width': 1.5, 'stroke-linecap': 'round' }, svg);
      this.A = buildFighter(svg, CFG_A);
      this.B = buildFighter(svg, CFG_B);
      this.curA = { ...GUARD }; this.curB = { ...GUARD };
      this.fromA = { ...GUARD }; this.fromB = { ...GUARD };
      this.toA = { ...GUARD }; this.toB = { ...GUARD };
      this.scen = 0; this.step = 0; this.phase = 'anim';
      this.time = 0; this.stepStart = -500; this.holdStart = 0;
      this.dur = 700; this.hold = 500; this.ease = EASE.io;
      this.visible = true; this.running = false; this.speedBoostUntil = 0; this.hover = false;
      this._bindTap();
      this.apply(0);
      if (reduced) { this.applyPose(this.A, GUARD, 0, this.shadowA); this.applyPose(this.B, GUARD, 0, this.shadowB); }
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
      svg.addEventListener('pointerleave', () => { this.hover = false; });
    }
    _setupStep() {
      const steps = SCENARIOS[this.scen];
      const st = steps[this.step % steps.length];
      this.toA = mergePose(st.A); this.toB = mergePose(st.B);
      this.fromA = { ...this.curA }; this.fromB = { ...this.curB };
      this.dur = st.dur; this.hold = st.hold; this.ease = EASE[st.ease] || EASE.io;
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
      this.apply(this.time);
    }
    apply(t) {
      const bobA = Math.sin(t / 290) * 1.7;
      const bobB = Math.sin(t / 310 + 1.7) * 1.7;
      this.applyPose(this.A, this.curA, bobA, this.shadowA);
      this.applyPose(this.B, this.curB, bobB, this.shadowB);
    }
    applyPose(f, p, bob, shadow) {
      const lift = p.lift + (Math.abs(p.rot) < 3 ? bob : bob * 0.25);
      f.root.setAttribute('transform',
        `translate(${f.baseX} ${GROUND}) scale(${f.dir} 1) rotate(${p.rot.toFixed(2)} 0 0) translate(${p.x.toFixed(2)} ${lift.toFixed(2)})`);
      f.torso.setAttribute('transform', `rotate(${p.torso.toFixed(2)} 0 -92)`);
      f.head.setAttribute('transform', `translate(${p.headX.toFixed(2)} ${p.headY.toFixed(2)})`);
      f.aF.setAttribute('transform', `translate(11 -136) rotate(${p.aF1.toFixed(2)})`);
      f.aF2.setAttribute('transform', `translate(0 26) rotate(${p.aF2.toFixed(2)})`);
      f.aR.setAttribute('transform', `translate(-5 -138) rotate(${p.aR1.toFixed(2)})`);
      f.aR2.setAttribute('transform', `translate(0 26) rotate(${p.aR2.toFixed(2)})`);
      f.lF.setAttribute('transform', `translate(7 -92) rotate(${p.lF1.toFixed(2)})`);
      f.sF.setAttribute('transform', `translate(2 44) rotate(${p.sF.toFixed(2)})`);
      f.lR.setAttribute('transform', `translate(-8 -92) rotate(${p.lR1.toFixed(2)})`);
      f.sR.setAttribute('transform', `translate(2 44) rotate(${p.sR.toFixed(2)})`);
      const r = Math.abs(p.rot) * Math.PI / 180;
      const shift = f.dir * p.x * Math.cos(r) - f.dir * Math.sin(r) * 46;
      shadow.setAttribute('cx', (f.baseX + shift).toFixed(1));
      shadow.setAttribute('rx', (48 + Math.sin(r) * 40).toFixed(1));
      shadow.setAttribute('opacity', (0.85 - Math.sin(r) * 0.25).toFixed(2));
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
