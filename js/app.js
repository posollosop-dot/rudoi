'use strict';
/* App bootstrap: state, view switching, session restore, global delegation. */
(function () {
  RR.state = { site: null, user: null, me: null, view: 'site' };

  RR.showView = function (name, opts) {
    const prev = RR.state.view;
    RR.state.view = name;
    /* The home screen stays mounted underneath: cabinets are Type-D windows
     * floating over it (dimmed backdrop), not page replacements. */
    const siteEl = document.getElementById('view-site');
    if (siteEl) siteEl.classList.remove('hide');
    ['student', 'admin'].forEach(v => {
      const el = document.getElementById('view-' + v);
      if (el) el.classList.toggle('hide', v !== name);
    });
    document.body.classList.toggle('cabinet-open', name !== 'site');
    if (name !== 'site' && prev === 'site') RR._siteScrollY = window.scrollY;
    /* pause hero fighters while a cabinet window covers the home screen */
    if (siteEl) RR.qsa('[data-fight]', siteEl).forEach(svg => {
      if (svg._rrScene) { if (name === 'site') svg._rrScene.start(); else svg._rrScene.stop(); }
    });
    if (name === 'site') {
      if (!RR.Modal.stack.length) document.body.style.overflow = '';
      window.scrollTo(0, RR._siteScrollY != null ? RR._siteScrollY : 0);
    } else {
      document.body.style.overflow = 'hidden';
    }
    if (RR.Hist) { if (opts && opts.replace) RR.Hist.replace(); else RR.Hist.push(); }
  };

  RR.closeCabinet = function () {
    if (history.state && history.state.rr && history.state.c) history.back();
    else RR.showView('site');
  };

  RR.onLoggedIn = async function (user) {
    RR.state.user = user;
    try { RR.state.me = await RR.Api.get('/api/auth/me'); } catch (e) { RR.state.me = null; }
    RR.Modal.closeAll();
    if (user.role === 'owner') { RR.Admin.show('home', { replace: true }); }
    else { RR.Student.show('home', { replace: true }); }
  };

  RR.onLoggedOut = function () {
    RR.state.user = null;
    RR.state.me = null;
    RR.Modal.closeAll();
    RR.showView('site', { replace: true });
    RR.Site.render();
  };

  RR.openCabinet = function () {
    const u = RR.state.user;
    if (!u) { RR.Auth.openLogin(); return; }
    if (u.role === 'owner') RR.Admin.show('home');
    else RR.Student.show('home');
  };

  async function loadSite() {
    try {
      const data = await RR.Api.get('/api/site');
      RR.state.site = data;
      RR.Site.render();
    } catch (e) {
      const el = document.getElementById('view-site');
      el.innerHTML = '<div style="padding:70px 24px" class="center">' +
        '<b style="font-size:18px;display:block;margin-bottom:8px">Не удалось загрузить сайт</b>' +
        '<p class="muted">Проверьте соединение и попробуйте ещё раз.</p>' +
        '<button type="button" class="btn btn-primary mt16" data-act="retry-site">Обновить</button></div>';
    }
  }

  async function restoreSession() {
    try {
      const me = await RR.Api.get('/api/auth/me');
      RR.state.me = me;
      RR.state.user = me.user;
      /* refresh the site header button label without losing scroll position */
      if (RR.state.view === 'site' && RR.state.site) {
        const y = window.scrollY;
        RR.Site.render();
        window.scrollTo(0, y);
      }
    } catch (e) { /* anonymous visitor */ }
  }

  function bindGlobal() {
    document.addEventListener('click', (e) => {
      const sact = e.target.closest('[data-sact]');
      if (sact && typeof RR.Student !== 'undefined' && RR.Student.onAction) {
        RR.Student.onAction(sact.getAttribute('data-sact'), sact);
        return;
      }
      const aact = e.target.closest('[data-aact]');
      if (aact && typeof RR.Admin !== 'undefined' && RR.Admin.onAction) {
        RR.Admin.onAction(aact.getAttribute('data-aact'), aact);
        return;
      }
      const actEl = e.target.closest('[data-act]');
      if (!actEl) return;
      const act = actEl.getAttribute('data-act');
      if (act === 'open-cabinet') RR.openCabinet();
      else if (act === 'close-cabinet') RR.closeCabinet();
      else if (act === 'open-schedule') { if (RR.Site) RR.Site.openSchedule(); }
      else if (act === 'open-coach') { if (RR.Site) RR.Site.openCoach(); }
      else if (act === 'open-gallery') { if (RR.Site) RR.Site.openGallery(parseInt(actEl.getAttribute('data-idx') || '0', 10)); }
      else if (act === 'book') RR.Booking.open({});
      else if (act === 'retry-site') loadSite();
    });
  }

  if (RR.Route) {
    RR.Route.register('cabinet', (id) => {
      const kind = String(id || '').split('/')[1];
      if (!RR.state.user) { RR.Auth.openLogin(); return; }
      if (kind === 'admin' && RR.state.user.role === 'owner') RR.Admin.show('home');
      else if (kind !== 'admin' && RR.state.user.role === 'student') RR.Student.show('home');
      else RR.openCabinet();
    });
  }

  function boot() {
    const initialHash = location.hash || '';
    try { history.replaceState({ rr: 1, m: [], c: null }, '', location.pathname); } catch (e) { /* noop */ }
    bindGlobal();
    if (typeof RR.Site !== 'undefined' && RR.Site.bindGlobal) RR.Site.bindGlobal();
    const p1 = loadSite();
    const p2 = restoreSession();
    Promise.allSettled([p1, p2]).then(() => {
      if (RR.Route) RR.Route.applyHash(initialHash);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
