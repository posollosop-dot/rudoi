'use strict';
/* App bootstrap: state, view switching, session restore, global delegation. */
(function () {
  RR.state = { site: null, user: null, me: null, view: 'site' };

  RR.showView = function (name) {
    RR.state.view = name;
    ['site', 'student', 'admin'].forEach(v => {
      const el = document.getElementById('view-' + v);
      if (el) el.classList.toggle('hide', v !== name);
    });
    window.scrollTo(0, 0);
    document.body.style.overflow = '';
  };

  RR.onLoggedIn = async function (user) {
    RR.state.user = user;
    try { RR.state.me = await RR.Api.get('/api/auth/me'); } catch (e) { RR.state.me = null; }
    RR.Modal.closeAll();
    if (user.role === 'owner') { RR.Admin.show('home'); }
    else { RR.Student.show('home'); }
  };

  RR.onLoggedOut = function () {
    RR.state.user = null;
    RR.state.me = null;
    RR.Modal.closeAll();
    RR.showView('site');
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
      else if (act === 'book') RR.Booking.open({});
      else if (act === 'retry-site') loadSite();
    });
  }

  function boot() {
    bindGlobal();
    if (typeof RR.Site !== 'undefined' && RR.Site.bindGlobal) RR.Site.bindGlobal();
    loadSite();
    restoreSession();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
