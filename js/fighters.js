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
    /* cuff */
    el('rect', { x: -6.5, y: 15, width: 14, height: 7, rx: 2.5, fill: cfg.gloveDark }, g);
    /* main fist volume */
    el('path', { d: 'M-8 21 C-11 29 -8 39 1 41 C9 42 14 37 13 29 C12 23 8 19 3 18.5 C-2 18 -6 18 -8 21 Z', fill: cfg.glove }, g);
    /* thumb */
    el('path', { d: 'M6 22 C11 23 13 28 11 33 C9 37 4 37 2 33 C0 29 2 23 6 22 Z', fill: cfg.glove }, g);
    /* lace lines */
    el('path', { d: 'M-3 24 L5 25 M-3 29 L6 30', stroke: 'rgba(255,255,255,.4)', 'stroke-width': 1.3, fill: 'none', 'stroke-linecap': 'round' }, g);
    /* highlight */
    el('path', { d: 'M-5 23 C-6 28 -5 33 -2 36', stroke: 'rgba(255,255,255,.28)', 'stroke-width': 2, fill: 'none', 'stroke-linecap': 'round' }, g);
    return g;
  }

  function buildArm(parent, sx, sy, cfg) {
    const upper = el('g', { transform: `translate(${sx} ${sy})` }, parent);
    /* deltoid volume */
    el('path', { d: 'M-8 3 C-9 -4 -2 -9 4 -8 C10 -7 12 -1 9 5 C5 9 -5 9 -8 3 Z', fill: cfg.skin }, upper);
    limb(upper, 26, 12, 9, cfg.skin);
    /* rashguard sleeve on upper arm */
    el('path', { d: 'M-7 -1 C-8 6 -7 12 -5 17 L6 17 C8 10 8 4 6 -1 C2 1 -3 1 -7 -1 Z', fill: cfg.top }, upper);
    el('path', { d: 'M-5 17 L6 17 L5.5 20 L-4.5 20 Z', fill: cfg.topTrim }, upper);
    const fore = el('g', { transform: 'translate(0 26)' }, upper);
    limb(fore, 23, 9.5, 7.5, cfg.skin);
    buildGlove(fore, cfg);
    return { upper, fore };
  }

  function buildLeg(parent, hx, hy, cfg) {
    const hip = el('g', { transform: `translate(${hx} ${hy})` }, parent);
    limb(hip, 44, 15, 11, cfg.skin);
    const knee = el('g', { transform: 'translate(2 44)' }, hip);
    limb(knee, 42, 10.5, 8, cfg.skin);
    /* foot / shoe */
    el('path', { d: 'M-4 40 L11 41 C14 42 14 46 9 46.5 L-4 46 Z', fill: cfg.shoe }, knee);
    el('path', { d: 'M-4 44 L9 44 L9 46.5 L-4 46 Z', fill: 'rgba(255,255,255,.14)' }, knee);
    return { hip, knee };
  }

  function buildHead(parent, cfg) {
    const head = el('g', {}, parent);
    const skinD = cfg.skinDark;
    /* neck + jaw shadow */
    el('path', { d: 'M-3 -147 L8 -147 L7 -134 L-2 -134 Z', fill: skinD }, head);
    /* skull profile: forehead, nose, lips, chin */
    el('path', {
      d: 'M-8 -151 C-9 -162 -3 -170 5 -170 C11 -170 15 -166 16 -160 L18.5 -154 L15.5 -151.5 L16.5 -148 C16 -146.5 15 -145.5 13.8 -145 C15 -143 14 -140.5 11.5 -139.5 C8 -138 2 -138.5 -2 -141 C-6 -143.5 -7.5 -147 -8 -151 Z',
      fill: cfg.skin,
    }, head);
    /* ear */
    el('circle', { cx: -0.5, cy: -154, r: 2.3, fill: skinD }, head);
    /* hair: swept back cap */
    el('path', {
      d: 'M-8.5 -152 C-10 -163 -4 -171 5 -171 C11 -171 15.5 -167 16.5 -161 C11 -165 3 -165.5 -3 -161.5 C-6 -159.5 -8 -156 -8.5 -152 Z',
      fill: cfg.hair,
    }, head);
    /* eye + brow */
    el('circle', { cx: 11.5, cy: -156.5, r: 1.4, fill: '#16181d' }, head);
    el('path', { d: 'M8.5 -159.5 L13.5 -158.5', stroke: cfg.hair, 'stroke-width': 1.5, 'stroke-linecap': 'round', fill: 'none' }, head);
    return head;
  }

  function buildFighter(parent, cfg) {
    const root = el('g', {}, parent);
    const rearLeg = buildLeg(root, -8, -92, cfg);
    const frontLeg = buildLeg(root, 7, -92, cfg);
    /* fight shorts with side slit and trim stripe */
    el('path', { d: 'M-16 -101 L16 -101 L20 -65 L7 -62 L1.5 -81 L-2.5 -62 L-19 -65 Z', fill: cfg.shorts }, root);
    el('path', { d: 'M12.5 -99 L16 -99 L19.5 -67 L15.5 -66 Z', fill: cfg.shortsTrim }, root);
    el('path', { d: 'M-16 -99 L-12.5 -99 L-15 -66 L-18.5 -67 Z', fill: cfg.shortsTrim }, root);
    el('rect', { x: -13, y: -102, width: 26, height: 5, rx: 2, fill: cfg.shortsTrim }, root);
    /* torso group (rotates around hips) */
    const torso = el('g', {}, root);
    /* back / chest silhouette in profile */
    el('path', {
      d: 'M-12 -96 C-16 -112 -15 -128 -10 -140 C-6 -147 2 -149 9 -147 C15 -145 18 -138 17 -127 C16 -113 14 -103 12 -96 Z',
      fill: cfg.top,
    }, torso);
    /* pec shadow + center seam */
    el('path', { d: 'M-10 -140 C-6 -147 2 -149 9 -147 C12 -146 14.5 -143 16 -139 C8 -141 -3 -141 -10 -140 Z', fill: cfg.topShade, opacity: .7 }, torso);
    el('path', { d: 'M14 -132 C13 -120 12.5 -108 12 -98', stroke: 'rgba(255,255,255,.10)', 'stroke-width': 1.6, fill: 'none' }, torso);
    el('path', { d: 'M-13 -118 C-14 -126 -13 -133 -11 -139', stroke: 'rgba(0,0,0,.18)', 'stroke-width': 2, fill: 'none' }, torso);
    /* waistband */
    el('rect', { x: -13.5, y: -100, width: 27, height: 6.5, rx: 2, fill: cfg.topTrim }, torso);
    const head = buildHead(torso, cfg);
    const armR = buildArm(torso, -5, -138, cfg);
    const armF = buildArm(torso, 11, -136, cfg);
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
    block: { x: -5, torso: 7, aF1: -18, aF2: -160, aR1: -38, aR2: -98, headY: 3, lF1: -30, sF: 38 },
    blockLow: { x: -7, torso: 12, aF1: -30, aF2: -58, aR1: -24, aR2: -70, headY: 6, lF1: -36, sF: 46, lift: 3 },
    retreat: { x: -21, torso: 8, lF1: -18, sF: 30, lR1: 29, sR: 22 },
    advance: { x: 13, torso: 4, lF1: -34, sF: 32, lR1: 15, sR: 20 },
    frontKickWind: { x: 8, lift: 4, torso: -6, lF1: -52, sF: 64, aF1: -60, aF2: -50, aR1: -44, aR2: -80 },
    frontKick: { x: 19, torso: -3, lF1: -98, sF: -2, aF1: -70, aF2: -32, aR1: -54, aR2: -58 },
    rearKickWind: { x: 8, lift: 5, torso: -12, lR1: -38, sR: 58, aF1: -40, aF2: -44, aR1: -64, aR2: -52, lF1: -22, sF: 30 },
    rearKick: { x: 15, torso: -9, lR1: -96, sR: 1, aF1: -34, aF2: -38, aR1: -74, aR2: -42, lF1: -13, sF: 17 },
    sweepWind: { x: 14, lift: 4, torso: 8, lF1: -30, sF: 52, aF1: -44, aF2: -52, aR1: -52, aR2: -70 },
    sweepA: { x: 27, torso: 18, lF1: -54, sF: 36, aF1: -28, aF2: -28, aR1: -60, aR2: -48, lift: 2 },
    fallen: { rot: -73, x: 38, lift: 2, torso: 6, aF1: -150, aF2: -42, aR1: 44, aR2: -24, lF1: -6, sF: 9, lR1: 15, sR: 11, headY: 4 },
    rising: { rot: -12, x: 10, torso: 24, headY: 9, aF1: -28, aF2: -58, aR1: -22, aR2: -68, lF1: -46, sF: 54, lR1: 30, sR: 34, lift: 6 },
    elbowIn: { x: 17, torso: 13, aF1: -44, aF2: -130, aR1: -54, aR2: -122, lF1: -40, sF: 36 },
    reset: { x: 4, torso: 4, lF1: -30, sF: 38, lR1: 20, sR: 20 },
  };
  function S(A, B, dur, hold, ease) { return { A: POSE[A] || {}, B: POSE[B] || {}, dur: dur || 460, hold: hold || 300, ease: ease || 'io' }; }
  /* Independent scenes with anticipation → action → recovery phases. */
  const SCENARIOS = [
    /* 0 — facing off, bow in, guard */
    [S('bow', 'bow', 800, 550), S('reset', 'reset', 520, 300), S('guard', 'guard', 560, 700)],
    /* 1 — step in, jab, slip */
    [S('advance', 'guard', 480, 180), S('jabWind', 'guard', 320, 90), S('jab', 'slip', 400, 220), S('jabHalf', 'duck', 420, 140), S('reset', 'reset', 520, 240), S('guard', 'jab', 400, 220), S('guard', 'slip', 420, 160), S('guard', 'guard', 540, 380)],
    /* 2 — combination vs block */
    [S('coil', 'guard', 440, 140), S('jab', 'block', 380, 130), S('crossWind', 'block', 300, 80), S('cross', 'slip', 400, 180), S('reset', 'elbowIn', 460, 200), S('guard', 'guard', 540, 360)],
    /* 3 — footwork exchange across the platform */
    [S('advance', 'retreat', 620, 160), S('jabHalf', 'blockLow', 380, 150), S('reset', 'cross', 400, 200), S('retreat', 'advance', 620, 160), S('blockLow', 'jab', 380, 220), S('guard', 'guard', 560, 420)],
    /* 4 — rear kick vs high block, counter step-in */
    [S('rearKickWind', 'guard', 420, 120), S('rearKick', 'block', 520, 260), S('reset', 'elbowIn', 460, 220), S('retreat', 'guard', 520, 340)],
    /* 5 — sweep: wind-up, sweeping leg, controlled fall, rise, bow */
    [S('sweepWind', 'guard', 440, 140), S('sweepA', 'reset', 480, 220), S('guard', 'fallen', 560, 820, 'in'), S('guard', 'rising', 640, 320), S('reset', 'reset', 540, 240), S('guard', 'guard', 560, 300), S('bow', 'bow', 760, 650)],
    /* 6 — full combination: jab-cross-front kick, defender retreats, counter */
    [S('coil', 'guard', 420, 120), S('jab', 'retreat', 380, 130), S('cross', 'retreat', 380, 130), S('frontKickWind', 'duck', 340, 90), S('frontKick', 'slip', 500, 280), S('reset', 'advance', 480, 180), S('guard', 'jab', 400, 240), S('guard', 'guard', 560, 460)],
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
      svg.setAttribute('aria-label', 'Анимация спарринга: двое бойцов');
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
