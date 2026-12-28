'use strict';
/* Student cabinet: home, trainings, attendance, announcements, profile. */
(function () {
  const IC = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4.5" width="18" height="17" rx="3"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/></svg>',
    checkSq: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/></svg>',
    mega: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11v3l4 1 2 5h3l-1.8-5.2L21 18V5L7 9.5 3 11z"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M10.3 21a2 2 0 0 0 3.4 0"/></svg>',
    out: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3"/><path d="M16 17l5-5-5-5M21 12H9"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    glove: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 21v-5a4 4 0 0 1-1-7.9A5 5 0 0 1 15.5 5 6 6 0 0 1 18 12v3h3v3H7z"/><path d="M7 21h14"/></svg>',
    wallet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="2.5" y="5.5" width="19" height="14" rx="3"/><path d="M2.5 10h19"/></svg>',
  };

  RR.Student = {
    tab: 'home',
    data: {},
    show(tab, opts) {
      if (RR.state.view !== 'student') RR.showView('student', opts);
      if (tab) this.tab = tab;
      this.renderShell();
      this.loadTab(true);
    },
    refresh() { if (RR.state.view === 'student') this.loadTab(true); },

    renderShell() {
      const u = RR.state.user;
      const el = document.getElementById('view-student');
      if (!u) return;
      el.innerHTML =
        '<header class="cab-head"><div class="cab-user">' +
          '<div class="avatar ' + RR.avatarColor(u.name) + '">' + RR.esc(RR.initials(u.name)) + '</div>' +
          '<div style="flex:1;min-width:0"><div class="cab-hello">Кабинет участника</div><div class="cab-name">' + RR.esc(u.name) + '</div>' +
          '<div id="stu-groupline"></div></div>' +
          '<button type="button" class="icon-btn" data-sact="open-notif" aria-label="Уведомления">' + IC.bell + '<span class="badge-dot" id="stu-bell-badge" style="display:none"></span></button>' +
          '<button type="button" class="icon-btn" data-act="close-cabinet" aria-label="Закрыть кабинет"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
          '<button type="button" class="icon-btn" data-sact="logout" aria-label="Выйти">' + IC.out + '</button>' +
        '</div></header>' +
        '<main class="cab-body" id="stu-body"><div class="skel" style="height:120px;margin-bottom:12px"></div><div class="skel" style="height:90px"></div></main>' +
        '<nav class="bottomnav">' +
          this._bn('home', IC.home, 'Главная') +
          this._bn('trainings', IC.cal, 'Тренировки') +
          this._bn('attendance', IC.checkSq, 'Посещаемость') +
          this._bn('announcements', IC.mega, 'Объявления') +
          this._bn('profile', IC.user, 'Профиль') +
        '</nav>';
      this._syncNav();
    },

    _bn(tab, ic, label) {
      return '<button type="button" class="bn-item' + (this.tab === tab ? ' active' : '') + '" data-sact="tab" data-tab="' + tab + '">' + ic + '<span>' + label + '</span></button>';
    },
    _syncNav() {
      RR.qsa('#view-student .bn-item').forEach(b => b.classList.toggle('active', b.getAttribute('data-tab') === this.tab));
    },
    _setBell(unread) {
      const b = document.getElementById('stu-bell-badge');
      if (!b) return;
      if (unread > 0) { b.textContent = unread > 9 ? '9+' : String(unread); b.style.display = 'flex'; }
      else b.style.display = 'none';
    },

    async loadTab(force) {
      const body = document.getElementById('stu-body');
      if (!body) return;
      this._syncNav();
      try {
        if (this.tab === 'home') await this._home(body, force);
        else if (this.tab === 'trainings') await this._trainings(body);
        else if (this.tab === 'attendance') await this._attendance(body);
        else if (this.tab === 'announcements') await this._announcements(body);
        else if (this.tab === 'profile') await this._profile(body);
      } catch (e) {
        if (e && (e.code === 'auth_required' || e.status === 401)) { RR.onLoggedOut(); return; }
        body.innerHTML = '<div class="card muted center">Не удалось загрузить данные. <button type="button" data-sact="reload-tab" style="color:var(--accent2);font-weight:700">Обновить</button></div>';
      }
    },

    async _home(body) {
      const me = await RR.Api.get('/api/auth/me');
      RR.state.me = me;
      const u = me.user;
      const gl = document.getElementById('stu-groupline');
      if (gl) gl.innerHTML = me.group ? '<span class="pill mt8" style="display:inline-flex">' + RR.esc(me.group.name) + '</span>' : '<span class="pill mt8">группа не назначена</span>';
      this._setBell(me.unread || 0);
      const n = me.nextTraining;
      let nextHtml;
      if (n) {
        nextHtml = '<div class="next-card">' +
          '<div class="cab-hello" style="color:#ffb3b8">Ближайшая тренировка</div>' +
          '<div class="nc-t">' + RR.esc(RR.fmtDateFull(n.date)) + '</div>' +
          '<div class="muted mt8" style="font-size:14px">' + RR.esc(n.timeStart) + (n.timeEnd ? '–' + RR.esc(n.timeEnd) : '') + ' · ' + RR.esc(n.groupName || '') + '</div>' +
          '<div class="mt12">' + (n.myBookingStatus ? RR.statusPill(n.myBookingStatus) : '<span class="pill">по расписанию группы</span>') + '</div></div>';
      } else {
        nextHtml = '<div class="card center" style="padding:22px 18px">' + RR.fightCard('Пока без тренировок', 'запишитесь — тренер подберёт группу') +
          '<b style="display:block;margin-top:14px">Ближайших тренировок нет</b>' +
          '<p class="muted small mt8">Запишитесь на тренировку — после подтверждения здесь появится расписание вашей группы.</p>' +
          '<button type="button" class="btn btn-primary mt16" data-sact="book">Записаться на тренировку</button></div>';
      }
      const stats = me.stats || { attended: 0, absent: 0, excused: 0 };
      let payHtml = '';
      if (me.lastPayment) {
        payHtml = '<div class="h3">Оплата</div><div class="card"><div class="kv" style="border:none;padding:2px 0"><span class="k">' + RR.esc(me.lastPayment.periodText || 'Занятия') + ' · ' + RR.esc(RR.fmtDate(me.lastPayment.date)) + '</span><span class="v">' + RR.money(me.lastPayment.amount) + '</span></div>' +
          '<div class="mt8">' + (me.lastPayment.status === 'paid' ? '<span class="pill mk-present">оплачено</span>' : '<span class="pill mk-excused">ожидает оплаты</span>') + '</div></div>';
      }
      body.innerHTML =
        '<div style="font-size:15px;color:var(--muted)">Здравствуйте, <b style="color:var(--text)">' + RR.esc((u.name || '').split(' ')[0]) + '</b>!</div>' +
        '<div class="cab-cols mt12">' +
          '<div>' + nextHtml +
            '<div class="h3">Посещаемость</div>' +
            '<div class="stat-tri">' +
              '<div class="stat"><b>' + stats.attended + '</b><span>был(а)</span></div>' +
              '<div class="stat"><b>' + stats.absent + '</b><span>пропуски</span></div>' +
              '<div class="stat"><b>' + stats.excused + '</b><span>уважит.</span></div>' +
            '</div>' +
          '</div>' +
          '<div>' + payHtml +
            '<div class="mt24 center"><button type="button" class="btn btn-dark btn-block" data-sact="tab" data-tab="announcements">Объявления тренера</button></div>' +
          '</div>' +
        '</div>';
      RR.initFighters(body);
    },

    async _trainings(body) {
      const [tr, bk] = await Promise.all([RR.Api.get('/api/me/trainings'), RR.Api.get('/api/me/bookings')]);
      const today = RR.todayStr();
      const list = tr.trainings || [];
      const upcoming = list.filter(t => !t.past && t.status === 'scheduled');
      const past = list.filter(t => t.past).slice().reverse();
      const bookings = bk.bookings || [];

      const rowHtml = (t, isPast) => {
        const right = isPast ? RR.attPill(t.myAttendance || '')
          : (t.myBookingStatus ? RR.statusPill(t.myBookingStatus) : '<span class="pill">группа</span>');
        return '<div class="list-card" style="cursor:default">' +
          '<div class="tdate"><div class="tdate-d">' + RR.dayNum(t.date) + '</div><div class="tdate-w">' + RR.weekdayShort(t.date) + '</div></div>' +
          '<div class="tinfo"><div class="tt">' + RR.esc(t.timeStart) + (t.timeEnd ? '–' + RR.esc(t.timeEnd) : '') + '</div>' +
          '<div class="ts">' + RR.esc(t.groupName || '') + ' · ' + RR.esc(RR.fmtDate(t.date)) + '</div></div>' + right + '</div>';
      };

      let html = '<button type="button" class="btn btn-primary btn-block" data-sact="book" style="margin-bottom:16px">+ Записаться на тренировку</button>';
      html += '<div class="h3" style="margin-top:4px">Предстоящие</div>';
      html += upcoming.length ? upcoming.map(t => rowHtml(t, false)).join('')
        : '<div class="empty"><b>Нет предстоящих тренировок</b>Когда тренер назначит группу и расписание, всё появится здесь.</div>';
      if (bookings.length) {
        html += '<div class="h3">Мои заявки</div>' + bookings.map(b => {
          const trInfo = b.training ? (RR.fmtDateFull(b.training.date) + ' · ' + b.training.timeStart) : (b.groupName || 'без даты');
          return '<div class="list-card" style="cursor:default"><div class="tinfo"><div class="tt">' + RR.esc(b.direction || 'Тренировка') + '</div>' +
            '<div class="ts">' + RR.esc(trInfo) + ' · заявка от ' + RR.esc(RR.fmtDateTime(b.createdAt)) + '</div></div>' + RR.statusPill(b.status) + '</div>';
        }).join('');
      }
      html += '<div class="h3">Прошедшие</div>';
      html += past.length ? past.map(t => rowHtml(t, true)).join('')
        : '<div class="empty"><b>Прошедших тренировок пока нет</b>История появится после первых занятий.</div>';
      body.innerHTML = html;
    },

    async _attendance(body) {
      const tr = await RR.Api.get('/api/me/trainings');
      const list = (tr.trainings || []).filter(t => t.past && t.myAttendance);
      const all = tr.trainings || [];
      const cnt = m => all.filter(t => t.myAttendance === m).length;
      const attended = cnt('present'), absent = cnt('absent'), excused = cnt('excused');
      const total = attended + absent + excused;
      const pct = total ? Math.round(attended / total * 100) : 0;
      let html = '<div class="dash-grid">' +
        '<div class="dash-card accent"><div class="dc-n">' + attended + '</div><div class="dc-l">тренировок посещено</div></div>' +
        '<div class="dash-card"><div class="dc-n">' + pct + '%</div><div class="dc-l">посещаемость</div><div class="bar"><i class="g" style="width:' + pct + '%"></i></div></div>' +
        '<div class="dash-card"><div class="dc-n">' + absent + '</div><div class="dc-l">пропусков</div></div>' +
        '<div class="dash-card"><div class="dc-n">' + excused + '</div><div class="dc-l">уважительных</div></div></div>';
      html += '<div class="h3">История</div>';
      if (list.length) {
        html += '<div class="card">' + list.slice().reverse().map(t =>
          '<div class="kv"><span class="k">' + RR.esc(RR.fmtDateFull(t.date)) + ' · ' + RR.esc(t.timeStart) + '</span>' + RR.attPill(t.myAttendance) + '</div>').join('') + '</div>';
      } else {
        html += '<div class="empty">' + RR.fightCard('Первый раунд впереди', '') + '<b style="margin-top:12px">Отметок пока нет</b>Тренер отмечает посещение после каждой тренировки.</div>';
      }
      body.innerHTML = html;
      RR.initFighters(body);
    },

    async _announcements(body) {
      const data = await RR.Api.get('/api/me/announcements');
      const list = data.announcements || [];
      if (!list.length) {
        body.innerHTML = '<div class="empty">' + RR.fightCard('Тренер молчит', 'пока нет объявлений') + '<b style="margin-top:12px">Объявлений нет</b>Здесь появятся новости секции и сообщения вашего тренера.</div>';
        RR.initFighters(body);
        return;
      }
      body.innerHTML = list.map(a =>
        '<div class="card mb12">' +
        (a.photo ? '<div class="ann-photo"><img src="' + RR.esc(a.photo) + '" alt=""></div>' : '') +
        '<div class="ann-title">' + RR.esc(a.title) + '</div>' +
        '<div class="ann-body">' + RR.esc(a.body) + '</div>' +
        '<div class="muted small mt8">' + RR.esc(RR.fmtDateTime(a.createdAt)) + '</div></div>').join('');
    },

    async _profile(body) {
      const u = RR.state.user;
      const me = RR.state.me || { group: null };
      const age = RR._ageFrom(u.birthDate);
      const minor = age !== null && age < 18;
      const [pay] = await Promise.all([RR.Api.get('/api/me/payments').catch(() => ({ payments: [] }))]);
      const payments = pay.payments || [];
      body.innerHTML =
        '<div class="h3" style="margin-top:2px">Мои данные</div>' +
        '<form class="form" id="stu-profile-form" novalidate>' +
          '<div class="field"><label for="sp-name">Имя и фамилия</label><input class="inp" id="sp-name" value="' + RR.esc(u.name || '') + '"></div>' +
          '<div class="field"><label for="sp-phone">Телефон</label><input class="inp" id="sp-phone" type="tel" inputmode="tel" value="' + RR.esc(u.phone || '') + '"></div>' +
          '<div class="field"><label for="sp-email">Почта</label><input class="inp" id="sp-email" type="email" inputmode="email" value="' + RR.esc(u.email || '') + '"></div>' +
          '<div class="two">' +
            '<div class="field"><label for="sp-birth">Дата рождения</label><input class="inp" id="sp-birth" type="date" value="' + RR.esc(u.birthDate || '') + '"></div>' +
            '<div class="field"><label for="sp-exp">Опыт</label><select class="inp" id="sp-exp"><option value="">Выберите…</option>' +
              ['Нет опыта', 'Занимался раньше', 'Есть спортивная подготовка'].map(x => '<option' + (u.experience === x ? ' selected' : '') + '>' + x + '</option>').join('') + '</select></div>' +
          '</div>' +
          (minor ? '<div class="field"><label for="sp-pname">Имя родителя / представителя</label><input class="inp" id="sp-pname" value="' + RR.esc(u.parentName || '') + '"></div>' +
            '<div class="field"><label for="sp-pphone">Телефон родителя</label><input class="inp" id="sp-pphone" type="tel" inputmode="tel" value="' + RR.esc(u.parentPhone || '') + '"></div>' : '') +
          '<div class="err-t hide" id="sp-err"></div>' +
          '<button type="submit" class="btn btn-primary" id="sp-save">Сохранить данные</button>' +
        '</form>' +
        '<div class="h3">Группа</div>' +
        '<div class="card">' + (me.group
          ? '<div class="kv" style="border:none;padding:2px 0"><span class="k">Группа</span><span class="v">' + RR.esc(me.group.name) + '</span></div><div class="kv" style="border:none;padding:2px 0"><span class="k">Направление</span><span class="v">' + RR.esc(me.group.direction || '') + '</span></div>'
          : '<span class="muted">Тренер ещё не назначил группу. После подтверждения заявки группа появится здесь.</span>') + '</div>' +
        '<div class="h3">Смена пароля</div>' +
        '<form class="form" id="stu-pass-form" novalidate>' +
          '<div class="field"><label for="spw-old">Текущий пароль</label><input class="inp" id="spw-old" type="password" autocomplete="current-password"></div>' +
          '<div class="two">' +
            '<div class="field"><label for="spw-new">Новый пароль</label><input class="inp" id="spw-new" type="password" autocomplete="new-password" placeholder="Минимум 6"><div class="hint">Если вход с временным паролем тренера — смените его здесь</div></div>' +
            '<div class="field"><label for="spw-new2">Новый ещё раз</label><input class="inp" id="spw-new2" type="password" autocomplete="new-password"></div>' +
          '</div>' +
          '<div class="err-t hide" id="spw-err"></div>' +
          '<button type="submit" class="btn btn-dark" id="spw-save">Сменить пароль</button>' +
        '</form>' +
        '<div class="h3">История оплат</div>' +
        (payments.length
          ? '<div class="card">' + payments.map(p => '<div class="kv"><span class="k">' + RR.esc(p.periodText || 'Занятия') + ' · ' + RR.esc(RR.fmtDate(p.date)) + '</span><span class="v">' + RR.money(p.amount) + '</span></div>').join('') + '</div>'
          : '<div class="card muted">Оплат в кабинете пока нет. Данные вносит тренер после оплаты в зале.</div>') +
        '<button type="button" class="btn btn-danger btn-block mt24" data-sact="logout">Выйти из кабинета</button>';

      const phoneInp = body.querySelector('#sp-phone');
      phoneInp.addEventListener('input', () => { phoneInp.value = RR.fmtPhoneLive(phoneInp.value); });
      body.querySelector('#stu-profile-form').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const errEl = body.querySelector('#sp-err');
        const btn = body.querySelector('#sp-save');
        const payload = {
          name: body.querySelector('#sp-name').value.trim(),
          phone: body.querySelector('#sp-phone').value.trim(),
          email: body.querySelector('#sp-email').value.trim(),
          birthDate: body.querySelector('#sp-birth').value,
          experience: body.querySelector('#sp-exp').value,
        };
        if (minor) {
          payload.parentName = body.querySelector('#sp-pname').value.trim();
          payload.parentPhone = body.querySelector('#sp-pphone').value.trim();
        }
        if (payload.name.length < 2) { errEl.textContent = 'Укажите имя.'; errEl.classList.remove('hide'); return; }
        btn.disabled = true; btn.innerHTML = '<span class="spin"></span>';
        try {
          const res = await RR.Api.patch('/api/me/profile', payload);
          RR.state.user = res.user;
          RR.toast('Данные сохранены');
          this.renderShell(); this.loadTab(false);
        } catch (e) {
          btn.disabled = false; btn.textContent = 'Сохранить данные';
          errEl.textContent = RR.errText(e); errEl.classList.remove('hide');
        }
      });
      body.querySelector('#stu-pass-form').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const errEl = body.querySelector('#spw-err');
        const fail = (m) => { errEl.textContent = m; errEl.classList.remove('hide'); };
        const oldP = body.querySelector('#spw-old').value;
        const newP = body.querySelector('#spw-new').value;
        const newP2 = body.querySelector('#spw-new2').value;
        if (newP !== newP2) return fail('Новые пароли не совпадают.');
        if (newP.length < 6) return fail('Новый пароль — минимум 6 символов.');
        const btn = body.querySelector('#spw-save');
        btn.disabled = true; btn.innerHTML = '<span class="spin"></span>';
        try {
          await RR.Api.post('/api/auth/change-password', { oldPassword: oldP, newPassword: newP });
          RR.toast('Пароль изменён');
          body.querySelector('#spw-old').value = ''; body.querySelector('#spw-new').value = ''; body.querySelector('#spw-new2').value = '';
        } catch (e) { fail(RR.errText(e)); }
        btn.disabled = false; btn.textContent = 'Сменить пароль';
      });
    },

    async openNotifications() {
      const entry = RR.Modal.open({
        title: 'Уведомления',
        content: '<div class="skel" style="height:60px;margin-bottom:10px"></div><div class="skel" style="height:60px"></div>',
      });
      try {
        const data = await RR.Api.get('/api/me/notifications');
        const list = data.notifications || [];
        const iconFor = (type) => {
          if (type === 'booking_confirmed') return IC.check;
          if (type === 'reminder') return IC.clock;
          if (type === 'announcement') return IC.mega;
          if (type === 'training_cancelled' || type === 'training_moved') return IC.pin;
          if (type === 'booking_new') return IC.glove;
          if (type === 'payment') return IC.wallet;
          return IC.bell;
        };
        entry.bodyEl.innerHTML = (list.length
          ? list.map(n => '<div class="notif-item' + (n.read ? '' : ' unread') + '" data-notif="' + RR.esc(n.id) + '" style="cursor:pointer">' +
              '<span class="notif-ic">' + iconFor(n.type) + '</span>' +
              '<span style="flex:1;min-width:0"><span class="notif-tx">' + RR.esc(n.text) + '</span>' +
              '<div class="notif-tm">' + RR.esc(RR.fmtDateTime(n.createdAt)) + (n.read ? '' : ' · новое') + '</div></span></div>').join('')
          : '<div class="empty"><b>Пока пусто</b>Здесь будут подтверждения записей, напоминания и новости тренера.</div>');
        if (list.some(n => !n.read)) {
          RR.Modal.setFooter('<button type="button" class="btn btn-dark" id="notif-readall">Отметить все прочитанными</button>');
          const b = entry.footEl.querySelector('#notif-readall');
          if (b) b.addEventListener('click', async () => {
            await RR.Api.post('/api/me/notifications/read', { all: true }).catch(() => {});
            RR.Modal.closeTop();
            this._setBell(0);
          });
        }
        RR.qsa('[data-notif]', entry.bodyEl).forEach(item => {
          item.addEventListener('click', async () => {
            if (item.classList.contains('unread')) {
              item.classList.remove('unread');
              const tm = item.querySelector('.notif-tm');
              if (tm) tm.textContent = tm.textContent.replace(' · новое', '');
              RR.Api.post('/api/me/notifications/read', { id: item.getAttribute('data-notif') }).catch(() => {});
            }
          });
        });
      } catch (e) {
        entry.bodyEl.innerHTML = '<div class="card muted">Не удалось загрузить уведомления.</div>';
      }
    },
  };

  /* student action delegation */
  RR.Student.onAction = function (act, el) {
    if (act === 'tab') { RR.Student.tab = el.getAttribute('data-tab'); RR.Student._syncNav(); const b = document.getElementById('stu-body'); if (b) window.scrollTo({ top: 0, behavior: 'smooth' }); RR.Student.loadTab(false); }
    else if (act === 'logout') RR.Auth.logout();
    else if (act === 'open-notif') RR.Student.openNotifications();
    else if (act === 'book') RR.Booking.open({});
    else if (act === 'reload-tab') RR.Student.loadTab(true);
  };
})();
