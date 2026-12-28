'use strict';
/* Core: API client, modal stack, toast, small shared helpers. */
window.RR = window.RR || {};

RR.esc = function (s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
};
RR.qs = (sel, root) => (root || document).querySelector(sel);
RR.qsa = (sel, root) => Array.from((root || document).querySelectorAll(sel));

RR.Api = {
  async req(method, path, body) {
    const opts = { method, headers: { 'Accept': 'application/json' } };
    if (body !== undefined) { opts.headers['Content-Type'] = 'application/json'; opts.headers['x-rr-app'] = '1'; opts.body = JSON.stringify(body); }
    const defs = { credentials: 'same-origin' };
    let r;
    try { r = await fetch(path, { ...defs, ...opts }); }
    catch (e) { const err = new Error('network'); err.code = 'network'; throw err; }
    let data = null;
    try { data = await r.json(); } catch (e) { data = null; }
    if (!r.ok) { const err = new Error((data && data.error) || ('http_' + r.status)); err.code = (data && data.error) || ('http_' + r.status); err.status = r.status; throw err; }
    return data;
  },
  get(p) { return this.req('GET', p); },
  post(p, b) { return this.req('POST', p, b || {}); },
  patch(p, b) { return this.req('PATCH', p, b || {}); },
  del(p) { return this.req('DELETE', p, {}); },
};

const ERR_TEXT = {
  network: 'Нет соединения с сервером. Проверьте интернет и попробуйте ещё раз.',
  auth_required: 'Войдите, чтобы продолжить.',
  bad_credentials: 'Неверный логин или пароль.',
  forbidden: 'Недостаточно прав.',
  csrf: 'Сессия устарела. Обновите страницу.',
  rate_limited: 'Слишком много попыток. Подождите немного и попробуйте снова.',
  name_invalid: 'Укажите имя (минимум 2 символа).',
  phone_invalid: 'Укажите телефон полностью, например +7 999 123-45-67.',
  email_invalid: 'Проверьте адрес почты.',
  email_taken: 'Такая почта уже зарегистрирована. Войдите или используйте другой адрес.',
  password_short: 'Пароль должен быть не короче 6 символов.',
  parent_required: 'Для ученика младше 18 лет нужны имя и телефон родителя или представителя.',
  consent_required: 'Нужно согласие родителя на обработку данных.',
  consent_data_required: 'Подтвердите согласие на обработку персональных данных.',
  training_full: 'На эту тренировку мест больше нет. Выберите другую дату.',
  duplicate_booking: 'Заявка с таким телефоном на эту тренировку уже есть.',
  training_not_found: 'Тренировка не найдена. Выберите другую.',
  training_unavailable: 'Эта тренировка недоступна для записи.',
  code_invalid: 'Неверный код подтверждения.',
  code_expired: 'Код устарел. Запросите новый.',
  group_not_found: 'Группа не найдена.',
  group_not_empty: 'В группе есть ученики или будущие тренировки.',
  group_invalid: 'Выберите группу.',
  user_not_found: 'Ученик не найден.',
  student_not_found: 'Ученик не найден.',
  booking_not_found: 'Заявка не найдена.',
  training_not_found2: 'Тренировка не найдена.',
  date_invalid: 'Проверьте дату.',
  amount_invalid: 'Укажите сумму.',
  text_invalid: 'Заполните заголовок и текст.',
  image_invalid: 'Не удалось загрузить изображение. Попробуйте фото JPG или PNG.',
  image_too_large: 'Изображение слишком большое (до 3 МБ).',
  image_save_failed: 'Не удалось сохранить изображение.',
  bad_status: 'Некорректный статус.',
};
RR.errText = function (e) {
  const code = (e && (e.code || e.message)) || 'network';
  return ERR_TEXT[code] || 'Что-то пошло не так. Попробуйте ещё раз.';
};

let toastTimer = null;
RR.toast = function (msg, isErr) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.className = 'show' + (isErr ? ' err' : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.className = ''; }, 3400);
};

/* ---------------- Modal stack ----------------
 * Panels stack over one backdrop. On mobile they are full-height sheets.
 * Back button / Escape / backdrop pop the top panel; context is preserved. */
