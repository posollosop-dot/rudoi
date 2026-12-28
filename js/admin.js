'use strict';
/* Owner cabinet: dashboard, bookings, students, groups, schedule,
 * attendance, announcements, manual finance records, site settings. */
(function () {
  const IC = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/></svg>',
    inbox: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.7 4H7.3a2 2 0 0 0-1.8 1.1z"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4.5" width="18" height="17" rx="3"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/></svg>',
    dots: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M10.3 21a2 2 0 0 0 3.4 0"/></svg>',
    out: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3"/><path d="M16 17l5-5-5-5M21 12H9"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.13.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.45c.9.34 1.84.57 2.8.7A2 2 0 0 1 22 16.9z"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
    upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5M12 3v12"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>',
  };
  const TRAINING_STATUS = { scheduled: 'Запланирована', done: 'Проведена', cancelled: 'Отменена' };
  const AUDIT_LABEL = {
    booking_create: 'Новая заявка', booking_confirm: 'Заявка подтверждена', booking_rejected: 'Заявка отклонена',
    booking_pending: 'Заявка в ожидании', booking_cancelled: 'Заявка отменена', booking_visited: 'Посещение отмечено',
    student_create: 'Ученик создан', student_update: 'Ученик обновлён', group_create: 'Группа создана',
    group_update: 'Группа обновлена', group_delete: 'Группа удалена', training_create: 'Тренировка создана',
    training_update: 'Тренировка изменена', training_cancel: 'Тренировка отменена', attendance_bulk: 'Посещаемость отмечена',
    announcement_create: 'Объявление отправлено', announcement_delete: 'Объявление удалено',
    payment_create: 'Оплата записана', payment_update: 'Оплата изменена', payment_delete: 'Оплата удалена',
    settings_update: 'Настройки сайта обновлены', direction_create: 'Направление добавлено',
    direction_delete: 'Направление удалено', auth_register: 'Регистрация участника', auth_reset: 'Смена пароля',
  };

  RR.Admin = {
    tab: 'home',
    bkFilter: 'all', bkQ: '',
    stuQ: '', stuGroup: '', stuStatus: '',
    schedFrom: RR.todayStr(), schedGroup: '',

    show(tab, opts) {
      if (RR.state.view !== 'admin') RR.showView('admin', opts);
      if (tab) this.tab = tab;
      this.renderShell();
      this.loadTab();
    },
    refresh() { if (RR.state.view === 'admin') this.loadTab(); },

    renderShell() {
      const u = RR.state.user;
      const el = document.getElementById('view-admin');
      if (!u) return;
      el.innerHTML =
        '<header class="cab-head"><div class="cab-user">' +
          '<div class="avatar">' + RR.esc(RR.initials(u.name)) + '</div>' +
          '<div style="flex:1;min-width:0"><div class="cab-hello">Панель владельца</div><div class="cab-name">' + RR.esc(u.name) + '</div></div>' +
          '<button type="button" class="icon-btn" data-aact="open-notif" aria-label="Уведомления">' + IC.bell + '<span class="badge-dot" id="adm-bell-badge" style="display:none"></span></button>' +
          '<button type="button" class="icon-btn" data-act="close-cabinet" aria-label="Закрыть кабинет"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
          '<button type="button" class="icon-btn" data-aact="logout" aria-label="Выйти">' + IC.out + '</button>' +
        '</div></header>' +
        '<main class="cab-body" id="adm-body"><div class="skel" style="height:110px;margin-bottom:12px"></div><div class="skel" style="height:90px"></div></main>' +
        '<nav class="bottomnav">' +
          this._bn('home', IC.home, 'Главная', 0) +
          this._bn('bookings', IC.inbox, 'Заявки', 'bk') +
          this._bn('students', IC.users, 'Ученики', 0) +
          this._bn('schedule', IC.cal, 'Расписание', 0) +
          this._bn('more', IC.dots, 'Ещё', 0) +
        '</nav>';
      this._syncNav();
      RR.Api.get('/api/auth/me').then(me => {
        const unread = (me.dashboard && me.dashboard.unread) || 0;
        this._setBadge('adm-bell-badge', unread);
        if (me.dashboard) this._setBadge('adm-bk-badge', me.dashboard.bookingsNew || 0);
      }).catch(() => {});
    },
    _bn(tab, ic, label, badgeKey) {
      const badge = badgeKey === 'bk' ? '<span class="bn-badge" id="adm-bk-badge" style="display:none"></span>' : '';
      return '<button type="button" class="bn-item' + (this.tab === tab ? ' active' : '') + '" data-aact="tab" data-tab="' + tab + '">' + ic + badge + '<span>' + label + '</span></button>';
    },
    _syncNav() {
      RR.qsa('#view-admin .bn-item').forEach(b => b.classList.toggle('active', b.getAttribute('data-tab') === this.tab));
    },
    _setBadge(id, n) {
      const b = document.getElementById(id);
      if (!b) return;
      if (n > 0) { b.textContent = n > 9 ? '9+' : String(n); b.style.display = 'flex'; }
      else b.style.display = 'none';
    },

    async loadTab() {
      const body = document.getElementById('adm-body');
      if (!body) return;
      this._syncNav();
      window.scrollTo({ top: 0 });
      try {
        if (this.tab === 'home') await this._home(body);
        else if (this.tab === 'bookings') await this._bookings(body);
        else if (this.tab === 'students') await this._students(body);
        else if (this.tab === 'schedule') await this._schedule(body);
        else if (this.tab === 'more') this._more(body);
      } catch (e) {
        if (e && (e.code === 'auth_required' || e.status === 401 || e.code === 'forbidden')) { RR.onLoggedOut(); return; }
        body.innerHTML = '<div class="card muted center">Не удалось загрузить данные. <button type="button" data-aact="reload" style="color:var(--accent2);font-weight:700">Обновить</button></div>';
      }
    },

    /* ---------------- HOME / DASHBOARD ---------------- */
    async _home(body) {
      const d = await RR.Api.get('/api/admin/dashboard');
      this._setBadge('adm-bk-badge', (d.bookingsNew || 0) + (d.bookingsPending || 0));
      this._setBadge('adm-bell-badge', 0);
      const wa = d.weekAttendance || { present: 0, total: 0, percent: 0 };
      const attn = d.attention || [];
      const groupsHtml = (d.groups || []).map(g => {
        const pct = g.max ? Math.round(g.members / g.max * 100) : 0;
        return '<div style="padding:10px 0;border-bottom:1px solid var(--line)">' +
          '<div style="display:flex;justify-content:space-between;font-size:14px"><b>' + RR.esc(g.name) + '</b><span class="muted">' + g.members + ' / ' + g.max + '</span></div>' +
          '<div class="bar"><i class="' + (pct >= 90 ? 'a' : '') + '" style="width:' + Math.min(100, pct) + '%"></i></div></div>';
      }).join('');
      const attnHtml = attn.length
        ? attn.map(a => '<button type="button" class="list-card" data-aact="open-student" data-id="' + RR.esc(a.id) + '"><span class="avatar ' + RR.avatarColor(a.name) + '" style="width:42px;height:42px;font-size:14px">' + RR.esc(RR.initials(a.name)) + '</span><span class="tinfo"><span class="tt" style="display:block">' + RR.esc(a.name) + '</span><span class="ts">' + RR.esc(a.groupName || 'без группы') + ' · пропусков за месяц: ' + a.absences + '</span></span></button>').join('')
        : '<div class="card muted">Учеников с частыми пропусками сейчас нет.</div>';
      const recentHtml = (d.recentBookings || []).map(b =>
        '<button type="button" class="list-card" data-aact="open-booking" data-id="' + RR.esc(b.id) + '">' +
        '<span class="avatar ' + RR.avatarColor(b.name) + '" style="width:42px;height:42px;font-size:14px">' + RR.esc(RR.initials(b.name)) + '</span>' +
        '<span class="tinfo"><span class="tt" style="display:block">' + RR.esc(b.name) + '</span><span class="ts">' + RR.esc(RR.fmtDateTime(b.createdAt)) + (b.groupName ? ' · ' + RR.esc(b.groupName) : '') + '</span></span>' + RR.statusPill(b.status) + '</button>').join('')
        || '<div class="card muted">Заявок пока нет.</div>';
      const auditHtml = (d.recentAudit || []).map(a =>
        '<div class="kv"><span class="k">' + RR.esc(AUDIT_LABEL[a.action] || a.action) + '</span><span class="v" style="font-weight:400;color:var(--muted);font-size:12px">' + RR.esc(RR.fmtDateTime(a.ts)) + '</span></div>').join('');
      body.innerHTML =
        '<div class="dash-grid">' +
          '<div class="dash-card"><div class="dc-n">' + d.studentsActive + '</div><div class="dc-l">активных учеников</div></div>' +
          '<button type="button" class="dash-card accent" data-aact="tab" data-tab="bookings" style="text-align:left"><div class="dc-n">' + (d.bookingsNew || 0) + '</div><div class="dc-l">новых заявок</div></button>' +
          '<div class="dash-card"><div class="dc-n">' + (d.upcoming48h || 0) + '</div><div class="dc-l">тренировок сегодня–завтра</div></div>' +
          '<div class="dash-card"><div class="dc-n">' + wa.percent + '%</div><div class="dc-l">посещаемость недели</div><div class="bar"><i class="g" style="width:' + wa.percent + '%"></i></div></div>' +
        '</div>' +
        '<div class="h3">Требуют внимания</div>' + attnHtml +
        '<div class="h3">Последние заявки</div>' + recentHtml +
        '<div class="h3">Заполненность групп</div><div class="card" style="padding-top:6px;padding-bottom:6px">' + (groupsHtml || '<span class="muted">Групп пока нет</span>') + '</div>' +
        '<div class="h3">События</div><div class="card">' + (auditHtml || '<span class="muted">Событий пока нет</span>') + '</div>';
    },

    /* ---------------- BOOKINGS ---------------- */
    async _bookings(body) {
      const chips = [['all', 'Все'], ['new', 'Новые'], ['pending', 'Ожидают'], ['confirmed', 'Подтверждены'], ['rejected', 'Отклонены'], ['cancelled', 'Отменены'], ['visited', 'Состоялись']];
      body.innerHTML =
        '<div class="searchbar mb12"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg><input id="adm-bk-q" placeholder="Поиск по имени или телефону" value="' + RR.esc(this.bkQ) + '"></div>' +
        '<div class="tabs mb12">' + chips.map(c => '<button type="button" class="tab' + (this.bkFilter === c[0] ? ' active' : '') + '" data-aact="bk-filter" data-f="' + c[0] + '">' + c[1] + '</button>').join('') + '</div>' +
        '<div id="adm-bk-list"><div class="skel" style="height:76px;margin-bottom:10px"></div><div class="skel" style="height:76px"></div></div>';
      const qInp = body.querySelector('#adm-bk-q');
      let deb = null;
      qInp.addEventListener('input', () => { clearTimeout(deb); deb = setTimeout(() => { this.bkQ = qInp.value.trim(); this._renderBookingsList(); }, 350); });
      await this._renderBookingsList();
    },
    async _renderBookingsList() {
      const box = document.getElementById('adm-bk-list');
      if (!box) return;
      try {
        const params = [];
        if (this.bkFilter !== 'all') params.push('status=' + encodeURIComponent(this.bkFilter));
        if (this.bkQ) params.push('q=' + encodeURIComponent(this.bkQ));
        const data = await RR.Api.get('/api/admin/bookings' + (params.length ? '?' + params.join('&') : ''));
        const list = data.bookings || [];
        if (!list.length) {
          box.innerHTML = '<div class="empty">' + RR.fightCard('Тихо в зале', 'новых заявок нет') + '<b style="margin-top:12px">Заявок нет</b>В этой категории пока пусто.</div>';
          RR.initFighters(box);
          return;
        }
        box.innerHTML = list.map(b => {
          const tr = b.training ? (RR.fmtDate(b.training.date) + ' · ' + b.training.timeStart) : (b.groupName || 'без даты');
          return '<button type="button" class="list-card" data-aact="open-booking" data-id="' + RR.esc(b.id) + '">' +
            '<span class="avatar ' + RR.avatarColor(b.name) + '">' + RR.esc(RR.initials(b.name)) + '</span>' +
            '<span class="tinfo"><span class="tt" style="display:block">' + RR.esc(b.name) + '</span>' +
            '<span class="ts">' + RR.esc(tr) + '</span></span>' +
            '<span class="dcol">' + RR.esc(b.phone || '') + '</span>' +
            '<span class="dcol d-create">' + RR.esc(RR.fmtDateTime(b.createdAt)) + '</span>' +
            RR.statusPill(b.status) + '</button>';
        }).join('');
      } catch (e) {
        box.innerHTML = '<div class="card muted">Не удалось загрузить заявки.</div>';
      }
    },

    async openBooking(id) {
      let data;
      try { data = await RR.Api.get('/api/admin/bookings'); }
      catch (e) { RR.toast(RR.errText(e), true); return; }
      const b = (data.bookings || []).find(x => x.id === id);
      if (!b) { RR.toast('Заявка не найдена'); return; }
      const groupsRes = await RR.Api.get('/api/admin/groups').catch(() => ({ groups: [] }));
      const groups = groupsRes.groups || [];
      const age = RR._ageFrom(b.birthDate);
      const kv = (k, v) => v ? '<div class="kv"><span class="k">' + RR.esc(k) + '</span><span class="v">' + RR.esc(v) + '</span></div>' : '';
      const entry = RR.Modal.open({
        title: 'Заявка ученика', width: 660,
        content:
          '<div id="bk-detail-top"></div>' +
          '<div class="card">' +
            '<div class="cab-user" style="margin-bottom:8px"><span class="avatar ' + RR.avatarColor(b.name) + '">' + RR.esc(RR.initials(b.name)) + '</span>' +
            '<span style="flex:1;min-width:0"><b style="font-size:17px">' + RR.esc(b.name) + '</b><div class="muted small">' + RR.esc(RR.fmtDateTime(b.createdAt)) + '</div></span>' + RR.statusPill(b.status) + '</div>' +
            kv('Телефон', b.phone) + kv('Почта', b.email) +
            kv('Дата рождения', b.birthDate ? RR.fmtDateFull(b.birthDate) + (age !== null ? ' (' + age + ' лет)' : '') : '') +
            kv('Опыт', b.experience) + kv('Направление', b.direction) + kv('Группа', b.groupName) +
            (b.training ? kv('Тренировка', RR.fmtDateFull(b.training.date) + ' · ' + b.training.timeStart) : '') +
            (age !== null && age < 18 ? kv('Родитель', b.parentName) + kv('Телефон родителя', b.parentPhone) : '') +
            kv('Комментарий ученика', b.comment) +
          '</div>' +
          '<div class="field mt16"><label for="bk-ocomment">Внутренний комментарий (виден только владельцу)</label>' +
          '<textarea class="inp" id="bk-ocomment" placeholder="Заметка к заявке…">' + RR.esc(b.ownerComment || '') + '</textarea></div>' +
          '<div class="field mt12"><label for="bk-group">Группа при подтверждении</label>' +
          '<select class="inp" id="bk-group">' + groups.map(g => '<option value="' + RR.esc(g.id) + '"' + (g.id === b.groupId ? ' selected' : '') + '>' + RR.esc(g.name) + (g.active ? '' : ' (неактивна)') + '</option>').join('') + '</select></div>' +
          '<div class="err-t hide" id="bk-err"></div>',
        footer: '<a class="btn btn-dark auto" href="tel:' + RR.esc((b.phone || '').replace(/[^\d+]/g, '')) + '" style="flex:none;text-decoration:none">' + IC.phone + '</a>' +
          '<button type="button" class="btn btn-ghost auto" data-aact="bk-status" data-id="' + RR.esc(b.id) + '" data-st="pending">Ожидание</button>' +
          '<button type="button" class="btn btn-primary" data-aact="bk-confirm" data-id="' + RR.esc(b.id) + '">Подтвердить</button>',
        onOpen(en) {
          en.bodyEl.querySelector('#bk-ocomment').addEventListener('change', async (ev) => {
            try {
              await RR.Api.patch('/api/admin/bookings/' + encodeURIComponent(b.id), { ownerComment: ev.target.value.trim() });
              RR.toast('Комментарий сохранён');
            } catch (e) { RR.toast(RR.errText(e), true); }
          });
        },
      });
      entry.bodyEl.dataset.bookingId = b.id;
    },

    async bookingAction(id, status, groupId) {
      try {
        const res = await RR.Api.patch('/api/admin/bookings/' + encodeURIComponent(id), { status, groupId: groupId || undefined });
        RR.toast(status === 'confirmed' ? 'Заявка подтверждена' : 'Статус обновлён: ' + (RR.STATUS_LABEL[status] || status));
        if (status === 'confirmed' && res.tempPw) {
          const top = RR.Modal.top();
          if (top) {
            const holder = top.bodyEl.querySelector('#bk-detail-top');
            if (holder) {
              holder.innerHTML = '<div class="tempbox" style="margin:0 0 14px"><div class="small" style="color:var(--text)">' +
                (res.createdUser ? 'Создан кабинет ученика. Передайте ему логин (телефон) и временный пароль — сменит после первого входа:' : 'Ученик найден в базе. Временный пароль не требуется.') +
                '</div><div class="tpw">' + RR.esc(res.tempPw) + '</div>' +
                '<button type="button" class="btn btn-dark btn-sm" data-aact="copy-temp" data-pw="' + RR.esc(res.tempPw) + '">Копировать пароль</button></div>';
            }
            RR.Modal.setFooter('<button type="button" class="btn btn-primary" data-mclose2>Готово</button>');
            const btn = RR.Modal.top().footEl.querySelector('[data-mclose2]');
            if (btn) btn.addEventListener('click', () => RR.Modal.closeTop());
          }
        } else {
          RR.Modal.closeTop();
        }
        this._renderBookingsList();
        RR.Api.get('/api/auth/me').then(me => { if (me.dashboard) this._setBadge('adm-bk-badge', me.dashboard.bookingsNew || 0); }).catch(() => {});
      } catch (e) {
        const top = RR.Modal.top();
        if (top) {
          const errEl = top.bodyEl.querySelector('#bk-err');
          if (errEl) { errEl.textContent = RR.errText(e); errEl.classList.remove('hide'); }
        }
        RR.toast(RR.errText(e), true);
      }
      return false;
    },

    /* ---------------- STUDENTS ---------------- */
    async _students(body) {
      const groupsRes = await RR.Api.get('/api/admin/groups').catch(() => ({ groups: [] }));
      const groups = groupsRes.groups || [];
      body.innerHTML =
        '<div style="display:flex;gap:10px;align-items:center;margin-bottom:12px">' +
          '<div class="searchbar" style="flex:1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg><input id="adm-stu-q" placeholder="Имя, телефон или почта" value="' + RR.esc(this.stuQ) + '"></div>' +
          '<button type="button" class="btn btn-primary btn-sm" data-aact="stu-create" style="min-height:50px">+ Ученик</button></div>' +
        '<div class="tabs mb12">' +
          '<button type="button" class="tab' + (!this.stuGroup ? ' active' : '') + '" data-aact="stu-gfilter" data-f="">Все группы</button>' +
          groups.map(g => '<button type="button" class="tab' + (this.stuGroup === g.id ? ' active' : '') + '" data-aact="stu-gfilter" data-f="' + RR.esc(g.id) + '">' + RR.esc(g.name) + '</button>').join('') +
        '</div>' +
        '<div class="tabs mb12">' +
          '<button type="button" class="tab' + (!this.stuStatus ? ' active' : '') + '" data-aact="stu-sfilter" data-f="">Все</button>' +
          '<button type="button" class="tab' + (this.stuStatus === 'active' ? ' active' : '') + '" data-aact="stu-sfilter" data-f="active">Активные</button>' +
          '<button type="button" class="tab' + (this.stuStatus === 'suspended' ? ' active' : '') + '" data-aact="stu-sfilter" data-f="suspended">Приостановленные</button>' +
        '</div>' +
        '<div id="adm-stu-list"><div class="skel" style="height:70px;margin-bottom:10px"></div><div class="skel" style="height:70px"></div></div>';
      const qInp = body.querySelector('#adm-stu-q');
      let deb = null;
      qInp.addEventListener('input', () => { clearTimeout(deb); deb = setTimeout(() => { this.stuQ = qInp.value.trim(); this._renderStudentsList(); }, 350); });
      await this._renderStudentsList();
    },
    async _renderStudentsList() {
      const box = document.getElementById('adm-stu-list');
      if (!box) return;
      try {
        const params = [];
        if (this.stuQ) params.push('q=' + encodeURIComponent(this.stuQ));
        if (this.stuGroup) params.push('groupId=' + encodeURIComponent(this.stuGroup));
        if (this.stuStatus) params.push('status=' + encodeURIComponent(this.stuStatus));
        const data = await RR.Api.get('/api/admin/students' + (params.length ? '?' + params.join('&') : ''));
        const list = data.students || [];
        if (!list.length) {
          box.innerHTML = '<div class="empty"><b>Учеников не найдено</b>Добавьте вручную или измените фильтр.</div>';
          return;
        }
        box.innerHTML = list.map(s =>
          '<button type="button" class="list-card" data-aact="open-student" data-id="' + RR.esc(s.id) + '">' +
          '<span class="avatar ' + RR.avatarColor(s.name) + '">' + RR.esc(RR.initials(s.name)) + '</span>' +
          '<span class="tinfo"><span class="tt" style="display:block">' + RR.esc(s.name) + (s.status === 'suspended' ? ' <span class="pill mk-absent" style="margin-left:4px">приостановлен</span>' : '') + '</span>' +
          '<span class="ts">' + RR.esc(s.groupName || 'без группы') + '</span></span>' +
          '<span class="dcol">' + RR.esc(s.phone || '—') + '</span>' +
          '<span class="dcol d-att">посещений: ' + s.attended + '</span>' +
          '<span style="color:var(--muted2)">' + IC.chev + '</span></button>').join('');
      } catch (e) {
        box.innerHTML = '<div class="card muted">Не удалось загрузить учеников.</div>';
      }
    },

    async openStudent(id) {
      let data;
      try { data = await RR.Api.get('/api/admin/students/' + encodeURIComponent(id)); }
      catch (e) { RR.toast(RR.errText(e), true); return; }
      const s = data.student;
      const groupsRes = await RR.Api.get('/api/admin/groups').catch(() => ({ groups: [] }));
      const groups = groupsRes.groups || [];
      const age = RR._ageFrom(s.birthDate);
      const hist = (s.trainings || []).slice(0, 12).map(t =>
        '<div class="kv"><span class="k">' + RR.esc(RR.fmtDate(t.date)) + (t.date ? ' · ' + RR.esc(t.timeStart) : '') + '</span>' + RR.attPill(t.mark) + '</div>').join('');
      const pays = (s.payments || []).slice(0, 5).map(p =>
        '<div class="kv"><span class="k">' + RR.esc(p.periodText || 'Занятия') + ' · ' + RR.esc(RR.fmtDate(p.date)) + '</span><span class="v">' + RR.money(p.amount) + '</span></div>').join('');
      const entry = RR.Modal.open({
        title: 'Карточка ученика', width: 680,
        content:
          '<div class="cab-user mb12"><span class="avatar ' + RR.avatarColor(s.name) + '" style="width:54px;height:54px;font-size:18px">' + RR.esc(RR.initials(s.name)) + '</span>' +
          '<span style="flex:1;min-width:0"><b style="font-size:17px">' + RR.esc(s.name) + '</b><div class="muted small">' + RR.esc(s.groupName || 'без группы') + (s.status === 'suspended' ? ' · приостановлен' : '') + '</div></span>' +
          '<a class="icon-btn" href="tel:' + RR.esc((s.phone || '').replace(/[^\d+]/g, '')) + '" aria-label="Позвонить">' + IC.phone + '</a></div>' +
          '<div class="card">' +
            '<div class="kv"><span class="k">Телефон</span><span class="v">' + RR.esc(s.phone || '—') + '</span></div>' +
            '<div class="kv"><span class="k">Почта</span><span class="v">' + RR.esc(s.email || '—') + '</span></div>' +
            '<div class="kv"><span class="k">Дата рождения</span><span class="v">' + RR.esc(s.birthDate ? RR.fmtDateFull(s.birthDate) + (age !== null ? ' (' + age + ' лет)' : '') : '—') + '</span></div>' +
            '<div class="kv"><span class="k">Опыт</span><span class="v">' + RR.esc(s.experience || '—') + '</span></div>' +
            (s.parentName ? '<div class="kv"><span class="k">Родитель</span><span class="v">' + RR.esc(s.parentName) + ' · ' + RR.esc(s.parentPhone || '') + '</span></div>' : '') +
            '<div class="kv"><span class="k">Был(а) / пропуски / уваж.</span><span class="v">' + s.attended + ' / ' + s.absent + ' / ' + s.excused + '</span></div>' +
            (s.lastPayment ? '<div class="kv"><span class="k">Последняя оплата</span><span class="v">' + RR.money(s.lastPayment.amount) + ' · ' + RR.esc(s.lastPayment.periodText || '') + '</span></div>' : '') +
          '</div>' +
          '<div class="field mt16"><label for="stu-group">Перевести в группу</label>' +
          '<select class="inp" id="stu-group"><option value="">Без группы</option>' + groups.map(g => '<option value="' + RR.esc(g.id) + '"' + (g.id === s.groupId ? ' selected' : '') + '>' + RR.esc(g.name) + '</option>').join('') + '</select></div>' +
          '<div class="field mt12"><label for="stu-note">Заметка тренера (приватная)</label><textarea class="inp" id="stu-note" placeholder="Особенности, цели, рекомендации…">' + RR.esc(s.coachNote || '') + '</textarea></div>' +
          (hist ? '<div class="h3">История посещений</div><div class="card">' + hist + '</div>' : '') +
          (pays ? '<div class="h3">Оплаты</div><div class="card">' + pays + '</div>' : ''),
        footer: '<button type="button" class="btn btn-ghost auto" data-aact="stu-toggle-status" data-id="' + RR.esc(s.id) + '" data-st="' + (s.status === 'suspended' ? 'active' : 'suspended') + '">' + (s.status === 'suspended' ? 'Активировать' : 'Приостановить') + '</button>' +
          '<button type="button" class="btn btn-dark auto" data-aact="stu-edit" data-id="' + RR.esc(s.id) + '">Изменить</button>' +
          '<button type="button" class="btn btn-primary auto" data-aact="stu-save-quick" data-id="' + RR.esc(s.id) + '">Сохранить</button>',
      });
      entry.bodyEl.dataset.studentId = s.id;
    },

    studentForm(id) {
      const self = this;
      const isEdit = !!id;
      const run = async () => {
        let groups = [];
        let s = null;
        try {
          const gr = await RR.Api.get('/api/admin/groups'); groups = gr.groups || [];
          if (isEdit) { const d = await RR.Api.get('/api/admin/students/' + encodeURIComponent(id)); s = d.student; }
        } catch (e) { RR.toast(RR.errText(e), true); return; }
        const v = (f) => s ? RR.esc(s[f] || '') : '';
        const entry = RR.Modal.open({
          title: isEdit ? 'Изменить ученика' : 'Новый ученик', width: 640,
          content:
            '<form class="form" id="adm-stu-form" novalidate>' +
              '<div class="field"><label>Имя и фамилия</label><input class="inp" id="sf-name" value="' + v('name') + '" placeholder="Имя ученика"></div>' +
              '<div class="two"><div class="field"><label>Телефон</label><input class="inp" id="sf-phone" type="tel" inputmode="tel" value="' + v('phone') + '" placeholder="+7 ___ ___-__-__"></div>' +
              '<div class="field"><label>Почта</label><input class="inp" id="sf-email" type="email" value="' + v('email') + '" placeholder="you@example.ru"></div></div>' +
              '<div class="two"><div class="field"><label>Дата рождения</label><input class="inp" id="sf-birth" type="date" value="' + v('birthDate') + '"></div>' +
              '<div class="field"><label>Опыт</label><select class="inp" id="sf-exp"><option value="">Выберите…</option>' +
                ['Нет опыта', 'Занимался раньше', 'Есть спортивная подготовка'].map(x => '<option' + (s && s.experience === x ? ' selected' : '') + '>' + x + '</option>').join('') + '</select></div></div>' +
              '<div class="two"><div class="field"><label>Имя родителя</label><input class="inp" id="sf-pname" value="' + v('parentName') + '"></div>' +
              '<div class="field"><label>Телефон родителя</label><input class="inp" id="sf-pphone" type="tel" inputmode="tel" value="' + v('parentPhone') + '"></div></div>' +
              '<div class="field"><label>Группа</label><select class="inp" id="sf-group"><option value="">Без группы</option>' +
                groups.map(g => '<option value="' + RR.esc(g.id) + '"' + (s && g.id === s.groupId ? ' selected' : '') + '>' + RR.esc(g.name) + '</option>').join('') + '</select></div>' +
              '<div class="field"><label>Заметка тренера</label><textarea class="inp" id="sf-note" placeholder="Необязательно">' + v('coachNote') + '</textarea></div>' +
              (isEdit ? '<div class="field"><label>Статус</label><select class="inp" id="sf-status"><option value="active"' + (s.status === 'active' ? ' selected' : '') + '>Активен</option><option value="suspended"' + (s.status === 'suspended' ? ' selected' : '') + '>Приостановлен</option></select></div>' : '') +
              '<div class="err-t hide" id="sf-err"></div>' +
              (isEdit ? '' : '<p class="hint">После создания покажем временный пароль для первого входа ученика.</p>') +
            '</form>',
          footer: '<button type="button" class="btn btn-primary" id="sf-submit">' + (isEdit ? 'Сохранить изменения' : 'Создать ученика') + '</button>',
          onOpen(en) {
            const ph = en.bodyEl.querySelector('#sf-phone');
            ph.addEventListener('input', () => { ph.value = RR.fmtPhoneLive(ph.value); });
            const pp = en.bodyEl.querySelector('#sf-pphone');
            pp.addEventListener('input', () => { pp.value = RR.fmtPhoneLive(pp.value); });
            en.footEl.querySelector('#sf-submit').addEventListener('click', async () => {
              const errEl = en.bodyEl.querySelector('#sf-err');
              const fail = (m) => { errEl.textContent = m; errEl.classList.remove('hide'); };
              const payload = {
                name: en.bodyEl.querySelector('#sf-name').value.trim(),
                phone: en.bodyEl.querySelector('#sf-phone').value.trim(),
                email: en.bodyEl.querySelector('#sf-email').value.trim(),
                birthDate: en.bodyEl.querySelector('#sf-birth').value,
                experience: en.bodyEl.querySelector('#sf-exp').value,
                parentName: en.bodyEl.querySelector('#sf-pname').value.trim(),
                parentPhone: en.bodyEl.querySelector('#sf-pphone').value.trim(),
                groupId: en.bodyEl.querySelector('#sf-group').value,
                coachNote: en.bodyEl.querySelector('#sf-note').value.trim(),
              };
              const stSel = en.bodyEl.querySelector('#sf-status');
              if (stSel) payload.status = stSel.value;
              if (payload.name.length < 2) return fail('Укажите имя ученика.');
              if (payload.phone.replace(/\D/g, '').length < 10) return fail('Укажите телефон ученика полностью.');
              const btn = en.footEl.querySelector('#sf-submit');
              btn.disabled = true; btn.innerHTML = '<span class="spin"></span>';
              try {
                if (isEdit) {
                  await RR.Api.patch('/api/admin/students/' + encodeURIComponent(id), payload);
                  RR.toast('Данные ученика сохранены');
                  RR.Modal.closeTop();
                  self._renderStudentsList();
                } else {
                  const res = await RR.Api.post('/api/admin/students', payload);
                  en.bodyEl.innerHTML = '<div class="center"><div class="success-ic">' + IC.check + '</div><b>Ученик создан</b></div>' +
                    '<div class="tempbox"><div class="small" style="color:var(--text)">Временный пароль для входа (передайте ученику):</div><div class="tpw">' + RR.esc(res.tempPw) + '</div>' +
                    '<div class="small muted">Логин — телефон ученика. Пароль сменится после первого входа в профиле.</div></div>';
                  RR.Modal.setFooter('<button type="button" class="btn btn-primary" id="sf-done">Готово</button>');
                  en.footEl.querySelector('#sf-done').addEventListener('click', () => { RR.Modal.closeTop(); self._renderStudentsList(); });
                  RR.Modal.setTitle('Ученик добавлен');
                }
              } catch (e2) {
                btn.disabled = false; btn.textContent = isEdit ? 'Сохранить изменения' : 'Создать ученика';
                fail(RR.errText(e2));
              }
            });
          },
        });
        entry._isForm = true;
      };
      run();
    },

    /* ---------------- SCHEDULE ---------------- */
    async _schedule(body) {
      const groupsRes = await RR.Api.get('/api/admin/groups').catch(() => ({ groups: [] }));
      const groups = groupsRes.groups || [];
      body.innerHTML =
        '<div style="display:flex;gap:10px;align-items:center;margin-bottom:12px">' +
          '<button type="button" class="icon-btn" data-aact="sched-prev" aria-label="Предыдущая неделя"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>' +
          '<div style="flex:1;text-align:center;font-weight:800;font-size:14px" id="adm-sched-range"></div>' +
          '<button type="button" class="icon-btn" data-aact="sched-next" aria-label="Следующая неделя"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>' +
          '<button type="button" class="btn btn-primary btn-sm" data-aact="train-create" style="min-height:44px">+ Тренировка</button></div>' +
        '<div class="tabs mb12">' +
          '<button type="button" class="tab' + (!this.schedGroup ? ' active' : '') + '" data-aact="sched-gfilter" data-f="">Все группы</button>' +
          groups.map(g => '<button type="button" class="tab' + (this.schedGroup === g.id ? ' active' : '') + '" data-aact="sched-gfilter" data-f="' + RR.esc(g.id) + '">' + RR.esc(g.name) + '</button>').join('') +
        '</div>' +
        '<div id="adm-sched-list"><div class="skel" style="height:70px;margin-bottom:10px"></div><div class="skel" style="height:70px"></div></div>';
      await this._renderScheduleList();
    },
    async _renderScheduleList() {
      const box = document.getElementById('adm-sched-list');
      const rangeEl = document.getElementById('adm-sched-range');
      if (!box) return;
      const from = this.schedFrom;
      const to = RR.addDays(from, 6);
      if (rangeEl) rangeEl.textContent = RR.fmtDate(from) + ' — ' + RR.fmtDate(to);
      try {
        let q = '/api/admin/trainings?from=' + from + '&to=' + to;
        if (this.schedGroup) q += '&groupId=' + encodeURIComponent(this.schedGroup);
        const data = await RR.Api.get(q);
        const list = data.trainings || [];
        const byDay = {};
        list.forEach(t => { (byDay[t.date] = byDay[t.date] || []).push(t); });
        const days = [];
        for (let i = 0; i < 7; i++) days.push(RR.addDays(from, i));
        box.innerHTML = days.map(date => {
          const rows = (byDay[date] || []).map(t => {
            const stCls = t.status === 'cancelled' ? 'mk-absent' : t.status === 'done' ? 'mk-present' : '';
            return '<button type="button" class="list-card" data-aact="open-training" data-id="' + RR.esc(t.id) + '">' +
              '<div class="tdate"><div class="tdate-d">' + RR.dayNum(date) + '</div><div class="tdate-w">' + RR.weekdayShort(date) + '</div></div>' +
              '<span class="tinfo"><span class="tt" style="display:block;font-size:14px">' + RR.esc(t.timeStart) + (t.timeEnd ? '–' + RR.esc(t.timeEnd) : '') + (t.title ? ' · ' + RR.esc(t.title) : '') + '</span>' +
              '<span class="ts">' + RR.esc(t.groupName) + ' · записано ' + t.bookedCount + ' из ' + t.limit + '</span></span>' +
              '<span class="pill ' + stCls + '">' + RR.esc(TRAINING_STATUS[t.status] || t.status) + '</span></button>';
          }).join('');
          return '<div class="sched-day"><div class="day-head"><span class="dh-d">' + RR.esc(RR.weekday(date)) + '</span><span class="dh-w">' + RR.esc(RR.fmtDate(date)) + '</span></div>' +
            (rows || '<div class="sched-empty">нет тренировок</div>') + '</div>';
        }).join('');
      } catch (e) {
        box.innerHTML = '<div class="card muted">Не удалось загрузить расписание.</div>';
      }
    },

    trainingForm(trainingId) {
      const self = this;
      const run = async () => {
        const gr = await RR.Api.get('/api/admin/groups').catch(() => ({ groups: [] }));
        const groups = gr.groups || [];
        const isEdit = !!trainingId;
        let t = null;
        if (isEdit) {
          const all = await RR.Api.get('/api/admin/trainings?from=' + RR.addDays(RR.todayStr(), -60) + '&to=' + RR.addDays(RR.todayStr(), 60)).catch(() => ({ trainings: [] }));
          t = (all.trainings || []).find(x => x.id === trainingId) || null;
          if (!t) { RR.toast('Тренировка не найдена'); return; }
        }
        const entry = RR.Modal.open({
          title: isEdit ? 'Тренировка' : 'Новая тренировка', width: 720,
          content:
            '<form class="form" id="adm-tr-form" novalidate>' +
              '<div class="field"><label>Группа</label><select class="inp" id="tf-group" ' + (isEdit ? 'disabled' : '') + '>' +
                groups.map(g => '<option value="' + RR.esc(g.id) + '"' + (t && g.id === t.groupId ? ' selected' : '') + '>' + RR.esc(g.name) + '</option>').join('') + '</select></div>' +
              '<div class="two">' +
                '<div class="field"><label>Дата</label><input class="inp" id="tf-date" type="date" value="' + RR.esc(t && t.date ? t.date : RR.todayStr()) + '"></div>' +
                '<div class="field"><label>Лимит мест</label><input class="inp" id="tf-limit" type="number" min="1" max="60" value="' + (t ? t.limit : 15) + '"></div>' +
              '</div>' +
              '<div class="two">' +
                '<div class="field"><label>Начало</label><input class="inp" id="tf-start" type="time" value="' + RR.esc(t ? t.timeStart : '19:00') + '"></div>' +
                '<div class="field"><label>Окончание</label><input class="inp" id="tf-end" type="time" value="' + RR.esc(t ? (t.timeEnd || '') : '20:30') + '"></div>' +
              '</div>' +
              '<div class="field"><label>Название / тема <span style="text-transform:none;letter-spacing:0">(необязательно)</span></label><input class="inp" id="tf-title" value="' + RR.esc(t ? (t.title || '') : '') + '" placeholder="Например: техника ударов"></div>' +
              (isEdit ? '<div class="field"><label>Статус</label><select class="inp" id="tf-status">' +
                Object.keys(TRAINING_STATUS).map(s => '<option value="' + s + '"' + (t.status === s ? ' selected' : '') + '>' + TRAINING_STATUS[s] + '</option>').join('') + '</select>' +
                '<div class="hint">При отмене или переносе участники получат уведомление.</div></div>' : '') +
              '<div class="err-t hide" id="tf-err"></div>' +
            '</form>' +
            (isEdit ? '<div id="tf-att"></div>' : ''),
          footer: isEdit
            ? '<button type="button" class="btn btn-danger auto" id="tf-cancel" style="flex:none">Отменить тренировку</button><button type="button" class="btn btn-primary" id="tf-save">Сохранить</button>'
            : '<button type="button" class="btn btn-primary" id="tf-create">Создать тренировку</button>',
          onOpen(en) {
            const fail = (m) => { const x = en.bodyEl.querySelector('#tf-err'); x.textContent = m; x.classList.remove('hide'); };
            const saveBtn = en.footEl.querySelector(isEdit ? '#tf-save' : '#tf-create');
            saveBtn.addEventListener('click', async () => {
              const payload = {
                date: en.bodyEl.querySelector('#tf-date').value,
                timeStart: en.bodyEl.querySelector('#tf-start').value,
                timeEnd: en.bodyEl.querySelector('#tf-end').value,
                title: en.bodyEl.querySelector('#tf-title').value.trim(),
                limit: +en.bodyEl.querySelector('#tf-limit').value || 15,
              };
              if (!payload.date) return fail('Укажите дату тренировки.');
              saveBtn.disabled = true; saveBtn.innerHTML = '<span class="spin"></span>';
              try {
                if (isEdit) {
                  payload.status = en.bodyEl.querySelector('#tf-status').value;
                  await RR.Api.patch('/api/admin/trainings/' + encodeURIComponent(t.id), payload);
                  RR.toast('Тренировка обновлена');
                } else {
                  payload.groupId = en.bodyEl.querySelector('#tf-group').value;
                  await RR.Api.post('/api/admin/trainings', payload);
                  RR.toast('Тренировка создана');
                }
                RR.Modal.closeTop();
                self._renderScheduleList();
              } catch (e2) {
                saveBtn.disabled = false; saveBtn.textContent = isEdit ? 'Сохранить' : 'Создать тренировку';
                fail(RR.errText(e2));
              }
            });
            if (isEdit) {
              const cancelBtn = en.footEl.querySelector('#tf-cancel');
              if (cancelBtn) cancelBtn.addEventListener('click', async () => {
                try {
                  await RR.Api.patch('/api/admin/trainings/' + encodeURIComponent(t.id), { status: 'cancelled' });
                  RR.toast('Тренировка отменена, участники уведомлены');
                  RR.Modal.closeTop();
                  self._renderScheduleList();
                } catch (e2) { RR.toast(RR.errText(e2), true); }
              });
              self._loadAttendance(en, t.id);
            }
          },
        });
        return entry;
      };
      run();
    },

    async _loadAttendance(entry, trainingId) {
      const box = entry.bodyEl.querySelector('#tf-att');
      if (!box) return;
      box.innerHTML = '<div class="h3">Посещаемость</div><div class="skel" style="height:70px"></div>';
      try {
        const data = await RR.Api.get('/api/admin/trainings/' + encodeURIComponent(trainingId) + '/attendance');
        const roster = data.roster || [];
        const btn = (mark, label, cur) => '<button type="button" class="att-btn' + (cur === mark ? ' sel ' + mark : '') + '" data-aact="att-set" data-tid="' + RR.esc(trainingId) + '" data-mark="' + mark + '">' + label + '</button>';
        box.innerHTML = '<div class="h3">Посещаемость <span class="muted" style="font-size:12px;text-transform:none;letter-spacing:0">· отметки сохраняются сразу</span></div>' +
          (roster.length
            ? '<div class="card">' + roster.map(r =>
                '<div class="att-row" data-att-row="' + RR.esc(r.user.id) + '">' +
                '<span class="avatar ' + RR.avatarColor(r.user.name) + '" style="width:40px;height:40px;font-size:13px">' + RR.esc(RR.initials(r.user.name)) + '</span>' +
                '<span class="tinfo"><span class="tt" style="display:block;font-size:14px">' + RR.esc(r.user.name) + '</span></span>' +
                '<span class="att-btns">' +
                  '<button type="button" class="att-btn' + (r.mark === 'present' ? ' sel present' : '') + '" data-aact="att-set" data-tid="' + RR.esc(trainingId) + '" data-user="' + RR.esc(r.user.id) + '" data-mark="present">Был</button>' +
                  '<button type="button" class="att-btn' + (r.mark === 'absent' ? ' sel absent' : '') + '" data-aact="att-set" data-tid="' + RR.esc(trainingId) + '" data-user="' + RR.esc(r.user.id) + '" data-mark="absent">Нет</button>' +
                  '<button type="button" class="att-btn' + (r.mark === 'excused' ? ' sel excused' : '') + '" data-aact="att-set" data-tid="' + RR.esc(trainingId) + '" data-user="' + RR.esc(r.user.id) + '" data-mark="excused">Уваж.</button>' +
                '</span></div>').join('') + '</div>' +
              '<button type="button" class="btn btn-dark btn-block mt12" data-aact="att-bulk" data-tid="' + RR.esc(trainingId) + '">Все присутствовали</button>'
            : '<div class="card muted">В составе пока нет учеников. Назначьте группу ученикам в их карточках.</div>');
      } catch (e) {
        box.innerHTML = '<div class="card muted">Не удалось загрузить состав.</div>';
      }
    },

    /* ---------------- MORE / SUBPANELS ---------------- */
    _more(body) {
      const row = (target, title, sub) =>
        '<button type="button" class="list-card" data-aact="more-open" data-target="' + target + '">' +
        '<span class="tinfo"><span class="tt" style="display:block">' + title + '</span>' + (sub ? '<span class="ts">' + sub + '</span>' : '') + '</span>' +
        '<span style="color:var(--muted2)">' + IC.chev + '</span></button>';
      body.innerHTML =
        row('groups', 'Группы', 'название, лимит, дни и стоимость') +
        row('announcements', 'Объявления', 'всем, группе или отдельным ученикам') +
        row('finances', 'Финансы', 'ручной учёт оплат без онлайн-платежей') +
        row('settings', 'Настройки сайта', 'тексты, фото, тренер, контакты, направления') +
        row('audit', 'Журнал событий', 'кто и что менял в кабинете') +
        '<button type="button" class="btn btn-danger btn-block mt24" data-aact="logout">Выйти из кабинета</button>';
    },

    async openGroups() {
      const entry = RR.Modal.open({ title: 'Группы', width: 640, content: '<div id="adm-groups-list"><div class="skel" style="height:80px"></div></div>' });
      await this._renderGroupsList(entry);
      RR.Modal.setFooter('<button type="button" class="btn btn-primary" data-aact="group-create">+ Новая группа</button>');
    },
    async _renderGroupsList(entry) {
      const host = entry || RR.Modal.top();
      const box = host ? host.bodyEl.querySelector('#adm-groups-list') : null;
      if (!box) return;
      try {
        const data = await RR.Api.get('/api/admin/groups');
        const list = data.groups || [];
        box.innerHTML = list.length ? list.map(g => {
          const pct = g.maxMembers ? Math.round((g.members || []).length / g.maxMembers * 100) : 0;
          return '<button type="button" class="list-card" data-aact="group-open" data-id="' + RR.esc(g.id) + '">' +
            '<span class="tinfo"><span class="tt" style="display:block">' + RR.esc(g.name) + (g.active ? '' : ' <span class="pill mk-absent">неактивна</span>') + '</span>' +
            '<span class="ts">' + RR.esc(g.direction || '') + (g.ageCategory ? ' · ' + RR.esc(g.ageCategory) : '') + (g.level ? ' · ' + RR.esc(g.level) : '') + '</span>' +
            '<span class="ts" style="display:block">' + (g.members || []).length + ' / ' + g.maxMembers + ' учеников' + (g.price ? ' · ' + RR.money(g.price) : '') + '</span></span>' +
            '<span style="color:var(--muted2)">' + IC.chev + '</span></button>';
        }).join('') : '<div class="empty"><b>Групп пока нет</b>Создайте первую группу кнопкой ниже.</div>';
      } catch (e) { box.innerHTML = '<div class="card muted">Не удалось загрузить группы.</div>'; }
    },

    groupForm(id) {
      const self = this;
      const run = async () => {
        let g = null;
        if (id) {
          const data = await RR.Api.get('/api/admin/groups').catch(() => ({ groups: [] }));
          g = (data.groups || []).find(x => x.id === id) || null;
        }
        const v = f => g ? RR.esc(g[f] != null ? g[f] : '') : '';
        RR.Modal.open({
          title: id ? 'Группа' : 'Новая группа', width: 600,
          content:
            '<form class="form" id="adm-grp-form" novalidate>' +
              '<div class="field"><label>Название группы</label><input class="inp" id="gf-name" value="' + v('name') + '" placeholder="Например: Взрослая группа"></div>' +
              '<div class="two"><div class="field"><label>Направление</label><input class="inp" id="gf-direction" value="' + v('direction') + '" placeholder="Смешанные единоборства (ММА)"></div>' +
              '<div class="field"><label>Возраст</label><input class="inp" id="gf-age" value="' + v('ageCategory') + '" placeholder="14–17 лет"></div></div>' +
              '<div class="two"><div class="field"><label>Уровень</label><input class="inp" id="gf-level" value="' + v('level') + '" placeholder="Начальный"></div>' +
              '<div class="field"><label>Тренер</label><input class="inp" id="gf-coach" value="' + (g ? v('coachName') : 'Роман Рудой') + '"></div></div>' +
              '<div class="two"><div class="field"><label>Лимит учеников</label><input class="inp" id="gf-max" type="number" min="1" max="60" value="' + (g ? g.maxMembers : 15) + '"></div>' +
              '<div class="field"><label>Стоимость, ₽/мес</label><input class="inp" id="gf-price" type="number" min="0" value="' + (g ? g.price : 0) + '"></div></div>' +
              '<label class="checkrow"><input type="checkbox" id="gf-active" ' + (!g || g.active ? 'checked' : '') + '><span>Группа активна (видна на сайте)</span></label>' +
              '<div class="err-t hide" id="gf-err"></div>' +
            '</form>',
          footer: (id ? '<button type="button" class="btn btn-danger auto" id="gf-delete" style="flex:none">Удалить</button>' : '') +
            '<button type="button" class="btn btn-primary" id="gf-save">' + (id ? 'Сохранить' : 'Создать группу') + '</button>',
          onOpen(en) {
            const fail = m => { const x = en.bodyEl.querySelector('#gf-err'); x.textContent = m; x.classList.remove('hide'); };
            en.footEl.querySelector('#gf-save').addEventListener('click', async () => {
              const payload = {
                name: en.bodyEl.querySelector('#gf-name').value.trim(),
                direction: en.bodyEl.querySelector('#gf-direction').value.trim(),
                ageCategory: en.bodyEl.querySelector('#gf-age').value.trim(),
                level: en.bodyEl.querySelector('#gf-level').value.trim(),
                coachName: en.bodyEl.querySelector('#gf-coach').value.trim(),
                maxMembers: +en.bodyEl.querySelector('#gf-max').value || 15,
                price: +en.bodyEl.querySelector('#gf-price').value || 0,
                active: en.bodyEl.querySelector('#gf-active').checked,
              };
              if (payload.name.length < 2) return fail('Укажите название группы.');
              const btn = en.footEl.querySelector('#gf-save');
              btn.disabled = true; btn.innerHTML = '<span class="spin"></span>';
              try {
                if (id) await RR.Api.patch('/api/admin/groups/' + encodeURIComponent(id), payload);
                else await RR.Api.post('/api/admin/groups', payload);
                RR.toast(id ? 'Группа сохранена' : 'Группа создана');
                RR.Modal.closeTop();
                self._renderGroupsList();
              } catch (e2) { btn.disabled = false; btn.textContent = id ? 'Сохранить' : 'Создать группу'; fail(RR.errText(e2)); }
            });
            const del = en.footEl.querySelector('#gf-delete');
            if (del) del.addEventListener('click', async () => {
              if (!confirm('Удалить группу? Ученики и будущие тренировки не должны быть назначены.')) return;
              try {
                await RR.Api.del('/api/admin/groups/' + encodeURIComponent(id));
                RR.toast('Группа удалена');
                RR.Modal.closeTop();
                self._renderGroupsList();
              } catch (e2) { fail(RR.errText(e2)); }
            });
          },
        });
      };
      run();
    },

    async openAnnouncements() {
      const entry = RR.Modal.open({ title: 'Объявления', width: 640, content: '<div id="adm-ann-list"><div class="skel" style="height:80px"></div></div>' });
      await this._renderAnnList(entry);
      RR.Modal.setFooter('<button type="button" class="btn btn-primary" data-aact="ann-create">+ Новое объявление</button>');
    },
    async _renderAnnList(entry) {
      const host = entry || RR.Modal.top();
      const box = host ? host.bodyEl.querySelector('#adm-ann-list') : null;
      if (!box) return;
      try {
        const [ann, groupsRes] = await Promise.all([RR.Api.get('/api/admin/announcements'), RR.Api.get('/api/admin/groups').catch(() => ({ groups: [] }))]);
        const groups = groupsRes.groups || [];
        const audLabel = a => {
          if (!a.audience || a.audience.type === 'all') return 'Всем ученикам';
          if (a.audience.type === 'group') { const g = groups.find(x => x.id === a.audience.groupId); return 'Группе «' + (g ? g.name : '—') + '»'; }
          return 'Отдельным ученикам (' + ((a.audience.userIds || []).length) + ')';
        };
        const list = ann.announcements || [];
        box.innerHTML = list.length ? list.map(a =>
          '<div class="card mb12"><div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><b style="flex:1">' + RR.esc(a.title) + '</b>' +
          '<button type="button" class="btn btn-danger btn-sm" data-aact="ann-delete" data-id="' + RR.esc(a.id) + '">Удалить</button></div>' +
          '<div class="muted small mt8">' + RR.esc(audLabel(a)) + ' · ' + RR.esc(RR.fmtDateTime(a.createdAt)) + '</div>' +
          '<p class="small mt8" style="color:#dfe3e9">' + RR.esc(a.body) + '</p></div>').join('')
          : '<div class="empty"><b>Объявлений нет</b>Создайте первое — оно придёт ученикам уведомлением.</div>';
      } catch (e) { box.innerHTML = '<div class="card muted">Не удалось загрузить объявления.</div>'; }
    },

    async annForm() {
      const self = this;
      let groups = [], students = [];
      try {
        const [gr, st] = await Promise.all([RR.Api.get('/api/admin/groups'), RR.Api.get('/api/admin/students?status=active')]);
        groups = gr.groups || []; students = st.students || [];
      } catch (e) { RR.toast(RR.errText(e), true); return; }
      RR.Modal.open({
        title: 'Новое объявление', width: 660,
        content:
          '<form class="form" id="adm-ann-form" novalidate>' +
            '<div class="field"><label>Заголовок</label><input class="inp" id="an-title" placeholder="Например: Перенос тренировки"></div>' +
            '<div class="field"><label>Текст объявления</label><textarea class="inp" id="an-body" placeholder="Подробности для группы…"></textarea></div>' +
            '<div class="field"><label>Кому отправить</label><select class="inp" id="an-aud">' +
              '<option value="all">Всем ученикам</option><option value="group">Группе</option><option value="users">Отдельным ученикам</option></select></div>' +
            '<div class="field hide" id="an-groupwrap"><label>Группа</label><select class="inp" id="an-group">' +
              groups.map(g => '<option value="' + RR.esc(g.id) + '">' + RR.esc(g.name) + '</option>').join('') + '</select></div>' +
            '<div class="field hide" id="an-userswrap"><label>Ученики</label><div class="card" style="max-height:220px;overflow:auto;padding:8px 14px">' +
              (students.length ? students.map(s => '<label class="checkrow"><input type="checkbox" class="an-user" value="' + RR.esc(s.id) + '"><span>' + RR.esc(s.name) + (s.groupName ? ' · ' + RR.esc(s.groupName) : '') + '</span></label>').join('') : '<span class="muted small">Активных учеников пока нет</span>') +
              '</div></div>' +
            '<div class="field"><label>Фото к объявлению <span style="text-transform:none;letter-spacing:0">(необязательно)</span></label>' +
              '<input class="inp" id="an-photo" placeholder="URL фото или загрузите ниже">' +
              '<button type="button" class="upload-btn mt8" data-photo-btn="an">' + IC.upload + ' Загрузить фото</button>' +
              '<input type="file" id="an-file" accept="image/*" class="hide">' +
              '<div class="ph-preview hide" id="an-prev"><img alt=""></div></div>' +
            '<div class="err-t hide" id="an-err"></div>' +
          '</form>',
        footer: '<button type="button" class="btn btn-primary" id="an-send">Отправить объявление</button>',
        onOpen(en) {
          const aud = en.bodyEl.querySelector('#an-aud');
          const upd = () => {
            en.bodyEl.querySelector('#an-groupwrap').classList.toggle('hide', aud.value !== 'group');
            en.bodyEl.querySelector('#an-userswrap').classList.toggle('hide', aud.value !== 'users');
          };
          aud.addEventListener('change', upd); upd();
          this._bindPhoto(en, 'an');
          en.footEl.querySelector('#an-send').addEventListener('click', async () => {
            const errEl = en.bodyEl.querySelector('#an-err');
            const fail = m => { errEl.textContent = m; errEl.classList.remove('hide'); };
            const title = en.bodyEl.querySelector('#an-title').value.trim();
            const body = en.bodyEl.querySelector('#an-body').value.trim();
            if (title.length < 2 || body.length < 2) return fail('Заполните заголовок и текст.');
            let audience = { type: 'all' };
            if (aud.value === 'group') audience = { type: 'group', groupId: en.bodyEl.querySelector('#an-group').value };
            if (aud.value === 'users') {
              const ids = RR.qsa('.an-user', en.bodyEl).filter(c => c.checked).map(c => c.value);
              if (!ids.length) return fail('Выберите хотя бы одного ученика.');
              audience = { type: 'users', userIds: ids };
            }
            const btn = en.footEl.querySelector('#an-send');
            btn.disabled = true; btn.innerHTML = '<span class="spin"></span>';
            try {
              await RR.Api.post('/api/admin/announcements', { title, body, photo: en.bodyEl.querySelector('#an-photo').value.trim(), audience });
              RR.toast('Объявление отправлено');
              RR.Modal.closeTop();
              self._renderAnnList();
            } catch (e2) { btn.disabled = false; btn.textContent = 'Отправить объявление'; fail(RR.errText(e2)); }
          });
        },
      });
    },

    _bindPhoto(entry, prefix) {
      const btn = entry.bodyEl.querySelector('[data-photo-btn="' + prefix + '"]');
      const file = entry.bodyEl.querySelector('#' + prefix + '-file');
      const urlInp = entry.bodyEl.querySelector('#' + prefix + '-photo');
      const prev = entry.bodyEl.querySelector('#' + prefix + '-prev');
      if (!btn || !file) return;
      btn.addEventListener('click', () => file.click());
      file.addEventListener('change', async () => {
        const f = file.files && file.files[0];
        if (!f) return;
        btn.innerHTML = '<span class="spin"></span> Загружаем…';
        try {
          const url = await RR.uploadPhoto(f);
          if (urlInp) urlInp.value = url;
          if (prev) { prev.classList.remove('hide'); const img = prev.querySelector('img'); if (img) img.src = url; }
          btn.innerHTML = IC.upload + ' Фото загружено';
          RR.toast('Фото загружено');
        } catch (e) {
          btn.innerHTML = IC.upload + ' Загрузить фото';
          RR.toast(RR.errText(e), true);
        }
      });
      if (urlInp) urlInp.addEventListener('input', () => {
        if (prev && urlInp.value) { prev.classList.remove('hide'); const img = prev.querySelector('img'); if (img) img.src = urlInp.value; }
      });
    },

    async openFinances() {
      const entry = RR.Modal.open({ title: 'Финансы', width: 720, content: '<div id="adm-pay-list"><div class="skel" style="height:80px"></div></div>' });
      await this._renderPayList(entry);
      RR.Modal.setFooter('<button type="button" class="btn btn-primary" data-aact="pay-create">+ Записать оплату</button>');
    },
    async _renderPayList(entry) {
      const host = entry || RR.Modal.top();
      const box = host ? host.bodyEl.querySelector('#adm-pay-list') : null;
      if (!box) return;
      try {
        const data = await RR.Api.get('/api/admin/payments');
        const list = data.payments || [];
        const now = new Date();
        const ym = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
        const monthPaid = list.filter(p => p.status === 'paid' && String(p.date).startsWith(ym)).reduce((a, p) => a + (+p.amount || 0), 0);
        const pending = list.filter(p => p.status === 'pending');
        const pendingSum = pending.reduce((a, p) => a + (+p.amount || 0), 0);
        box.innerHTML =
          '<div class="dash-grid mb12">' +
            '<div class="dash-card"><div class="dc-n" style="font-size:20px">' + RR.money(monthPaid) + '</div><div class="dc-l">оплачено в этом месяце</div></div>' +
            '<div class="dash-card"><div class="dc-n" style="font-size:20px">' + pending.length + '</div><div class="dc-l">ожидает · ' + RR.money(pendingSum) + '</div></div>' +
          '</div>' +
          (list.length ? list.map(p =>
            '<button type="button" class="list-card" data-aact="pay-open" data-id="' + RR.esc(p.id) + '">' +
            '<span class="tinfo"><span class="tt" style="display:block">' + RR.esc(p.studentName || 'Ученик') + '</span>' +
            '<span class="ts">' + RR.esc(p.periodText || 'Занятия') + ' · ' + RR.esc(RR.fmtDate(p.date)) + '</span></span>' +
            '<span style="text-align:right"><b>' + RR.money(p.amount) + '</b><div class="mt8">' + (p.status === 'paid' ? '<span class="pill mk-present">оплачено</span>' : '<span class="pill mk-excused">ожидает</span>') + '</div></span></button>').join('')
          : '<div class="empty"><b>Оплат пока нет</b>Записывайте оплаты вручную после расчёта в зале.</div>');
      } catch (e) { box.innerHTML = '<div class="card muted">Не удалось загрузить финансы.</div>'; }
    },

    async payForm(id) {
      const self = this;
      let students = [], p = null;
      try {
        const st = await RR.Api.get('/api/admin/students');
        students = st.students || [];
        if (id) { const all = await RR.Api.get('/api/admin/payments'); p = (all.payments || []).find(x => x.id === id) || null; }
      } catch (e) { RR.toast(RR.errText(e), true); return; }
      const isEdit = !!p;
      RR.Modal.open({
        title: isEdit ? 'Запись оплаты' : 'Новая оплата', width: 560,
        content:
          '<form class="form" id="adm-pay-form" novalidate>' +
            (!isEdit ? '<div class="field"><label>Ученик</label><select class="inp" id="pf-user">' + students.map(s => '<option value="' + RR.esc(s.id) + '">' + RR.esc(s.name) + '</option>').join('') + '</select></div>'
              : '<div class="kv"><span class="k">Ученик</span><span class="v">' + RR.esc(p.studentName || '') + '</span></div>') +
            '<div class="two"><div class="field"><label>Сумма, ₽</label><input class="inp" id="pf-amount" type="number" min="0" value="' + (p ? p.amount : '') + '" placeholder="4000"></div>' +
            '<div class="field"><label>Дата</label><input class="inp" id="pf-date" type="date" value="' + RR.esc(p ? p.date : RR.todayStr()) + '"></div></div>' +
            '<div class="field"><label>Период</label><input class="inp" id="pf-period" value="' + RR.esc(p ? (p.periodText || '') : '') + '" placeholder="Например: декабрь 2026"></div>' +
            '<div class="field"><label>Статус</label><select class="inp" id="pf-status"><option value="paid"' + (p && p.status === 'paid' ? ' selected' : '') + '>Оплачено</option><option value="pending"' + (p && p.status === 'pending' ? ' selected' : '') + '>Ожидает оплаты</option></select>' +
            '<div class="hint">Учёт ручной: ученик видит запись в кабинете, онлайн-оплаты не подключаются.</div></div>' +
            '<div class="field"><label>Заметка</label><input class="inp" id="pf-note" value="' + RR.esc(p ? (p.note || '') : '') + '" placeholder="Необязательно"></div>' +
            '<div class="err-t hide" id="pf-err"></div>' +
          '</form>',
        footer: (isEdit ? '<button type="button" class="btn btn-danger auto" id="pf-delete" style="flex:none">Удалить</button>' : '') +
          '<button type="button" class="btn btn-primary" id="pf-save">' + (isEdit ? 'Сохранить' : 'Записать оплату') + '</button>',
        onOpen(en) {
          const fail = m => { const x = en.bodyEl.querySelector('#pf-err'); x.textContent = m; x.classList.remove('hide'); };
          en.footEl.querySelector('#pf-save').addEventListener('click', async () => {
            const payload = {
              amount: +en.bodyEl.querySelector('#pf-amount').value || 0,
              periodText: en.bodyEl.querySelector('#pf-period').value.trim(),
              date: en.bodyEl.querySelector('#pf-date').value,
              status: en.bodyEl.querySelector('#pf-status').value,
              note: en.bodyEl.querySelector('#pf-note').value.trim(),
            };
            if (!payload.amount) return fail('Укажите сумму больше нуля.');
            const btn = en.footEl.querySelector('#pf-save');
            btn.disabled = true; btn.innerHTML = '<span class="spin"></span>';
            try {
              if (isEdit) await RR.Api.patch('/api/admin/payments/' + encodeURIComponent(p.id), payload);
              else { payload.userId = en.bodyEl.querySelector('#pf-user').value; await RR.Api.post('/api/admin/payments', payload); }
              RR.toast('Оплата сохранена');
              RR.Modal.closeTop();
              self._renderPayList();
            } catch (e2) { btn.disabled = false; btn.textContent = isEdit ? 'Сохранить' : 'Записать оплату'; fail(RR.errText(e2)); }
          });
          const del = en.footEl.querySelector('#pf-delete');
          if (del) del.addEventListener('click', async () => {
            if (!confirm('Удалить эту запись оплаты?')) return;
            try {
              await RR.Api.del('/api/admin/payments/' + encodeURIComponent(p.id));
              RR.toast('Запись удалена');
              RR.Modal.closeTop();
              self._renderPayList();
            } catch (e2) { fail(RR.errText(e2)); }
          });
        },
      });
    },

    async openSettings() {
      let s;
      try { s = (await RR.Api.get('/api/admin/settings')).settings; }
      catch (e) { RR.toast(RR.errText(e), true); return; }
      const self = this;
      const F = (id, label, val, area, hint) =>
        '<div class="field"><label>' + label + '</label>' +
        (area ? '<textarea class="inp" id="set-' + id + '">' + RR.esc(val || '') + '</textarea>'
              : '<input class="inp" id="set-' + id + '" value="' + RR.esc(val || '') + '">') +
        (hint ? '<div class="hint">' + hint + '</div>' : '') + '</div>';
      const PF = (prefix, label, val, prevSrc) =>
        '<div class="field"><label>' + label + '</label>' +
        '<input class="inp" id="' + prefix + '-photo" value="' + RR.esc(val || '') + '" placeholder="/assets/photo.jpg или URL">' +
        '<button type="button" class="upload-btn mt8" data-photo-btn="' + prefix + '">' + IC.upload + ' Загрузить фото</button>' +
        '<input type="file" id="' + prefix + '-file" accept="image/*" class="hide">' +
        '<div class="ph-preview' + (prevSrc ? '' : ' hide') + '" id="' + prefix + '-prev"><img src="' + RR.esc(prevSrc || '') + '" alt=""></div></div>';
      const entry = RR.Modal.open({
        title: 'Настройки сайта', width: 860,
        content:
          '<form class="form" id="adm-settings-form" novalidate>' +
            '<div class="h3" style="margin-top:0">Главный экран</div>' +
            F('sectionName', 'Название секции', s.sectionName) +
            F('heroTitle', 'Заголовок первого экрана', s.heroTitle) +
            F('heroSubtitle', 'Подзаголовок', s.heroSubtitle, true) +
            PF('hero', 'Главное фото', s.heroPhoto, s.heroPhoto) +
            '<div class="h3">О секции</div>' +
            F('aboutText', 'Текст «О секции»', s.aboutText, true, 'Пустая строка между абзацами') +
            F('scheduleNote', 'Примечание к расписанию', s.scheduleNote, true) +
            '<div class="h3">Тренер</div>' +
            '<div class="two">' + F('coachName', 'Имя тренера', s.coachName) + F('coachRole', 'Должность / подпись', s.coachRole) + '</div>' +
            PF('coach', 'Фото тренера', s.coachPhoto, s.coachPhoto) +
            F('coachBio', 'Биография', s.coachBio, true) +
            F('coachExp', 'Опыт (строкой)', s.coachExp) +
            F('coachAchievements', 'Достижения и квалификация', s.coachAchievements, true, 'Каждая регалия — с новой строки. Показываются только если заполнены.') +
            '<div class="h3">Контакты</div>' +
            F('address', 'Адрес зала', s.address) +
            '<div class="two">' + F('phone', 'Телефон', s.phone) + F('email', 'Почта', s.email) + '</div>' +
            F('mapQuery', 'Запрос для карты', s.mapQuery, false, 'Если пусто — карта строится по адресу') +
            '<div class="two">' + F('tg', 'Telegram', s.tg) + F('whatsapp', 'WhatsApp', s.whatsapp) + '</div>' +
            '<div class="err-t hide" id="set-err"></div>' +
          '</form>' +
          '<div class="h3">Направления</div><div id="adm-dir-list"></div>' +
          '<button type="button" class="btn btn-dark btn-block mt12" data-aact="dir-create">+ Добавить направление</button>',
        footer: '<button type="button" class="btn btn-primary" id="set-save">Сохранить настройки</button>',
        onOpen(en) {
          self._bindPhoto(en, 'hero');
          self._bindPhoto(en, 'coach');
          en.footEl.querySelector('#set-save').addEventListener('click', async () => {
            const errEl = en.bodyEl.querySelector('#set-err');
            const val = (k, inputId, area) => {
              const elx = en.bodyEl.querySelector('#' + inputId);
              return elx ? elx.value.trim() : null;
            };
            const payload = {
              sectionName: val('sectionName', 'set-sectionName'),
              heroTitle: val('heroTitle', 'set-heroTitle'),
              heroSubtitle: val('heroSubtitle', 'set-heroSubtitle'),
              heroPhoto: en.bodyEl.querySelector('#hero-photo').value.trim(),
              aboutText: val('aboutText', 'set-aboutText'),
              scheduleNote: val('scheduleNote', 'set-scheduleNote'),
              coachName: val('coachName', 'set-coachName'),
              coachRole: val('coachRole', 'set-coachRole'),
              coachPhoto: en.bodyEl.querySelector('#coach-photo').value.trim(),
              coachBio: val('coachBio', 'set-coachBio'),
              coachExp: val('coachExp', 'set-coachExp'),
              coachAchievements: val('coachAchievements', 'set-coachAchievements'),
              address: val('address', 'set-address'),
              phone: val('phone', 'set-phone'),
              email: val('email', 'set-email'),
              mapQuery: val('mapQuery', 'set-mapQuery'),
              tg: val('tg', 'set-tg'),
              whatsapp: val('whatsapp', 'set-whatsapp'),
            };
            const btn = en.footEl.querySelector('#set-save');
            btn.disabled = true; btn.innerHTML = '<span class="spin"></span>';
            try {
              const res = await RR.Api.patch('/api/admin/settings', payload);
              RR.state.site.settings = res.settings;
              RR.toast('Настройки сохранены — витрина обновлена');
              btn.disabled = false; btn.textContent = 'Сохранить настройки';
            } catch (e2) {
              btn.disabled = false; btn.textContent = 'Сохранить настройки';
              errEl.textContent = RR.errText(e2); errEl.classList.remove('hide');
            }
          });
        },
      });
      await this._renderDirList(entry);
    },

    async _renderDirList(entry) {
      const host = entry || RR.Modal.top();
      const box = host ? host.bodyEl.querySelector('#adm-dir-list') : null;
      if (!box) return;
      const dirs = (RR.state.site.settings.directions || []);
      box.innerHTML = dirs.map(d =>
        '<div class="list-card" style="cursor:default"><span style="width:48px;height:48px;border-radius:12px;overflow:hidden;flex:none"><img src="' + RR.esc(d.photo || '') + '" style="width:100%;height:100%;object-fit:cover" onerror="this.style.display=\'none\'"></span>' +
        '<span class="tinfo"><span class="tt" style="display:block">' + RR.esc(d.name) + '</span><span class="ts">' + RR.esc(d.groupName || '') + '</span></span>' +
        '<button type="button" class="btn btn-dark btn-sm" data-aact="dir-edit" data-id="' + RR.esc(d.id) + '">Изменить</button></div>').join('')
        || '<div class="card muted">Направлений пока нет.</div>';
    },

    directionForm(id) {
      const self = this;
      const dirs = RR.state.site.settings.directions || [];
      const d = id ? dirs.find(x => x.id === id) : null;
      const groups = RR.state.site.groups || [];
      RR.Modal.open({
        title: d ? 'Направление' : 'Новое направление', width: 640,
        content:
          '<form class="form" id="adm-dir-form" novalidate>' +
            '<div class="field"><label>Название</label><input class="inp" id="df-name" value="' + RR.esc(d ? d.name : '') + '" placeholder="Например: Техника ударов"></div>' +
            '<div class="field"><label>Описание</label><textarea class="inp" id="df-desc" placeholder="Чем занимаемся на этом направлении…">' + RR.esc(d ? (d.desc || '') : '') + '</textarea></div>' +
            '<div class="field"><label>Группа по умолчанию</label><select class="inp" id="df-group"><option value="">Не привязано</option>' +
              groups.map(g => '<option value="' + RR.esc(g.name) + '"' + (d && d.groupName === g.name ? ' selected' : '') + '>' + RR.esc(g.name) + '</option>').join('') + '</select></div>' +
            '<div class="field"><label>Фото</label><input class="inp" id="df-photo" value="' + RR.esc(d ? (d.photo || '') : '') + '" placeholder="/assets/train1.jpg">' +
              '<button type="button" class="upload-btn mt8" data-photo-btn="df">' + IC.upload + ' Загрузить фото</button>' +
              '<input type="file" id="df-file" accept="image/*" class="hide">' +
              '<div class="ph-preview' + (d && d.photo ? '' : ' hide') + '" id="df-prev"><img src="' + RR.esc(d ? (d.photo || '') : '') + '" alt=""></div></div>' +
            '<div class="err-t hide" id="df-err"></div>' +
          '</form>',
        footer: (d ? '<button type="button" class="btn btn-danger auto" id="df-delete" style="flex:none">Удалить</button>' : '') +
          '<button type="button" class="btn btn-primary" id="df-save">' + (d ? 'Сохранить' : 'Добавить направление') + '</button>',
        onOpen(en) {
          self._bindPhoto(en, 'df');
          const fail = m => { const x = en.bodyEl.querySelector('#df-err'); x.textContent = m; x.classList.remove('hide'); };
          en.footEl.querySelector('#df-save').addEventListener('click', async () => {
            const payload = {
              name: en.bodyEl.querySelector('#df-name').value.trim(),
              desc: en.bodyEl.querySelector('#df-desc').value.trim(),
              groupName: en.bodyEl.querySelector('#df-group').value,
              photo: en.bodyEl.querySelector('#df-photo').value.trim(),
            };
            if (payload.name.length < 2) return fail('Укажите название направления.');
            const btn = en.footEl.querySelector('#df-save');
            btn.disabled = true; btn.innerHTML = '<span class="spin"></span>';
            try {
              if (d) await RR.Api.patch('/api/admin/directions/' + encodeURIComponent(d.id), payload);
              else await RR.Api.post('/api/admin/directions', payload);
              const fresh = await RR.Api.get('/api/site').catch(() => null);
              if (fresh) RR.state.site = fresh;
              RR.toast('Направление сохранено');
              RR.Modal.closeTop();
              self._renderDirList();
            } catch (e2) { btn.disabled = false; btn.textContent = d ? 'Сохранить' : 'Добавить направление'; fail(RR.errText(e2)); }
          });
          const del = en.footEl.querySelector('#df-delete');
          if (del) del.addEventListener('click', async () => {
            if (!confirm('Удалить это направление?')) return;
            try {
              await RR.Api.del('/api/admin/directions/' + encodeURIComponent(d.id));
              const fresh = await RR.Api.get('/api/site').catch(() => null);
              if (fresh) RR.state.site = fresh;
              RR.toast('Направление удалено');
              RR.Modal.closeTop();
              self._renderDirList();
            } catch (e2) { fail(RR.errText(e2)); }
          });
        },
      });
    },

    async openAudit() {
      const entry = RR.Modal.open({ title: 'Журнал событий', content: '<div class="skel" style="height:80px"></div>' });
      try {
        const data = await RR.Api.get('/api/admin/audit?limit=80');
        const list = data.audit || [];
        entry.bodyEl.innerHTML = list.length
          ? '<div class="card">' + list.map(a =>
              '<div class="kv"><span class="k">' + RR.esc(AUDIT_LABEL[a.action] || a.action) + (a.actorName ? '<div class="small muted">' + RR.esc(a.actorName) + '</div>' : '') + '</span>' +
              '<span class="v" style="font-weight:400;color:var(--muted);font-size:12px">' + RR.esc(RR.fmtDateTime(a.ts)) + '</span></div>').join('') + '</div>'
          : '<div class="empty"><b>Событий пока нет</b>Действия в кабинете владельца появятся здесь.</div>';
      } catch (e) {
        entry.bodyEl.innerHTML = '<div class="card muted">Не удалось загрузить журнал.</div>';
      }
    },
  };

  /* admin action delegation */
  RR.Admin.onAction = function (act, el) {
    const A = RR.Admin;
    if (act === 'tab') { A.tab = el.getAttribute('data-tab'); A._syncNav(); A.loadTab(); }
    else if (act === 'reload') A.loadTab();
    else if (act === 'logout') RR.Auth.logout();
    else if (act === 'open-notif') RR.Student.openNotifications();
    else if (act === 'open-booking') A.openBooking(el.getAttribute('data-id'));
    else if (act === 'bk-filter') { A.bkFilter = el.getAttribute('data-f'); RR.qsa('[data-aact="bk-filter"]').forEach(b => b.classList.toggle('active', b === el)); A._renderBookingsList(); }
    else if (act === 'bk-confirm') {
      const top = RR.Modal.top();
      const gid = top && top.bodyEl.querySelector('#bk-group') ? top.bodyEl.querySelector('#bk-group').value : '';
      A.bookingAction(el.getAttribute('data-id'), 'confirmed', gid);
    }
    else if (act === 'bk-status') A.bookingAction(el.getAttribute('data-id'), el.getAttribute('data-st'), '');
    else if (act === 'copy-temp') {
      const pw = el.getAttribute('data-pw');
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(pw).then(() => RR.toast('Пароль скопирован')).catch(() => RR.toast('Пароль: ' + pw));
      else RR.toast('Пароль: ' + pw);
    }
    else if (act === 'open-student') A.openStudent(el.getAttribute('data-id'));
    else if (act === 'stu-create') A.studentForm(null);
    else if (act === 'stu-edit') A.studentForm(el.getAttribute('data-id'));
    else if (act === 'stu-gfilter') { A.stuGroup = el.getAttribute('data-f'); A._students(document.getElementById('adm-body')); }
    else if (act === 'stu-sfilter') { A.stuStatus = el.getAttribute('data-f'); A._students(document.getElementById('adm-body')); }
    else if (act === 'stu-save-quick') {
      const top = RR.Modal.top();
      if (!top) return;
      const gid = top.bodyEl.querySelector('#stu-group').value;
      const note = top.bodyEl.querySelector('#stu-note').value.trim();
      RR.Api.patch('/api/admin/students/' + encodeURIComponent(el.getAttribute('data-id')), { groupId: gid, coachNote: note })
        .then(() => { RR.toast('Сохранено'); A._renderStudentsList(); })
        .catch(e => RR.toast(RR.errText(e), true));
    }
    else if (act === 'stu-toggle-status') {
      RR.Api.patch('/api/admin/students/' + encodeURIComponent(el.getAttribute('data-id')), { status: el.getAttribute('data-st') })
        .then(() => { RR.toast('Статус ученика обновлён'); RR.Modal.closeTop(); A._renderStudentsList(); })
        .catch(e => RR.toast(RR.errText(e), true));
    }
    else if (act === 'sched-prev') { A.schedFrom = RR.addDays(A.schedFrom, -7); A._renderScheduleList(); }
    else if (act === 'sched-next') { A.schedFrom = RR.addDays(A.schedFrom, 7); A._renderScheduleList(); }
    else if (act === 'sched-gfilter') { A.schedGroup = el.getAttribute('data-f'); A._schedule(document.getElementById('adm-body')); }
    else if (act === 'open-training') A.trainingForm(el.getAttribute('data-id'));
    else if (act === 'train-create') A.trainingForm(null);
    else if (act === 'att-set') {
      const tid = el.getAttribute('data-tid'), uid = el.getAttribute('data-user'), mark = el.getAttribute('data-mark');
      const row = el.closest('[data-att-row]');
      RR.Api.post('/api/admin/attendance', { trainingId: tid, userId: uid, mark })
        .then(() => {
          if (row) {
            RR.qsa('.att-btn', row).forEach(b => b.classList.remove('sel', 'present', 'absent', 'excused'));
            el.classList.add('sel', mark);
          }
        })
        .catch(e => RR.toast(RR.errText(e), true));
    }
    else if (act === 'att-bulk') {
      const tid = el.getAttribute('data-tid');
      const top = RR.Modal.top();
      if (!top) return;
      const marks = {};
      RR.qsa('[data-att-row]', top.bodyEl).forEach(row => { marks[row.getAttribute('data-att-row')] = 'present'; });
      RR.Api.post('/api/admin/trainings/' + encodeURIComponent(tid) + '/attendance/bulk', { marks })
        .then(() => {
          RR.toast('Всем отмечено присутствие');
          RR.qsa('[data-att-row]', top.bodyEl).forEach(row => {
            RR.qsa('.att-btn', row).forEach(b => {
              const isP = b.getAttribute('data-mark') === 'present';
              b.classList.remove('sel', 'present', 'absent', 'excused');
              if (isP) b.classList.add('sel', 'present');
            });
          });
        })
        .catch(e => RR.toast(RR.errText(e), true));
    }
    else if (act === 'more-open') {
      const t = el.getAttribute('data-target');
      if (t === 'groups') A.openGroups();
      else if (t === 'announcements') A.openAnnouncements();
      else if (t === 'finances') A.openFinances();
      else if (t === 'settings') A.openSettings();
      else if (t === 'audit') A.openAudit();
    }
    else if (act === 'group-create') A.groupForm(null);
    else if (act === 'group-open') A.groupForm(el.getAttribute('data-id'));
    else if (act === 'ann-create') A.annForm();
    else if (act === 'ann-delete') {
      if (!confirm('Удалить объявление?')) return;
      RR.Api.del('/api/admin/announcements/' + encodeURIComponent(el.getAttribute('data-id')))
        .then(() => { RR.toast('Объявление удалено'); A._renderAnnList(); })
        .catch(e => RR.toast(RR.errText(e), true));
    }
    else if (act === 'pay-create') A.payForm(null);
    else if (act === 'pay-open') A.payForm(el.getAttribute('data-id'));
    else if (act === 'dir-create') A.directionForm(null);
    else if (act === 'dir-edit') A.directionForm(el.getAttribute('data-id'));
  };
})();
