'use strict';
/* Animated SVG fighters: two articulated athletes (dark kit vs light kit),
 * cyclical sparring scenarios driven by a small pose-tween engine.
 * Transparent background. Pauses off-screen; honors prefers-reduced-motion.
 */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const GROUND = 182;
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
  function line(parent, x1, y1, x2, y2, stroke, w) {
    return el('line', { x1, y1, x2, y2, stroke, 'stroke-width': w, 'stroke-linecap': 'round' }, parent);
  }

  function buildArm(parent, sx, sy, skin, glove, gloveDark) {
    const upper = el('g', { transform: `translate(${sx} ${sy})` }, parent);
    line(upper, 0, 2, 0, 26, skin, 11);
    const fore = el('g', { transform: 'translate(0 26)' }, upper);
    line(fore, 0, 0, 0, 23, skin, 9.5);
    el('rect', { x: -6.5, y: 17, width: 14, height: 7, rx: 3, fill: gloveDark }, fore);
    el('circle', { cx: 1, cy: 30, r: 9.5, fill: glove }, fore);
    el('circle', { cx: 8, cy: 27, r: 4.2, fill: glove }, fore);
    el('circle', { cx: -3, cy: 26, r: 5, fill: 'rgba(255,255,255,.16)' }, fore);
    return { upper, fore };
  }
  function buildLeg(parent, hx, hy, skin, shoe) {
    const hip = el('g', { transform: `translate(${hx} ${hy})` }, parent);
    line(hip, 0, 0, 2, 44, skin, 13);
    const knee = el('g', { transform: 'translate(2 44)' }, hip);
    line(knee, 0, 0, 1, 42, skin, 10);
    el('path', { d: 'M-2 40 L11 41 L13 47 L-3 47 Z', fill: shoe, stroke: 'none' }, knee);
    return { hip, knee };
  }

  function buildFighter(parent, cfg) {
    const root = el('g', {}, parent);
    const rearLeg = buildLeg(root, -8, -92, cfg.skin, cfg.shoe);
    const frontLeg = buildLeg(root, 7, -92, cfg.skin, cfg.shoe);
    /* shorts */
    el('path', { d: 'M-15 -99 L15 -99 L18 -67 L5 -65 L1 -82 L-3 -65 L-17 -67 Z', fill: cfg.shorts }, root);
    el('path', { d: 'M11 -97 L15 -97 L17 -70 L12 -69 Z', fill: cfg.shortsTrim }, root);
    el('path', { d: 'M-15 -97 L-11 -97 L-13 -70 L-17 -69 Z', fill: cfg.shortsTrim }, root);
    /* torso group (rotates around hips) */
    const torso = el('g', {}, root);
    el('rect', { x: -2, y: -150, width: 10, height: 10, fill: cfg.skin }, torso);
    el('path', { d: 'M-13 -94 C-17 -112 -15 -128 -9 -141 L13 -143 C17 -126 16 -108 12 -94 Z', fill: cfg.top }, torso);
    el('path', { d: 'M-13 -94 C-15 -110 -14 -126 -10 -139 L-4 -140 C-8 -124 -9 -108 -8 -94 Z', fill: cfg.topShade, opacity: .55 }, torso);
    el('path', { d: 'M-10 -138 L12 -140 L11 -134 L-9 -132 Z', fill: cfg.topTrim }, torso);
    el('rect', { x: -14, y: -100, width: 28, height: 6, rx: 2, fill: cfg.topTrim }, torso);
    const head = el('g', {}, torso);
    el('circle', { cx: 5, cy: -156, r: 12.5, fill: cfg.skin }, head);
    el('path', { d: 'M-7.2 -158 A12.5 12.5 0 0 1 17.2 -158 A10.5 6.5 0 0 0 -7.2 -158 Z', fill: cfg.hair }, head);
    el('circle', { cx: 12.5, cy: -155, r: 1.5, fill: '#14161a' }, head);
    el('path', { d: 'M11 -148 A12.5 12.5 0 0 0 17 -152', fill: 'none', stroke: 'rgba(0,0,0,.25)', 'stroke-width': 1.4 }, head);
    const armR = buildArm(torso, -5, -138, cfg.skin, cfg.glove, cfg.gloveDark);
    const armF = buildArm(torso, 11, -136, cfg.skin, cfg.glove, cfg.gloveDark);
    return {
      root, torso, head,
      aF: armF.upper, aF2: armF.fore, aR: armR.upper, aR2: armR.fore,
      lF: frontLeg.hip, sF: frontLeg.knee, lR: rearLeg.hip, sR: rearLeg.knee,
      dir: cfg.dir, baseX: cfg.baseX,
    };
  }

  const CFG_A = { dir: 1, baseX: 114, skin: '#d29a6b', hair: '#241a13', top: '#262932', topShade: '#39404e', topTrim: '#4a5160', shorts: '#17181f', shortsTrim: '#e5333f', glove: '#d62431', gloveDark: '#8f121d', shoe: '#2c2f38' };
  const CFG_B = { dir: -1, baseX: 222, skin: '#e5b48c', hair: '#2b211b', top: '#e9eaef', topShade: '#c6c9d2', topTrim: '#9aa0ac', shorts: '#d6d8df', shortsTrim: '#23252c', glove: '#2b4c9b', gloveDark: '#1d376e', shoe: '#3a3d45' };

  /* ---------- scenarios: steps of partial poses ---------- */
  const POSE = {
    guard: {},
    bow: { torso: 34, headY: 7, aF1: -10, aF2: -8, aR1: -6, aR2: -10, lF1: -7, sF: 9, lR1: 9, sR: 9 },
    jab: { x: 24, torso: -8, aF1: -90, aF2: -6, aR1: -40, aR2: -95, lF1: -36, sF: 26 },
    cross: { x: 28, torso: 11, aF1: -48, aF2: -78, aR1: -96, aR2: -4, lF1: -32, sF: 28 },
    slip: { x: -9, torso: 15, headX: -5, headY: 11, aF1: -42, aF2: -84, lF1: -36, sF: 48, lR1: 26, sR: 26, lift: 3 },
    block: { x: -4, torso: 6, aF1: -18, aF2: -158, aR1: -36, aR2: -96, headY: 3 },
    retreat: { x: -20, torso: 8, lF1: -18, sF: 30, lR1: 28, sR: 22 },
    frontKick: { x: 18, torso: -4, lF1: -96, sF: -2, aF1: -68, aF2: -34, aR1: -52, aR2: -60 },
    rearKick: { x: 14, torso: -10, lR1: -94, sR: 0, aF1: -34, aF2: -38, aR1: -72, aR2: -44, lF1: -14, sF: 18 },
    sweepA: { x: 26, torso: 17, lF1: -52, sF: 38, aF1: -30, aF2: -30, aR1: -58, aR2: -50 },
    fallen: { rot: -72, x: 40, lift: 2, torso: 6, aF1: -148, aF2: -44, aR1: 42, aR2: -26, lF1: -6, sF: 9, lR1: 15, sR: 11, headY: 4 },
    rising: { rot: -10, x: -6, torso: 22, headY: 9, aF1: -30, aF2: -60, aR1: -24, aR2: -70, lF1: -44, sF: 52, lR1: 30, sR: 32, lift: 5 },
    elbowIn: { x: 16, torso: 12, aF1: -44, aF2: -128, aR1: -52, aR2: -120, lF1: -38, sF: 34 },
    windup: { x: 8, torso: -14, aR1: -30, aR2: -40, aF1: -70, aF2: -50, lF1: -20, sF: 30 },
  };
  function S(A, B, dur, hold, ease) { return { A: POSE[A] || {}, B: POSE[B] || {}, dur: dur || 460, hold: hold || 300, ease: ease || 'io' }; }
  const SCENARIOS = [
    [S('bow', 'bow', 800, 600), S('guard', 'guard', 600, 500)],
    [S('jab', 'slip', 430, 240), S('guard', 'guard', 480, 260), S('slip', 'jab', 430, 240), S('guard', 'guard', 480, 300)],
    [S('jab', 'slip', 380, 130), S('cross', 'block', 380, 160), S('guard', 'cross', 400, 160), S('block', 'guard', 400, 260)],
    [S('rearKick', 'block', 520, 280), S('guard', 'elbowIn', 460, 240), S('retreat', 'guard', 520, 340)],
    [S('sweepA', 'guard', 480, 200), S('guard', 'fallen', 540, 780, 'in'), S('guard', 'rising', 620, 300), S('guard', 'guard', 520, 420)],
    [S('jab', 'retreat', 400, 140), S('cross', 'retreat', 400, 140), S('frontKick', 'slip', 480, 260), S('guard', 'guard', 560, 420)],
    [S('windup', 'guard', 500, 200), S('cross', 'slip', 440, 300), S('guard', 'guard', 540, 300), S('slip', 'rearKick', 520, 300), S('guard', 'guard', 560, 460)],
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
      if (reduced) { this.applyPose(this.A, GUARD, 0, this.shadowA, 0); this.applyPose(this.B, GUARD, 0, this.shadowB, 0); }
    }
    _bindTap() {
      const svg = this.svg;
      svg.addEventListener('pointerdown', () => {
        if (reduced) return;
        this.speedBoostUntil = performance.now() + 1900;
        /* jump to next scenario */
        this.scen = (this.scen + 1) % SCENARIOS.length;
        this.step = 0; this.phase = 'anim';
        this.time += 0; this.stepStart = this.time - 1;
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
      this.applyPose(this.A, this.curA, bobA, this.shadowA, t);
      this.applyPose(this.B, this.curB, bobB, this.shadowB, t);
    }
    applyPose(f, p, bob, shadow, t) {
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
      /* shadow follows body */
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
      const scene = new FighterScene(svg);
      return scene;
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