RR.Modal = {
  stack: [],
  _root: null,
  _syncing: false,
  _suppress: 0,
  _init() {
    if (this._root) return;
    this._root = document.getElementById('modal-root');
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const t = this.top();
        if (t && t.lock) return; /* locked form windows ignore Escape */
        if (this.stack.length) this.closeTopUI();
        else if (typeof RR.closeCabinet === 'function' && RR.state && RR.state.view && RR.state.view !== 'site') RR.closeCabinet();
      } else if (e.key === 'Tab' && this.stack.length) this._trapTab(e);
    });
    window.addEventListener('popstate', (e) => this._onPop(e));
  },
  _trapTab(e) {
    const top = this.top();
    if (!top) return;
    const f = RR.qsa('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', top.panel)
      .filter(el => !el.disabled && el.getClientRects().length);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  },
  _ensureBackdrop() {
    let b = this._root.querySelector('.mback');
    if (!b) {
      b = document.createElement('div');
      b.className = 'mback';
      b.addEventListener('pointerdown', (e) => {
        if (e.target !== b) return;
        const t = this.top();
        if (t && t.lock) return; /* locked windows (forms) ignore backdrop clicks */
        this.closeTopUI();
      });
      this._root.insertBefore(b, this._root.firstChild);
    }
    b.style.pointerEvents = 'auto';
    return b;
  },
  _histIds() { return this.stack.filter(x => x.hist).map(x => x.id); },
  _pushHist() { if (RR.Hist) RR.Hist.push(); },
  _goBack(n) {
    if (n <= 0) return;
    this._expect = {
      m: this._histIds(),
      c: (RR.state && RR.state.view && RR.state.view !== 'site') ? RR.state.view : null
    };
    this._suppress += n;
    try { history.go(-n); } catch (e) { this._suppress = 0; this._expect = null; }
    clearTimeout(this._expTimer);
    this._expTimer = setTimeout(() => { this._expect = null; if (this._suppress > 0) this._suppress = 0; }, 8000);
  },
  _onPop(e) {
    const st = (e.state && e.state.rr) ? e.state : { m: [], c: null };
    const gotM = st.m || [], gotC = st.c || null;
    if (this._suppress > 0) {
      if (this._expect && this._expect.c === gotC && this._expect.m.join('/') === gotM.join('/')) {
        this._suppress--; if (!this._suppress) this._expect = null;
        return;
      }
      if (this._expect) { this._expect = null; this._suppress = 0; }
      else { this._suppress--; return; }
    }
    this._syncing = true;
    try {
      const wantM = gotM, wantC = gotC;
      const curView = (RR.state && RR.state.view) || 'site';
      const cur = this._histIds();
      if (cur.join('/') === wantM.join('/') && wantC === curView) return;
      let prefix = 0;
      while (prefix < Math.min(cur.length, wantM.length) && cur[prefix] === wantM[prefix]) prefix++;
      let keepIdx = -1;
      if (prefix > 0) {
        let seen = 0;
        for (let i = 0; i < this.stack.length; i++) {
          if (this.stack[i].hist) { seen++; if (seen === prefix) { keepIdx = i; break; } }
        }
      }
      let guard = 0;
      while (this.stack.length - 1 > keepIdx && guard++ < 24) this._closeTopDom();
      if (wantC && wantC !== curView) {
        if (RR.Route) RR.Route.open('cabinet/' + wantC);
      } else if (!wantC && curView !== 'site') {
        RR.showView('site');
      }
      const cur2 = this._histIds();
      for (let i = cur2.length; i < wantM.length; i++) {
        if (RR.Route) RR.Route.open(wantM[i]);
      }
    } finally { this._syncing = false; }
  },
  open(opts) {
    this._init();
    if (this.stack.length >= 8) { RR.toast('Слишком много открытых окон — закройте верхнее'); return null; }
    const back = this._ensureBackdrop();
    requestAnimationFrame(() => { back.style.opacity = '1'; });
    const tier = opts.tier || (opts.width >= 680 ? 'C' : opts.width >= 460 ? 'B' : 'A');
    const panel = document.createElement('div');
    panel.className = 'mpanel tier-' + tier.toLowerCase();
    if (!opts.tier && opts.width && window.innerWidth >= 720) panel.style.width = opts.width + 'px';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.tabIndex = -1;
    const hasBack = this.stack.length > 0 || opts.backable;
    panel.innerHTML =
      '<div class="mp-head">' +
        '<button type="button" class="mp-back' + (hasBack ? '' : ' blank') + '" data-mback aria-label="Назад"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>' +
        '<div class="mp-title"></div>' +
        '<button type="button" class="mp-close" data-mclose aria-label="Закрыть"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      '</div>' +
      '<div class="mp-body"></div>' +
      (opts.footer ? '<div class="mp-foot"></div>' : '');
    panel.querySelector('.mp-title').textContent = opts.title || '';
    const bodyEl = panel.querySelector('.mp-body');
    if (typeof opts.content === 'string') bodyEl.innerHTML = opts.content;
    else if (opts.content instanceof HTMLElement) bodyEl.appendChild(opts.content);
    const footEl = opts.footer ? panel.querySelector('.mp-foot') : null;
    if (opts.footer) {
      if (typeof opts.footer === 'string') footEl.innerHTML = opts.footer;
      else if (opts.footer instanceof HTMLElement) footEl.appendChild(opts.footer);
    }
    panel.querySelector('[data-mclose]').addEventListener('click', () => this.closeAllUI());
    const backBtn = panel.querySelector('[data-mback]');
    if (hasBack) backBtn.addEventListener('click', () => this.closeTopUI());
    this.stack.forEach(p => p.panel.classList.add('under'));
    const stackEl = this._root.querySelector('.mp-stack') || (() => {
      const s = document.createElement('div'); s.className = 'mp-stack'; this._root.appendChild(s); return s;
    })();
    stackEl.appendChild(panel);
    const entry = {
      panel, bodyEl, footEl,
      onClose: opts.onClose || null,
      id: opts.id || null, hist: !!opts.id, tier, lock: !!opts.lock,
      prevFocus: document.activeElement,
    };
    this.stack.push(entry);
    document.body.style.overflow = 'hidden';
    if (opts.onOpen) { try { opts.onOpen(entry); } catch (e) { /* rendering error shouldn't break shell */ } }
    setTimeout(() => {
      const f = bodyEl.querySelector('input:not([type=hidden]),select,textarea,button:not([disabled])');
      if (f) { try { f.focus({ preventScroll: true }); } catch (e) {} }
      else { try { panel.focus({ preventScroll: true }); } catch (e) {} }
    }, 70);
    if (entry.hist) this._pushHist();
    return entry;
  },
  top() { return this.stack[this.stack.length - 1] || null; },
  _closeTopDom() {
    const e = this.stack.pop();
    if (!e) return null;
    const finish = () => {
      e.panel.remove();
      if (e.onClose) { try { e.onClose(); } catch (err) {} }
      const top = this.top();
      if (top) top.panel.classList.remove('under');
      else {
        const b = this._root && this._root.querySelector('.mback');
        if (b) { b.style.opacity = '0'; b.style.pointerEvents = 'none'; }
        if (!(RR.state && RR.state.view && RR.state.view !== 'site')) document.body.style.overflow = '';
      }
      if (e.prevFocus && document.contains(e.prevFocus)) { try { e.prevFocus.focus({ preventScroll: true }); } catch (err) {} }
    };
    if (e.panel.isConnected) { e.panel.classList.add('closing'); setTimeout(finish, 190); }
    else finish();
    return e;
  },
  /* DOM-only close (internal flows: login/logout/success) */
  closeTop() { return this._closeTopDom(); },
  closeAll() { while (this.stack.length) this._closeTopDom(); },
  /* UI closes keep Browser History in sync */
  closeTopUI() {
    const e = this.top();
    if (!e) return;
    const wasHist = e.hist;
    this._closeTopDom();
    if (wasHist) this._goBack(1);
  },
  closeAllUI() {
    const n = this._histIds().length;
    this.closeAll();
    if (n) this._goBack(n);
  },
  closeTo(idx, domOnly) {
    let n = 0;
    while (this.stack.length > idx) {
      const e = this.stack[this.stack.length - 1];
      if (e.hist) n++;
      this._closeTopDom();
    }
    if (n && !domOnly) this._goBack(n);
  },
  setTitle(t) { const e = this.top(); if (e) e.panel.querySelector('.mp-title').textContent = t; },
  setFooter(html) {
    const e = this.top(); if (!e) return;
    if (!e.footEl) {
      e.footEl = document.createElement('div'); e.footEl.className = 'mp-foot';
      e.panel.appendChild(e.footEl);
    }
    if (typeof html === 'string') e.footEl.innerHTML = html;
    else { e.footEl.innerHTML = ''; if (html) e.footEl.appendChild(html); }
  },
  clearFooter() { const e = this.top(); if (e && e.footEl) e.footEl.remove(); if (e) e.footEl = null; },
};

/* ---------------- browser-history routing for modals & cabinets ---------------- */
RR.Hist = {
  _state() {
    const cab = (RR.state && RR.state.view && RR.state.view !== 'site') ? RR.state.view : null;
    const m = RR.Modal.stack.filter(e => e.hist).map(e => e.id);
    return { rr: 1, m, c: cab };
  },
  push() {
    if (RR.Modal._syncing) return;
    try {
      const s = this._state();
      const parts = [];
      if (s.c) parts.push('cabinet', s.c);
      parts.push(...s.m);
      history.pushState(s, '', '#/' + parts.join('/'));
    } catch (e) { /* history unavailable */ }
  },
  replace() {
    if (RR.Modal._syncing) return;
    try {
      const s = this._state();
      const parts = [];
      if (s.c) parts.push('cabinet', s.c);
      parts.push(...s.m);
      history.replaceState(s, '', '#/' + parts.join('/'));
    } catch (e) { /* history unavailable */ }
  },
};
RR.Route = {
  _map: {},
  register(prefix, fn) { this._map[prefix] = fn; },
  open(id) {
    const p = String(id || '').split('/')[0];
    const fn = this._map[p];
    if (fn) { try { fn(id); } catch (e) { /* route opener failed */ } }
  },
  applyHash(hash) {
    const raw = String(hash || '').replace(/^#\/?/, '');
    if (!raw) return;
    const parts = raw.split('/').filter(Boolean);
    const PARAM = { direction: 1, training: 1, gallery: 1, announcement: 1 };
    let i = 0;
    if (parts[0] === 'cabinet' && parts[1]) { this.open('cabinet/' + parts[1]); i = 2; }
    while (i < parts.length) {
      const p = parts[i];
      if (PARAM[p] && parts[i + 1]) { this.open(p + '/' + parts[i + 1]); i += 2; }
      else { this.open(p); i += 1; }
    }
  },
};

/* ---------------- shared formatting ---------------- */
const WD = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
const WD_SHORT = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
const MON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
RR.fmtDate = function (ds) {
  if (!ds) return '—';
  const d = new Date(ds + 'T12:00:00');
  if (isNaN(d)) return ds;
  return d.getDate() + ' ' + MON[d.getMonth()];
};
RR.fmtDateFull = function (ds) {
  if (!ds) return '—';
  const d = new Date(ds + 'T12:00:00');
  if (isNaN(d)) return ds;
  return d.getDate() + ' ' + MON[d.getMonth()] + ', ' + WD[d.getDay()];
};
RR.fmtDateTime = function (iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d)) return '';
  return d.getDate() + ' ' + MON[d.getMonth()] + ' · ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
};
RR.todayStr = function () { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
RR.addDays = function (ds, n) {
  const d = new Date(ds + 'T12:00:00'); d.setDate(d.getDate() + n);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};
RR.weekday = function (ds) { const d = new Date(ds + 'T12:00:00'); return isNaN(d) ? '' : WD[d.getDay()]; };
RR.weekdayShort = function (ds) { const d = new Date(ds + 'T12:00:00'); return isNaN(d) ? '' : WD_SHORT[d.getDay()]; };
RR.dayNum = function (ds) { const d = new Date(ds + 'T12:00:00'); return isNaN(d) ? '—' : String(d.getDate()); };
RR.money = function (n) { return String(Math.round(+n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽'; };
RR.initials = function (name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  return ((parts[0] || '')[0] || '?') + ((parts[1] || '')[0] || '');
};
const AV_COLORS = ['', 'a2', 'a3', 'a4', 'a5'];
RR.avatarColor = function (name) {
  let h = 0; const s = String(name || '');
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return AV_COLORS[h % AV_COLORS.length];
};
RR.STATUS_LABEL = { new: 'Новая', pending: 'Ожидает подтверждения', confirmed: 'Подтверждена', rejected: 'Отклонена', visited: 'Посещение состоялось', cancelled: 'Отменена' };
RR.ATT_LABEL = { present: 'Присутствовал', absent: 'Отсутствовал', excused: 'Уважительная причина', '': 'Не отмечен' };
RR.statusPill = function (st) { return '<span class="pill st-' + RR.esc(st) + '">' + RR.esc(RR.STATUS_LABEL[st] || st) + '</span>'; };
RR.attPill = function (m) { return '<span class="pill mk-' + RR.esc(m || '') + '">' + RR.esc(RR.ATT_LABEL[m] || 'Не отмечен') + '</span>'; };

RR.fightCard = function (label, hint) {
  return '<div class="fight-card flat" style="margin:0">' +
    '<div class="fight-label"><span class="fl-t">' + RR.esc(label || 'Спарринг') + '</span><span class="fl-hint">' + RR.esc(hint || 'коснитесь, чтобы ускорить') + '</span></div>' +
    '<svg class="fight-svg" data-fight aria-hidden="true"></svg></div>';
};
/* find all [data-fight] svgs inside root, create scenes, start them */
RR.initFighters = function (root) {
  const scope = root || document;
  RR.qsa('[data-fight]', scope).forEach(svg => {
    if (svg._rrScene) return;
    const scene = window.RRF.create(svg);
    svg._rrScene = scene;
    if (scene) { scene.start(); window.RRF.watchVisibility(scene, svg.closest('.fight-card') || svg); }
  });
};
RR.stopFighters = function (root) {
  const scope = root || document;
  RR.qsa('[data-fight]', scope).forEach(svg => {
    if (svg._rrScene) { if (svg._rrScene._io) svg._rrScene._io.disconnect(); svg._rrScene.stop(); svg._rrScene = null; }
  });
};

/* photo upload helper: file input -> dataUrl -> POST /api/images -> url */
RR.uploadPhoto = async function (file) {
  if (!file) throw new Error('no_file');
  if (!/^image\/(png|jpeg|webp)$/.test(file.type)) { const e = new Error('image_invalid'); e.code = 'image_invalid'; throw e; }
  if (file.size > 4 * 1024 * 1024) { const e = new Error('image_too_large'); e.code = 'image_too_large'; throw e; }
  const dataUrl = await new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => res(fr.result);
    fr.onerror = () => rej(new Error('image_invalid'));
    fr.readAsDataURL(file);
  });
  const out = await RR.Api.post('/api/images', { dataUrl });
  return out.url;
};

/* ================= RED RAGE ambient FX: embers + click pulses ================= */
(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var box = document.getElementById('rage-embers');
  if (box) {
    var count = window.innerWidth < 720 ? 14 : 26;
    for (var i = 0; i < count; i++) {
      var s = document.createElement('span');
      s.className = 'ember';
      var size = (2 + Math.random() * 3.4).toFixed(1);
      s.style.width = size + 'px';
      s.style.height = size + 'px';
      s.style.left = (Math.random() * 100).toFixed(2) + '%';
      s.style.setProperty('--d', (9 + Math.random() * 11).toFixed(1) + 's');
      s.style.setProperty('--dl', (-Math.random() * 18).toFixed(1) + 's');
      s.style.setProperty('--sway', (Math.random() * 10 - 5).toFixed(1) + 'vw');
      box.appendChild(s);
    }
  }
  var alive = 0;
  document.addEventListener('pointerdown', function (ev) {
    if (alive >= 4) return;
    var d = document.createElement('div');
    d.className = 'rage-click';
    d.style.left = ev.clientX + 'px';
    d.style.top = ev.clientY + 'px';
    document.body.appendChild(d);
    alive++;
    d.addEventListener('animationend', function () { d.remove(); alive--; });
    setTimeout(function () { if (d.isConnected) { d.remove(); alive--; } }, 700);
  }, { passive: true });
})();
