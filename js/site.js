'use strict';
/* Public showcase + booking wizard. */
(function () {
  const ICON = {
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.13.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.45c.9.34 1.84.57 2.8.7A2 2 0 0 1 22 16.9z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M3 7l9 6 9-6"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    plane: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.4c-1.5 0-3-.4-4.2-1.1L3 20l1.3-5.1A8.4 8.4 0 1 1 21 11.5z"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    medal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="14.5" r="4.8"/><path d="M9 11 6 3.5h3.6L12 8l2.4-4.5H18L15 11"/><path d="M12 12.2l.9 1.8 2 .3-1.45 1.4.35 2L12 16.8l-1.8.9.35-2L9.1 14.3l2-.3.9-1.8z" fill="currentColor" stroke="none"/></svg>',
    target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.8"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.2 2L4.6 13.4h6L9.2 22l8.7-11.4h-6.1L13.2 2z"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 2.8V11c0 4.8-3 8.2-7 10-4-1.8-7-5.2-7-10V5.8L12 3z"/><path d="M8.8 12l2.2 2.2 4.2-4.4"/></svg>',
    move: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M3 12h18M12 3L9.5 5.5M12 3l2.5 2.5M12 21l-2.5-2.5M12 21l2.5-2.5M3 12l2.5-2.5M3 12l2.5 2.5M21 12l-2.5-2.5M21 12l-2.5 2.5"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 20c.8-3.6 2.9-5.4 5.5-5.4s4.7 1.8 5.5 5.4"/><circle cx="17.2" cy="9.5" r="2.5"/><path d="M16.6 14.8c1.9.4 3.2 2 3.9 4.7"/></svg>',
    layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l9 4.8-9 4.8-9-4.8L12 3z"/><path d="M3.6 12.4L12 16.8l8.4-4.4M3.6 16.6L12 21l8.4-4.4"/></svg>',
    flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4"/><path d="M5 4.5h12.5l-2.6 3.8 2.6 3.8H5"/></svg>',
    metro: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="13" rx="3"/><path d="M5 11h14M8.5 16L6.8 21M15.5 16l1.7 5"/><circle cx="9" cy="13.6" r="1.1" fill="currentColor" stroke="none"/><circle cx="15" cy="13.6" r="1.1" fill="currentColor" stroke="none"/></svg>',
  };
  RR.ICON = ICON;

  RR.logoSvg = function () {
    return '<svg class="logo-mark" viewBox="0 0 48 48" aria-hidden="true"><rect x="1" y="1" width="46" height="46" rx="12" fill="#c81e2b"/><path d="M10 38 L38 10" stroke="rgba(255,255,255,.28)" stroke-width="3" stroke-linecap="round"/><text x="24" y="34" font-size="27" font-weight="900" font-family="Arial, sans-serif" fill="#fff" text-anchor="middle">Р</text></svg>';
  };

  RR.fmtPhoneLive = function (v) {
    let d = String(v || '').replace(/\D/g, '');
    if (d.startsWith('8')) d = '7' + d.slice(1);
    if (d && !d.startsWith('7')) d = '7' + d;
    d = d.slice(0, 11);
    if (!d) return '';
    let out = '+7';
    if (d.length > 1) out += ' ' + d.slice(1, 4);
    if (d.length > 4) out += ' ' + d.slice(4, 7);
    if (d.length > 7) out += '-' + d.slice(7, 9);
    if (d.length > 9) out += '-' + d.slice(9, 11);
    return out;
  };

  function placesPill(t) {
    if (t.freePlaces <= 0) return '<span class="tpill full">мест нет</span>';
    if (t.freePlaces <= 3) return '<span class="tpill low">осталось: ' + t.freePlaces + '</span>';
    return '<span class="tpill ok">есть места</span>';
  }
  RR.placesPill = placesPill;

  function trainingRow(t, opts) {
    opts = opts || {};
    const full = t.freePlaces <= 0;
    return '<button type="button" class="trow" data-train-book="' + RR.esc(t.id) + '"' + (full ? ' style="opacity:.55"' : '') + '>' +
      '<div class="tdate"><div class="tdate-d">' + RR.dayNum(t.date) + '</div><div class="tdate-w">' + RR.weekdayShort(t.date) + '</div></div>' +
      '<div class="tinfo"><div class="tt">' + RR.esc(t.timeStart) + (t.timeEnd ? '–' + RR.esc(t.timeEnd) : '') + (t.title ? ' · ' + RR.esc(t.title) : '') + '</div>' +
      '<div class="ts">' + RR.esc(t.groupName || t.direction || '') + (opts.showDate ? ' · ' + RR.esc(RR.fmtDate(t.date)) : '') + '</div></div>' +
      placesPill(t) + '</button>';
  }
  RR.trainingRow = trainingRow;

  /* ================= SHOWCASE ================= */
  RR.Site = {
    filterGroup: '',
    trainings: [],
    render() {
      const st = (window.RR.state && RR.state.site) || null;
      const el = document.getElementById('view-site');
      if (!st) {
        el.innerHTML = '<div style="padding:70px 24px" class="center"><div class="skel" style="height:26px;width:60%;margin:0 auto 14px"></div><div class="skel" style="height:180px"></div><p class="muted mt16">Загружаем секцию…</p></div>';
        return;
      }
      const s = st.settings, groups = st.groups || [];
      const user = RR.state.user;
      const aboutParas = (s.aboutText || '').split(/\n\s*\n/).filter(Boolean).map(p => '<p>' + RR.esc(p).replace(/\n/g, '<br>') + '</p>').join('');
      const dirs = (s.directions || []).map((d, i) =>
        '<button type="button" class="dir-card" data-dir-open="' + RR.esc(d.id) + '">' +
        '<img src="' + RR.esc(d.photo || '/assets/train1.jpg') + '" alt="" loading="lazy" onerror="this.style.display=\'none\'">' +
        '<div class="dir-shade"></div><div class="dir-meta"><div class="dir-name">' + RR.esc(d.name) + '</div>' +
        (d.groupName ? '<div class="dir-group">' + RR.esc(d.groupName) + '</div>' : '') + '</div></button>').join('');

      const contacts = [];
      if (s.address) contacts.push({ ic: ICON.pin, t: 'Адрес зала', v: s.address, href: s.mapQuery || s.address ? 'https://yandex.ru/maps/?text=' + encodeURIComponent(s.mapQuery || s.address) : '' });
      if (s.phone) contacts.push({ ic: ICON.phone, t: 'Телефон', v: s.phone, href: 'tel:' + s.phone.replace(/[^\d+]/g, '') });
      if (s.email) contacts.push({ ic: ICON.mail, t: 'Почта', v: s.email, href: 'mailto:' + s.email });
      if (s.tg) contacts.push({ ic: ICON.plane, t: 'Telegram', v: s.tg, href: s.tg.startsWith('http') ? s.tg : 'https://t.me/' + s.tg.replace('@', '') });
      if (s.whatsapp) contacts.push({ ic: ICON.chat, t: 'WhatsApp', v: s.whatsapp, href: s.whatsapp.startsWith('http') ? s.whatsapp : 'https://wa.me/' + s.whatsapp.replace(/[^\d]/g, '') });
      const contactHtml = contacts.length
        ? contacts.map(c => '<a class="contact-row" ' + (c.href ? 'href="' + RR.esc(c.href) + '" target="_blank" rel="noopener"' : '') + '><span class="ci">' + c.ic + '</span><span><b>' + RR.esc(c.t) + '</b><span>' + RR.esc(c.v) + '</span></span></a>').join('')
        : '<div class="card muted">Контакты скоро появятся. Оставьте заявку на тренировку — тренер свяжется с вами сам.</div>';

      const anns = (st.announcements || []).slice(0, 5);
      const annHtml = anns.length
        ? '<section class="section" id="announcements"><div class="sec-head"><h2 class="sec-title">Анонсы</h2></div><div class="ann-list">' +
          anns.map(a => '<button type="button" class="ann-card" data-ann-open="' + RR.esc(a.id) + '"><span class="ann-date">' + RR.esc(RR.fmtDate((a.createdAt || '').slice(0, 10))) + '</span><b>' + RR.esc(a.title) + '</b><span class="ann-ex">' + RR.esc((a.body || '').slice(0, 140)) + '</span></button>').join('') +
          '</div></section>'
        : '';
      const achItems = (s.coachAchievements || '').split('\n').map(x => x.trim()).filter(Boolean);
      const achHtml = achItems.length
        ? '<div class="ach-title">Регалии и квалификация</div><div class="ach-grid">' + achItems.map(a => '<div class="ach-item"><span class="ach-ic">' + ICON.medal + '</span><span>' + RR.esc(a) + '</span></div>').join('') + '</div>'
        : '';
      const mapHref = 'https://yandex.ru/maps/?text=' + encodeURIComponent(s.mapQuery || s.address || 'Санкт-Петербург, Дальневосточный проспект 30 к3');
      const PHIL = [
        { ic: 'target', t: 'Техническая подготовка', d: 'Стойка, перемещения, удары и защиты — база, на которой строится всё остальное.' },
        { ic: 'bolt', t: 'Физическая подготовка', d: 'Сила, скорость и выносливость под уровень группы.' },
        { ic: 'shield', t: 'Дисциплина', d: 'Режим, регулярность и уважение к партнёру на тренировке.' },
        { ic: 'move', t: 'Координация', d: 'Чувство дистанции, баланс и контроль собственного тела.' },
        { ic: 'users', t: 'Работа в парах', d: 'Отработка заданий с партнёром под контролем тренера.' },
        { ic: 'layers', t: 'Постепенность', d: 'Техника осваивается от простого к сложному, нагрузка растёт шаг за шагом.' },
        { ic: 'flag', t: 'Подготовка к соревнованиям', d: 'Отдельный трек для спортсменов, которые готовы выходить на старт.' },
      ];

      const groupChips = '<button type="button" class="tab' + (!this.filterGroup ? ' active' : '') + '" data-tfilter="">Все группы</button>' +
        groups.map(g => '<button type="button" class="tab' + (this.filterGroup === g.id ? ' active' : '') + '" data-tfilter="' + RR.esc(g.id) + '">' + RR.esc(g.name) + '</button>').join('');

      el.innerHTML =
        '<header class="topbar"><div class="brand">' + RR.logoSvg() +
          '<div><div class="brand-name">Рудой<span class="bn-sec"> · ' + RR.esc(s.sectionName || 'Смешанные единоборства') + '</span></div><div class="brand-sub">секция единоборств</div></div></div>' +
          '<nav class="topnav" id="topnav">' +
            '<button type="button" data-goto="about">О секции</button>' +
            '<button type="button" data-goto="dirs">Направления</button>' +
            '<button type="button" data-goto="trainings">Тренировки</button>' +
            '<button type="button" data-goto="coach">Тренер</button>' +
            '<button type="button" data-goto="venue">Зал</button>' +
            '<button type="button" data-goto="contacts">Контакты</button>' +
          '</nav>' +
          '<button type="button" class="cab-btn' + (user ? ' logged' : '') + '" data-act="open-cabinet">' + ICON.user + '<span>' + (user ? 'Мой кабинет' : 'Кабинет участника') + '</span></button></header>' +

        '<section class="hero">' +
          '<img class="hero-img" src="' + RR.esc(s.heroPhoto || '/assets/hero.jpg') + '" alt="Тренировка в секции Романа Рудого" onerror="this.src=\'/assets/train1.jpg\'">' +
          '<div class="hero-shade"></div>' +
          '<div class="hero-content">' +
            '<span class="hero-kicker"><i></i>Идёт набор в группы</span>' +
            '<h1 class="hero-title"><span class="thin">Секция</span>' + RR.esc(s.heroTitle || 'СМЕШАННЫЕ ЕДИНОБОРСТВА') + '</h1>' +
            '<p class="hero-sub">' + RR.esc(s.heroSubtitle || '') + '</p>' +
            '<div class="hero-cta">' +
              '<button type="button" class="btn btn-primary" data-act="book">ЗАПИСАТЬСЯ НА ТРЕНИРОВКУ</button>' +
              '<button type="button" class="btn btn-ghost" data-goto="about">О секции</button>' +
            '</div>' +
            '<div class="hero-next" id="hero-next"></div>' +
          '</div></section>' +

        '<div style="padding:18px 14px 0">' + RR.fightCard('ММА в зале', 'коснитесь — бой ускорится') + '</div>' +
        annHtml +

        '<nav class="chipnav" id="chipnav">' +
          '<button type="button" class="chip" data-goto="about">О секции</button>' +
          '<button type="button" class="chip" data-goto="dirs">Направления</button>' +
          '<button type="button" class="chip" data-goto="trainings">Тренировки</button>' +
          '<button type="button" class="chip" data-goto="coach">Тренер</button>' +
          '<button type="button" class="chip" data-goto="venue">Зал</button>' +
          '<button type="button" class="chip" data-goto="contacts">Контакты</button>' +
        '</nav>' +

        '<section class="section" id="about"><div class="sec-head"><h2 class="sec-title">О секции</h2></div>' +
          '<div class="about-photo"><img src="/assets/about.jpg" alt="Спарринг в ринге" loading="lazy"></div>' +
          '<div class="about-text">' + aboutParas + '</div>' +
          '<div class="stat-row">' +
            '<div class="stat"><b>' + (s.directions || []).length + '</b><span>направлений</span></div>' +
            '<div class="stat"><b>' + groups.length + '</b><span>групп</span></div>' +
            '<div class="stat"><b>' + (st.trainingsCount || 0) + '</b><span>тренировок впереди</span></div>' +
          '</div></section>' +

        '<section class="section" id="dirs"><div class="sec-head"><h2 class="sec-title">Направления</h2><p class="sec-sub">Выберите направление — расскажем подробнее и подберём группу.</p></div>' +
          '<div class="dir-grid">' + dirs + '</div></section>' +

        '<section class="section" id="trainings"><div class="sec-head"><h2 class="sec-title">Ближайшие тренировки</h2><p class="sec-sub">Нажмите на тренировку — откроется карточка с деталями и записью. Заявку подтвердит тренер.</p><button type="button" class="btn btn-ghost auto" data-act="open-schedule" style="margin-top:10px">Расписание на неделю</button></div>' +
          '<div class="tabs" id="tfilter" style="margin-bottom:14px">' + groupChips + '</div>' +
          '<div id="site-trainings"><div class="skel" style="height:74px;margin-bottom:10px"></div><div class="skel" style="height:74px;margin-bottom:10px"></div></div>' +
          (s.scheduleNote ? '<div class="card mt16" style="font-size:14px;color:var(--muted)">' + RR.esc(s.scheduleNote) + '</div>' : '') +
        '</section>' +

        '<section class="section" id="coach"><div class="sec-head"><h2 class="sec-title">Тренер</h2></div>' +
          '<div class="coach-card"><div class="coach-photo" data-act="open-coach" role="button" tabindex="0" aria-label="Подробнее о тренере"><img src="' + RR.esc(s.coachPhoto || '/assets/trainer.jpg') + '" alt="Роман Рудой — тренер по смешанным единоборствам" loading="lazy" onerror="this.src=\'/assets/train2.jpg\'"></div>' +
          '<div class="coach-body"><div class="coach-name">' + RR.esc(s.coachName || 'Роман Рудой') + '</div>' +
          '<div class="coach-role">' + RR.esc(s.coachRole || '') + '</div>' +
          (s.coachBio ? '<p>' + RR.esc(s.coachBio) + '</p>' : '') +
          (s.coachExp ? '<div class="coach-exp-chip">' + ICON.clock + '<span>' + RR.esc(s.coachExp) + '</span></div>' : '') +
          achHtml +
          '<button type="button" class="btn btn-primary btn-block mt16" data-act="book">Записаться на тренировку</button></div></div>' +
          '<div class="phil"><div class="ach-title" style="margin-top:0">Философия тренировок</div><div class="phil-grid">' +
            PHIL.map(p => '<div class="phil-item"><span class="ach-ic">' + ICON[p.ic] + '</span><div><b>' + RR.esc(p.t) + '</b><span>' + RR.esc(p.d) + '</span></div></div>').join('') +
          '</div></div></section>' +

        '<section class="section" id="venue"><div class="sec-head"><h2 class="sec-title">Место тренировок</h2><p class="sec-sub">Зал центра единоборств Fight-zone.pro, где проходят тренировки Романа Рудого.</p></div>' +
          '<div class="venue-card"><div class="venue-photos">' +
            '<img src="/assets/venue_ring.jpg" class="gal-click" data-act="open-gallery" data-idx="10" alt="Зал ударной техники с боксёрским рингом" loading="lazy">' +
            '<img src="/assets/venue_octagon.jpg" class="gal-click" data-act="open-gallery" data-idx="11" alt="Октагон для ММА" loading="lazy">' +
          '</div><div class="venue-body">' +
            '<div class="venue-name">Fight-zone.pro</div>' +
            '<ul class="venue-facts">' +
              '<li>' + ICON.pin + '<span><b>Адрес:</b> ' + RR.esc(s.address || 'Санкт-Петербург, Дальневосточный проспект, 30 к3, 2 этаж') + '</span></li>' +
              '<li>' + ICON.clock + '<span><b>Часы работы клуба:</b> Пн–Сб 08:30–22:00, воскресенье — выходной</span></li>' +
              '<li>' + ICON.metro + '<span><b>Метро:</b> «Улица Дыбенко» — 1,5 км, две остановки трамвая</span></li>' +
              '<li>' + ICON.shield + '<span><b>В зале:</b> боксёрский ринг, октагон для ММА, зал борьбы с татами, зона мешков</span></li>' +
              '<li>' + ICON.check + '<span><b>Экипировка:</b> шлемы, перчатки и защита ног доступны в аренду на ресепшен</span></li>' +
            '</ul>' +
            '<p class="muted small" style="margin-top:14px">Направления выше — персональные программы Романа Рудого. В центре Fight-zone.pro также занимаются другими видами единоборств: это программы клуба, а не секции тренера.</p>' +
            '<a class="btn btn-ghost mt16" href="' + RR.esc(mapHref) + '" target="_blank" rel="noopener">Открыть на Яндекс.Картах</a>' +
          '</div></div></section>' +

        '<section class="section" id="contacts"><div class="sec-head"><h2 class="sec-title">Контакты</h2></div>' +
          '<div class="contact-list">' + contactHtml + '</div>' +
          '<div class="gal-row"><img src="/assets/train2.jpg" class="gal-click" data-act="open-gallery" data-idx="5" alt="Тренировка" loading="lazy"><img src="/assets/train3.jpg" class="gal-click" data-act="open-gallery" data-idx="6" alt="Спарринг" loading="lazy"></div>' +
        '</section>' +

        '<footer class="foot"><b>' + RR.esc(s.sectionName || 'Смешанные единоборства') + ' · ' + RR.esc(s.coachName || 'Роман Рудой') + '</b><br><span>Запишитесь на первую тренировку — тренер подберёт группу под ваш уровень.</span></footer>';

      RR.initFighters(el);
      this.loadTrainings();
      this.bindScrollSpy(el);
    },

    bindScrollSpy(el) {
      const ids = ['about', 'dirs', 'trainings', 'coach', 'contacts'];
      if (!('IntersectionObserver' in window)) return;
      const chips = RR.qsa('#chipnav .chip, #topnav button', el);
      const byId = {};
      chips.forEach(c => { byId[c.getAttribute('data-goto')] = c; });
      const io = new IntersectionObserver((entries) => {
        entries.forEach(en => {
          if (en.isIntersecting) {
            chips.forEach(c => c.classList.remove('active'));
            const ch = byId[en.target.id];
            if (ch) { ch.classList.add('active'); ch.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); }
          }
        });
      }, { rootMargin: '-30% 0px -55% 0px' });
      ids.forEach(id => { const t = document.getElementById(id); if (t) io.observe(t); });
    },

    async loadTrainings() {
      const box = document.getElementById('site-trainings');
      if (!box) return;
      try {
        const from = RR.todayStr();
        const to = RR.addDays(from, 14);
        const q = '/api/trainings?from=' + from + '&to=' + to + (this.filterGroup ? '&groupId=' + encodeURIComponent(this.filterGroup) : '');
        const data = await RR.Api.get(q);
        this.trainings = data.trainings || [];
        this.renderTrainings();
      } catch (e) {
        box.innerHTML = '<div class="card muted">Расписание временно недоступно. Попробуйте обновить страницу.</div>';
      }
    },

    renderTrainings() {
      const box = document.getElementById('site-trainings');
      if (!box) return;
      const hn = document.getElementById('hero-next');
      if (hn) {
        hn.innerHTML = this.trainings.slice(0, 3).map(t =>
          '<button type="button" class="hn-item" data-train-book="' + RR.esc(t.id) + '"' + (t.freePlaces <= 0 ? ' style="opacity:.6"' : '') + '>' +
          '<span class="tdate"><span class="tdate-d" style="display:block">' + RR.dayNum(t.date) + '</span><span class="tdate-w" style="display:block">' + RR.weekdayShort(t.date) + '</span></span>' +
          '<span><span class="hn-t">' + RR.esc(t.timeStart) + (t.timeEnd ? '–' + RR.esc(t.timeEnd) : '') + '</span><br><span class="hn-s">' + RR.esc(t.groupName || '') + ' · ' + (t.freePlaces > 0 ? 'мест: ' + t.freePlaces : 'мест нет') + '</span></span></button>').join('');
      }
      if (!this.trainings.length) {
        box.innerHTML = '<div class="empty">' + RR.fightCard('Бойцы на отдыхе', '') + '<b style="margin-top:14px">Ближайших тренировок пока нет</b>Оставьте заявку — тренер предложит время ближайшей тренировки.<div class="mt16"><button type="button" class="btn btn-primary" data-act="book">Оставить заявку</button></div></div>';
        RR.initFighters(box);
        return;
      }
      const byDay = {};
      this.trainings.forEach(t => { (byDay[t.date] = byDay[t.date] || []).push(t); });
      const t0 = RR.todayStr();
      box.innerHTML = Object.keys(byDay).sort().map(date => {
        const rows = byDay[date].map(t => trainingRow(t)).join('');
        const when = date === t0 ? 'Сегодня' : (date === RR.addDays(t0, 1) ? 'Завтра' : RR.fmtDateFull(date));
        const rel = (date === t0 || date === RR.addDays(t0, 1));
        return '<div class="day-group"><div class="day-head"><span class="dh-d">' + RR.esc(when) + '</span>' + (rel ? '<span class="dh-w">' + RR.esc(RR.fmtDate(date)) + '</span>' : '') + '</div>' + rows + '</div>';
      }).join('');
    },

    openDirection(id) {
      const s = RR.state.site.settings;
      const d = (s.directions || []).find(x => x.id === id);
      if (!d) return;
      const groups = (RR.state.site.groups || []).filter(g => !d.groupName || g.name === d.groupName || g.direction === d.name);
      const grpHtml = groups.length
        ? groups.map(g => '<div class="kv"><span class="k">Группа</span><span class="v">' + RR.esc(g.name) + ' · ' + RR.esc(g.ageCategory || '') + '</span></div>').join('')
        : '';
      RR.Modal.open({
        title: d.name, tier: 'B', id: 'direction/' + d.id,
        content:
          '<div class="ann-photo"><img src="' + RR.esc(d.photo || '/assets/train1.jpg') + '" alt="" onerror="this.closest(\'.ann-photo\').style.display=\'none\'"></div>' +
          '<p style="color:#dfe3e9">' + RR.esc(d.desc || '') + '</p>' +
          '<div class="mt16">' + grpHtml +
          '<div class="kv"><span class="k">Тренер</span><span class="v">' + RR.esc(s.coachName || 'Роман Рудой') + '</span></div></div>' +
          '<div style="margin-top:18px">' + RR.fightCard('В работе', 'стойка · удар · защита') + '</div>',
        footer: '<button type="button" class="btn btn-primary" id="dir-book">Записаться на это направление</button>',
        onOpen(entry) {
          entry.footEl.querySelector('#dir-book').addEventListener('click', () => {
            RR.Booking.open({ direction: d });
          });
        },
      });
    },
  };

  /* ================= BOOKING WIZARD ================= */
  RR.Booking = {
    w: null,
    open(opts) {
      opts = opts || {};
      const s = RR.state.site ? RR.state.site.settings : {};
      const u = RR.state.user;
      this.w = {
        direction: opts.direction ? { id: opts.direction.id, name: opts.direction.name, groupName: opts.direction.groupName || '' } : null,
        groupId: opts.groupId || '',
        trainingId: opts.trainingId || '',
        name: u ? (u.name || '') : '',
        phone: u ? (u.phone || '') : '',
        email: u ? (u.email || '') : '',
        birthDate: u ? (u.birthDate || '') : '',
        experience: '', comment: '',
        parentName: '', parentPhone: '',
        clientToken: (crypto.randomUUID ? crypto.randomUUID() : 'tok-' + Date.now() + '-' + Math.random()),
        trainingsCache: {},
      };
      const w = this.w;
      this._started = false;
      this._rootIdx = RR.Modal.stack.length;
      if (opts.training || opts.trainingId) {
        let t = opts.training || null;
        if (!t && opts.trainingId) {
          const lists = [RR.Site.trainings || [], RR._schedList || [], RR.state.siteTrainings || []];
          for (const L of lists) { t = L.find(x => x.id === opts.trainingId) || null; if (t) break; }
        }
        if (t) {
          const dirs = (RR.state.site.settings.directions || []);
          const dirFound = dirs.find(d => d.name === t.direction || d.groupName === t.groupName) || null;
          w.direction = dirFound ? { id: dirFound.id, name: dirFound.name, groupName: dirFound.groupName || '' } : { id: '', name: t.direction || '', groupName: t.groupName || '' };
          w.groupId = t.groupId || w.groupId;
          w.trainingId = t.id;
          w.trainingObj = t;
          w.trainingsCache.list = [t];
        } else if (opts.trainingId) { w.trainingId = opts.trainingId; }
      }
      const startStep = (opts.trainingId || opts.training) ? 'contacts' : (opts.direction ? 'group' : 'direction');
      this['step_' + startStep](opts);
    },

    _groupsForDirection(w) {
      const groups = (RR.state.site && RR.state.site.groups) || [];
      if (!w.direction) return groups;
      let list = groups.filter(g => g.direction === w.direction.name || (w.direction.groupName && g.name === w.direction.groupName));
      return list.length ? list : groups;
    },

    _openStep(opts) {
      const first = !this._started;
      this._started = true;
      opts.tier = opts.tier || 'C';
      opts.lock = true;
      if (first) opts.id = 'booking';
      return RR.Modal.open(opts);
    },

    step_direction() {
      const s = RR.state.site.settings;
      const dirs = (s.directions || []).slice();
      const w = this.w;
      const html = '<p class="muted small mb12">Шаг 1 из 6 · Выберите направление. Тренер подтвердит группу и время после заявки.</p>' +
        dirs.map(d =>
          '<button type="button" class="optcard' + (w.direction && w.direction.id === d.id ? ' sel' : '') + '" data-dir="' + RR.esc(d.id) + '">' +
          '<span style="width:46px;height:46px;border-radius:12px;overflow:hidden;flex:none"><img src="' + RR.esc(d.photo || '/assets/train1.jpg') + '" style="width:100%;height:100%;object-fit:cover" onerror="this.style.display=\'none\'"></span>' +
          '<span class="oc-main"><span class="oc-t">' + RR.esc(d.name) + '</span>' +
          (d.groupName ? '<span class="oc-s" style="display:block">' + RR.esc(d.groupName) + '</span>' : '') + '</span>' +
          '<span class="oc-check">' + ICON.check + '</span></button>').join('') +
        '<div class="mt8">' + RR.fightCard('Перед боем', 'выберите направление') + '</div>';
      RR.Booking._openStep({
        title: 'Запись на тренировку',
        content: html,
        onOpen(entry) {
          RR.initFighters(entry.panel);
          RR.qsa('[data-dir]', entry.panel).forEach(btn => {
            btn.addEventListener('click', () => {
              const d = dirs.find(x => x.id === btn.getAttribute('data-dir'));
              if (!d) return;
              w.direction = { id: d.id, name: d.name, groupName: d.groupName || '' };
              w.groupId = ''; w.trainingId = '';
              RR.Booking.step_group();
            });
          });
        },
        onClose() { RR.stopFighters(); },
      });
    },

    step_group() {
      const w = this.w;
      const groups = this._groupsForDirection(w);
      const html = '<p class="muted small mb12">Шаг 2 из 6 · Группа для направления «' + RR.esc(w.direction ? w.direction.name : '') + '». Позже тренер может предложить другую.</p>' +
        groups.map(g => {
          const free = g.maxMembers - (g.membersCount || 0);
          return '<button type="button" class="optcard' + (w.groupId === g.id ? ' sel' : '') + '" data-grp="' + RR.esc(g.id) + '">' +
            '<span class="oc-main"><span class="oc-t">' + RR.esc(g.name) + '</span>' +
            '<span class="oc-s" style="display:block">' + RR.esc(g.ageCategory || '') + (g.level ? ' · ' + RR.esc(g.level) : '') + '</span>' +
            '<span class="oc-s" style="display:block">' + (g.price ? 'Занятия: ' + RR.money(g.price) + ' · ' : '') + 'мест в группе: ' + Math.max(0, free) + ' из ' + g.maxMembers + '</span></span>' +
            '<span class="oc-check">' + ICON.check + '</span></button>';
        }).join('') +
        '<button type="button" class="optcard" data-grp=""><span class="oc-main"><span class="oc-t">Пока без группы</span><span class="oc-s" style="display:block">Тренер подберёт группу под ваш уровень и возраст</span></span><span class="oc-check">' + ICON.check + '</span></button>';
      RR.Booking._openStep({
        title: 'Выбор группы',
        content: html,
        onOpen(entry) {
          RR.qsa('[data-grp]', entry.panel).forEach(btn => {
            btn.addEventListener('click', () => {
              w.groupId = btn.getAttribute('data-grp') || '';
              w.trainingId = '';
              RR.Booking.step_datetime();
            });
          });
        },
      });
    },

    async step_datetime() {
      const w = this.w;
      const entry = RR.Booking._openStep({
        title: 'Дата и время',
        content: '<p class="muted small mb12">Шаг 3 из 6 · Ближайшие две недели по выбранной группе.</p><div id="bk-dates"><div class="skel" style="height:70px;margin-bottom:10px"></div><div class="skel" style="height:70px;margin-bottom:10px"></div></div>',
      });
      const box = entry.bodyEl.querySelector('#bk-dates');
      const renderList = (list) => {
        let html = '';
        if (list.length) {
          const byDay = {};
          list.forEach(t => { (byDay[t.date] = byDay[t.date] || []).push(t); });
          const t0 = RR.todayStr();
          html = Object.keys(byDay).sort().map(date => {
            const when = date === t0 ? 'Сегодня' : (date === RR.addDays(t0, 1) ? 'Завтра' : RR.fmtDateFull(date));
            return '<div class="day-head"><span class="dh-d">' + RR.esc(when) + '</span></div>' + byDay[date].map(t => {
              const full = t.freePlaces <= 0;
              return '<button type="button" class="optcard' + (w.trainingId === t.id ? ' sel' : '') + '" data-tr="' + RR.esc(t.id) + '"' + (full ? ' disabled' : '') + '>' +
                '<span class="oc-main"><span class="oc-t">' + RR.esc(t.timeStart) + (t.timeEnd ? '–' + RR.esc(t.timeEnd) : '') + ' · ' + RR.esc(t.groupName) + '</span>' +
                '<span class="oc-s" style="display:block">' + (full ? 'мест нет' : 'свободных мест: ' + t.freePlaces) + '</span></span>' +
                '<span class="oc-check">' + ICON.check + '</span></button>';
            }).join('');
          }).join('');
        } else {
          html = '<div class="card muted">На ближайшие две недели тренировок этой группы не видно. Выберите «Без конкретной даты» ниже — тренер напишет ближайшее время.</div>';
        }
        html += '<button type="button" class="optcard mt8" data-tr=""><span class="oc-main"><span class="oc-t">Без конкретной даты</span><span class="oc-s" style="display:block">Тренер предложит удобное время после заявки</span></span><span class="oc-check">' + ICON.check + '</span></button>';
        box.innerHTML = html;
        RR.qsa('[data-tr]', box).forEach(btn => {
          btn.addEventListener('click', () => {
            w.trainingId = btn.getAttribute('data-tr') || '';
            RR.Booking.step_contacts();
          });
        });
      };
      try {
        const from = RR.todayStr();
        const to = RR.addDays(from, 14);
        let q = '/api/trainings?from=' + from + '&to=' + to;
        if (w.groupId) q += '&groupId=' + encodeURIComponent(w.groupId);
        const data = await RR.Api.get(q);
        w.trainingsCache.list = data.trainings || [];
        renderList(data.trainings || []);
      } catch (e) {
        box.innerHTML = '<div class="card muted">Не удалось загрузить расписание. Можно продолжить без даты — тренер подберёт время.</div>' +
          '<button type="button" class="optcard mt8" id="bk-nodate"><span class="oc-main"><span class="oc-t">Без конкретной даты</span></span><span class="oc-check">' + ICON.check + '</span></button>';
        const b = box.querySelector('#bk-nodate');
        if (b) b.addEventListener('click', () => { w.trainingId = ''; RR.Booking.step_contacts(); });
      }
    },

    step_contacts() {
      const w = this.w;
      const logged = !!RR.state.user;
      const html =
        '<p class="muted small mb12">Шаг 4 из 6 · Как с вами связаться? Тренер подтвердит запись по телефону.' + (logged ? ' Данные подставлены из вашего кабинета.' : '') + '</p>' +
        '<form class="form" id="bk-f1" novalidate>' +
          '<div class="field"><label for="bk-name">Ваше имя</label><input class="inp" id="bk-name" type="text" autocomplete="name" placeholder="Имя и фамилия" value="' + RR.esc(w.name) + '"></div>' +
          '<div class="field"><label for="bk-phone">Телефон</label><input class="inp" id="bk-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 ___ ___-__-__" value="' + RR.esc(w.phone) + '"><div class="hint">На этот номер придёт подтверждение записи</div></div>' +
          '<div class="field"><label for="bk-email">Почта <span style="text-transform:none;letter-spacing:0">(необязательно)</span></label><input class="inp" id="bk-email" type="email" inputmode="email" autocomplete="email" placeholder="you@example.ru" value="' + RR.esc(w.email) + '"><div class="hint">Нужна, чтобы позже войти в кабинет участника</div></div>' +
          '<div class="err-t hide" id="bk-e1"></div>' +
        '</form>';
      RR.Booking._openStep({
        title: 'Ваши контакты',
        content: html,
        footer: '<button type="button" class="btn btn-ghost auto" data-mback2>Назад</button><button type="button" class="btn btn-primary" id="bk-next1">Далее</button>',
        onOpen(entry) {
          const phoneInp = entry.bodyEl.querySelector('#bk-phone');
          phoneInp.addEventListener('input', () => { phoneInp.value = RR.fmtPhoneLive(phoneInp.value); });
          phoneInp.addEventListener('blur', () => { phoneInp.value = RR.fmtPhoneLive(phoneInp.value); });
          entry.footEl.querySelector('[data-mback2]').addEventListener('click', () => RR.Modal.closeTopUI());
          entry.footEl.querySelector('#bk-next1').addEventListener('click', () => {
            const name = entry.bodyEl.querySelector('#bk-name').value.trim();
            const phone = entry.bodyEl.querySelector('#bk-phone').value.trim();
            const email = entry.bodyEl.querySelector('#bk-email').value.trim();
            const errEl = entry.bodyEl.querySelector('#bk-e1');
            const digits = phone.replace(/\D/g, '');
            if (name.length < 2) { errEl.textContent = 'Укажите имя.'; errEl.classList.remove('hide'); return; }
            if (digits.length < 10) { errEl.textContent = 'Проверьте телефон — нужно 10–11 цифр.'; errEl.classList.remove('hide'); return; }
            if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { errEl.textContent = 'Проверьте адрес почты.'; errEl.classList.remove('hide'); return; }
            w.name = name; w.phone = phone; w.email = email;
            RR.Booking.step_age();
          });
        },
      });
    },

    step_age() {
      const w = this.w;
      const html =
        '<p class="muted small mb12">Шаг 5 из 6 · Возраст нужен, чтобы подобрать группу. Для учеников младше 18 лет потребуется контакт родителя.</p>' +
        '<form class="form" id="bk-f2" novalidate>' +
          '<div class="field"><label for="bk-birth">Дата рождения</label><input class="inp" id="bk-birth" type="date" value="' + RR.esc(w.birthDate) + '"></div>' +
          '<div id="bk-parent" class="hide">' +
            '<div class="card" style="border-color:rgba(229,72,77,.35)">' +
            '<b style="font-size:14px">Контакт родителя или представителя</b>' +
            '<p class="muted small mt8">Для несовершеннолетних запись оформляет родитель или законный представитель.</p>' +
            '<div class="field mt12"><label for="bk-pname">Имя родителя / представителя</label><input class="inp" id="bk-pname" type="text" placeholder="Имя и фамилия" value="' + RR.esc(w.parentName) + '"></div>' +
            '<div class="field mt12"><label for="bk-pphone">Телефон родителя</label><input class="inp" id="bk-pphone" type="tel" inputmode="tel" placeholder="+7 ___ ___-__-__" value="' + RR.esc(w.parentPhone) + '"></div>' +
            '<label class="checkrow mt8"><input type="checkbox" id="bk-pconsent"><span>Я подтверждаю, что я — родитель или законный представитель, и согласен на обработку персональных данных ученика.</span></label>' +
            '</div></div>' +
          '<div class="err-t hide" id="bk-e2"></div>' +
        '</form>';
      RR.Booking._openStep({
        title: 'Возраст ученика',
        content: html,
        footer: '<button type="button" class="btn btn-ghost auto" data-mback2>Назад</button><button type="button" class="btn btn-primary" id="bk-next2">Далее</button>',
        onOpen(entry) {
          const birth = entry.bodyEl.querySelector('#bk-birth');
          const parentBlock = entry.bodyEl.querySelector('#bk-parent');
          const upd = () => {
            const age = RR._ageFrom(birth.value);
            parentBlock.classList.toggle('hide', !(age !== null && age < 18));
          };
          birth.addEventListener('change', upd); birth.addEventListener('input', upd); upd();
          const pp = entry.bodyEl.querySelector('#bk-pphone');
          if (pp) pp.addEventListener('input', () => { pp.value = RR.fmtPhoneLive(pp.value); });
          entry.footEl.querySelector('[data-mback2]').addEventListener('click', () => RR.Modal.closeTopUI());
          entry.footEl.querySelector('#bk-next2').addEventListener('click', () => {
            const errEl = entry.bodyEl.querySelector('#bk-e2');
            const fail = (m) => { errEl.textContent = m; errEl.classList.remove('hide'); };
            if (!birth.value || isNaN(Date.parse(birth.value))) return fail('Укажите дату рождения.');
            const age = RR._ageFrom(birth.value);
            if (age !== null && age < 18) {
              const pn = entry.bodyEl.querySelector('#bk-pname').value.trim();
              const pp2 = entry.bodyEl.querySelector('#bk-pphone').value.replace(/\D/g, '');
              const pc = entry.bodyEl.querySelector('#bk-pconsent').checked;
              if (pn.length < 2 || pp2.length < 10) return fail('Укажите имя и телефон родителя или представителя.');
              if (!pc) return fail('Нужно согласие родителя на обработку данных.');
              w.parentName = pn; w.parentPhone = entry.bodyEl.querySelector('#bk-pphone').value.trim();
            } else { w.parentName = ''; w.parentPhone = ''; }
            w.birthDate = birth.value;
            RR.Booking.step_experience();
          });
        },
      });
    },

    step_experience() {
      const w = this.w;
      const html =
        '<p class="muted small mb12">Шаг 6 из 6 · Пара слов о себе — так тренер точнее подберёт группу.</p>' +
        '<form class="form" id="bk-f3" novalidate>' +
          '<div class="field"><label for="bk-exp">Опыт занятий</label>' +
          '<select class="inp" id="bk-exp">' +
            '<option value="">Выберите…</option>' +
            '<option' + (w.experience === 'Нет опыта' ? ' selected' : '') + '>Нет опыта</option>' +
            '<option' + (w.experience === 'Занимался раньше' ? ' selected' : '') + '>Занимался раньше</option>' +
            '<option' + (w.experience === 'Есть спортивная подготовка' ? ' selected' : '') + '>Есть спортивная подготовка</option>' +
          '</select></div>' +
          '<div class="field"><label for="bk-comment">Комментарий тренеру <span style="text-transform:none;letter-spacing:0">(необязательно)</span></label>' +
          '<textarea class="inp" id="bk-comment" placeholder="Цель занятий, пожелания по времени, вопросы…">' + RR.esc(w.comment) + '</textarea></div>' +
          '<div class="err-t hide" id="bk-e3"></div>' +
        '</form>';
      RR.Booking._openStep({
        title: 'Опыт и комментарий',
        content: html,
        footer: '<button type="button" class="btn btn-ghost auto" data-mback2>Назад</button><button type="button" class="btn btn-primary" id="bk-next3">К подтверждению</button>',
        onOpen(entry) {
          entry.footEl.querySelector('[data-mback2]').addEventListener('click', () => RR.Modal.closeTopUI());
          entry.footEl.querySelector('#bk-next3').addEventListener('click', () => {
            w.experience = entry.bodyEl.querySelector('#bk-exp').value;
            w.comment = entry.bodyEl.querySelector('#bk-comment').value.trim();
            RR.Booking.step_confirm();
          });
        },
      });
    },

    step_confirm() {
      const w = this.w;
      const groups = (RR.state.site && RR.state.site.groups) || [];
      const grp = groups.find(g => g.id === w.groupId);
      let tr = w.trainingObj || null;
      if (!tr && w.trainingId) {
        const cached = (w.trainingsCache && w.trainingsCache.list) || [];
        tr = cached.find(t => t.id === w.trainingId) || (RR.Site.trainings || []).find(t => t.id === w.trainingId) || null;
        if (!tr && RR.state.siteTrainings) tr = RR.state.siteTrainings.find(t => t.id === w.trainingId);
      }
      const age = RR._ageFrom(w.birthDate);
      const kv = (k, v) => v ? '<div class="kv"><span class="k">' + RR.esc(k) + '</span><span class="v">' + RR.esc(v) + '</span></div>' : '';
      const html =
        '<p class="muted small mb12">Проверьте заявку. После отправки тренер подтвердит её вручную и свяжется с вами.</p>' +
        '<div class="card">' +
          kv('Направление', w.direction ? w.direction.name : '') +
          kv('Группа', grp ? grp.name : 'Подберёт тренер') +
          (tr ? kv('Тренировка', RR.fmtDateFull(tr.date) + ' · ' + tr.timeStart) : kv('Тренировка', 'Без конкретной даты')) +
          kv('Имя', w.name) +
          kv('Телефон', w.phone) +
          kv('Почта', w.email) +
          kv('Дата рождения', w.birthDate ? RR.fmtDateFull(w.birthDate) + (age !== null ? ' (' + age + ' лет)' : '') : '') +
          kv('Опыт', w.experience) +
          (age !== null && age < 18 ? kv('Родитель', w.parentName + ' · ' + w.parentPhone) : '') +
          kv('Комментарий', w.comment) +
        '</div>' +
        '<label class="checkrow mt16"><input type="checkbox" id="bk-agree"><span>Я соглашаюсь с обработкой персональных данных и политикой конфиденциальности секции.</span></label>' +
        '<div class="err-t hide" id="bk-e4"></div>' +
        '<div class="mt12">' + RR.fightCard('Почти на тренировке', 'осталось подтвердить') + '</div>';
      RR.Booking._openStep({
        title: 'Подтверждение записи',
        content: html,
        footer: '<button type="button" class="btn btn-ghost auto" data-mback2>Назад</button><button type="button" class="btn btn-primary" id="bk-submit">Отправить заявку</button>',
        onOpen(entry) {
          RR.initFighters(entry.panel);
          entry.footEl.querySelector('[data-mback2]').addEventListener('click', () => RR.Modal.closeTopUI());
          const submitBtn = entry.footEl.querySelector('#bk-submit');
          submitBtn.addEventListener('click', async () => {
            const errEl = entry.bodyEl.querySelector('#bk-e4');
            const fail = (m) => { errEl.textContent = m; errEl.classList.remove('hide'); };
            if (!entry.bodyEl.querySelector('#bk-agree').checked) return fail('Подтвердите согласие на обработку данных.');
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="spin"></span>';
            try {
              const res = await RR.Api.post('/api/bookings', {
                clientToken: w.clientToken,
                name: w.name, phone: w.phone, email: w.email,
                birthDate: w.birthDate, experience: w.experience, comment: w.comment,
                parentName: w.parentName, parentPhone: w.parentPhone,
                consent: true,
                direction: w.direction ? w.direction.name : '',
                groupId: w.groupId, trainingId: w.trainingId,
              });
              RR.Booking._success(res.booking, tr);
            } catch (e) {
              submitBtn.disabled = false;
              submitBtn.textContent = 'Отправить заявку';
              fail(RR.errText(e));
            }
          });
        },
        onClose() { RR.stopFighters(); },
      });
    },

    _success(booking, tr) {
      const rootIdx = (typeof this._rootIdx === 'number') ? this._rootIdx : 0;
      RR.Modal.closeTo(rootIdx, true);
      if (RR.Hist) RR.Hist.replace();
      setTimeout(() => this._openSuccess(booking, tr), 190);
    },

    _openSuccess(booking, tr) {
      const logged = !!RR.state.user;
      const when = tr ? (RR.fmtDateFull(tr.date) + ' в ' + tr.timeStart) : 'тренер предложит время';
      this._lastSuccess = { booking, tr };
      RR.Modal.open({
        title: 'Заявка отправлена', tier: 'A', id: 'success',
        content:
          '<div class="center"><div class="success-ic">' + ICON.check + '</div>' +
          '<h3 style="font-size:19px;font-weight:900">Заявка № ' + RR.esc((booking.id || '').slice(-4).toUpperCase()) + '</h3>' +
          '<p class="muted mt8">Тренер рассмотрит заявку и подтвердит запись.<br>Тренировка: <b style="color:var(--text)">' + RR.esc(when) + '</b></p></div>' +
          '<div class="card mt16">' +
            '<div class="kv"><span class="k">Имя</span><span class="v">' + RR.esc(booking.name) + '</span></div>' +
            '<div class="kv"><span class="k">Статус</span><span class="v">' + RR.esc(RR.STATUS_LABEL[booking.status] || booking.status) + '</span></div>' +
            '<div class="kv"><span class="k">Телефон для связи</span><span class="v">' + RR.esc(booking.phone) + '</span></div>' +
          '</div>' +
          '<p class="muted small mt12 center">Когда тренер подтвердит заявку, ученик получит доступ в кабинет участника по телефону или почте — временный пароль выдаст тренер.</p>',
        footer: logged
          ? '<button type="button" class="btn btn-ghost auto" id="bk-done2">Закрыть</button><button type="button" class="btn btn-primary" id="bk-tocab">Мои заявки</button>'
          : '<button type="button" class="btn btn-primary" id="bk-done">Отлично</button>',
        onOpen(entry) {
          const done = entry.footEl.querySelector('#bk-done');
          if (done) done.addEventListener('click', () => RR.Modal.closeAllUI());
          const d2 = entry.footEl.querySelector('#bk-done2');
          if (d2) d2.addEventListener('click', () => RR.Modal.closeAllUI());
          const tocab = entry.footEl.querySelector('#bk-tocab');
          if (tocab) tocab.addEventListener('click', async () => {
            RR.Modal.closeAll();
            if (typeof RR.Student !== 'undefined') { RR.Student.show('trainings', { replace: true }); }
          });
        },
      });
      RR.toast('Заявка отправлена тренеру');
      if (RR.state.user && RR.state.user.role === 'student' && typeof RR.Student !== 'undefined' && RR.Student.refresh) RR.Student.refresh();
      if (typeof RR.Site !== 'undefined' && RR.Site.loadTrainings) RR.Site.loadTrainings();
    },
  };

  /* ================= SCHEDULE / TRAINING CARD / COACH / GALLERY / ANNOUNCEMENTS ================= */
  const GALLERY = [
    { src: '/assets/coach.webp', cap: 'Роман Рудой — тренер по смешанным единоборствам' },
    { src: '/assets/hero.webp', cap: 'Тренировка в секции Рудого' },
    { src: '/assets/trainer.jpg', cap: 'Роман Рудой' },
    { src: '/assets/about.jpg', cap: 'Спарринг в ринге' },
    { src: '/assets/train1.jpg', cap: 'Ударная техника' },
    { src: '/assets/train2.jpg', cap: 'Работа в парах' },
    { src: '/assets/train3.jpg', cap: 'Борьба в стойке' },
    { src: '/assets/train4.jpg', cap: 'Партер и контроль' },
    { src: '/assets/train5.jpg', cap: 'ОФП и кондиции' },
    { src: '/assets/train6.jpg', cap: 'Спарринг' },
    { src: '/assets/venue_ring.jpg', cap: 'Зал ударной техники Fight-zone.pro' },
    { src: '/assets/venue_octagon.jpg', cap: 'Октагон для ММА' },
  ];
  RR.GALLERY = GALLERY;

  RR.Site._schedHtml = function (list, groupId) {
    const t0 = RR.todayStr();
    const days = [];
    for (let i = 0; i < 7; i++) days.push(RR.addDays(t0, i));
    const byDay = {};
    list.forEach(t => { (byDay[t.date] = byDay[t.date] || []).push(t); });
    const groups = (RR.state.site && RR.state.site.groups) || [];
    const rel = d => (d === t0 ? 'Сегодня' : d === RR.addDays(t0, 1) ? 'Завтра' : '');
    const chip = t =>
      '<button type="button" class="sched-chip" data-tcard="' + RR.esc(t.id) + '">' +
        '<b>' + RR.esc(t.timeStart) + (t.timeEnd ? '–' + RR.esc(t.timeEnd) : '') + '</b>' +
        '<span>' + RR.esc(t.groupName || t.direction || '') + '</span>' +
        '<span class="sched-free' + (t.freePlaces <= 0 ? ' full' : '') + '">' + (t.freePlaces > 0 ? 'мест: ' + t.freePlaces : 'нет мест') + '</span>' +
      '</button>';
    const row = t =>
      '<button type="button" class="trow" data-tcard="' + RR.esc(t.id) + '"' + (t.freePlaces <= 0 ? ' style="opacity:.55"' : '') + '>' +
        '<div class="tdate"><div class="tdate-d">' + RR.dayNum(t.date) + '</div><div class="tdate-w">' + RR.weekdayShort(t.date) + '</div></div>' +
        '<div class="tinfo"><div class="tt">' + RR.esc(t.timeStart) + (t.timeEnd ? '–' + RR.esc(t.timeEnd) : '') + '</div><div class="ts">' + RR.esc(t.groupName || t.direction || '') + '</div></div>' +
        placesPill(t) +
      '</button>';
    const filter =
      '<div class="field" style="max-width:320px;margin-bottom:14px"><label for="sch-group">Группа</label>' +
      '<select class="inp" id="sch-group"><option value="">Все группы</option>' +
      groups.map(g => '<option value="' + RR.esc(g.id) + '"' + (g.id === groupId ? ' selected' : '') + '>' + RR.esc(g.name) + ' · ' + RR.esc(g.ageCategory || '') + '</option>').join('') +
      '</select></div>';
    const week =
      '<div class="sched-week">' +
      days.map(d =>
        '<div class="sched-col"><div class="sched-col-h"><b>' + RR.dayNum(d) + '</b><span>' + RR.weekdayShort(d) + (rel(d) ? ' · ' + rel(d) : '') + '</span></div>' +
        (byDay[d] || []).map(chip).join('') +
        ((byDay[d] || []).length ? '' : '<div class="sched-empty2">нет тренировок</div>') +
        '</div>'
      ).join('') +
      '</div>';
    const mobile =
      '<div class="sched-mobile"><div class="sched-tabs">' +
      days.map((d, i) => '<button type="button" class="tab' + (i === 0 ? ' active' : '') + '" data-daytab="' + d + '">' + RR.weekdayShort(d) + ' ' + RR.dayNum(d) + '</button>').join('') +
      '</div>' +
      days.map((d, i) =>
        '<div class="sched-panel' + (i === 0 ? ' on' : '') + '" data-daypanel="' + d + '">' +
        ((byDay[d] || []).length ? (byDay[d] || []).map(row).join('') : '<div class="card muted center">В этот день тренировок нет</div>') +
        '</div>'
      ).join('') +
      '</div>';
    return filter + week + mobile +
      '<p class="muted small mt16">Показана ближайшая неделя. Нажмите на тренировку — откроется карточка с деталями и записью.</p>' +
      '<button type="button" class="btn btn-ghost auto mt8" id="sch-all">Все ближайшие тренировки на главной</button>';
  };

  RR.Site.openSchedule = async function () {
    const entry = RR.Modal.open({
      title: 'Расписание тренировок', tier: 'C', id: 'schedule',
      content: '<div class="skel" style="height:90px;margin-bottom:10px"></div><div class="skel" style="height:90px"></div>',
    });
    if (!entry) return;
    let groupId = '';
    const render = () => {
      const list = (RR._schedList || []).filter(t => !groupId || t.groupId === groupId);
      entry.bodyEl.innerHTML = RR.Site._schedHtml(list, groupId);
      const sel = entry.bodyEl.querySelector('#sch-group');
      if (sel) sel.addEventListener('change', () => { groupId = sel.value; render(); });
      const all = entry.bodyEl.querySelector('#sch-all');
      if (all) all.addEventListener('click', () => {
        RR.Modal.closeAllUI();
        setTimeout(() => { const t = document.getElementById('trainings'); if (t) t.scrollIntoView({ behavior: 'smooth' }); }, 240);
      });
    };
    entry.bodyEl.addEventListener('click', (e) => {
      const tab = e.target.closest('[data-daytab]');
      if (!tab) return;
      const d = tab.getAttribute('data-daytab');
      RR.qsa('[data-daytab]', entry.bodyEl).forEach(b => b.classList.toggle('active', b === tab));
      RR.qsa('[data-daypanel]', entry.bodyEl).forEach(p => p.classList.toggle('on', p.getAttribute('data-daypanel') === d));
    });
    const load = async () => {
      try {
        const from = RR.todayStr(), to = RR.addDays(from, 13);
        const data = await RR.Api.get('/api/trainings?from=' + from + '&to=' + to);
        RR._schedList = data.trainings || [];
      } catch (e) { RR._schedList = null; }
      if (!entry.panel.isConnected) return;
      if (!RR._schedList) {
        entry.bodyEl.innerHTML = '<div class="card muted center">Не удалось загрузить расписание.<div class="mt12"><button type="button" class="btn btn-primary" id="sch-retry">Повторить</button></div></div>';
        const rb = entry.bodyEl.querySelector('#sch-retry');
        if (rb) rb.addEventListener('click', load);
        return;
      }
      render();
    };
    load();
  };

  RR.Site.openTraining = async function (id) {
    let t = ((RR._schedList || []).find(x => x.id === id)) || ((RR.Site.trainings || []).find(x => x.id === id)) || null;
    if (!t) {
      try {
        const from = RR.todayStr(), to = RR.addDays(from, 13);
        const data = await RR.Api.get('/api/trainings?from=' + from + '&to=' + to);
        RR._schedList = data.trainings || [];
        t = RR._schedList.find(x => x.id === id) || null;
      } catch (e) { /* below */ }
    }
    if (!t) { RR.toast('Тренировка не найдена'); return; }
    const s = RR.state.site.settings;
    const grp = ((RR.state.site.groups || []).find(g => g.id === t.groupId)) || null;
    const dir = (s.directions || []).find(d => d.name === t.direction || d.groupName === t.groupName) || null;
    const full = t.freePlaces <= 0;
    const kv = (k, v) => v ? '<div class="kv"><span class="k">' + RR.esc(k) + '</span><span class="v">' + RR.esc(v) + '</span></div>' : '';
    RR.Modal.open({
      title: 'Тренировка', tier: 'B', id: 'training/' + t.id,
      content:
        '<div class="ann-photo"><img src="' + RR.esc((dir && dir.photo) || '/assets/train1.jpg') + '" alt="" onerror="this.closest(\'.ann-photo\').style.display=\'none\'"></div>' +
        '<div class="mt12">' +
          kv('Дата', RR.fmtDateFull(t.date)) +
          kv('Время', t.timeStart + (t.timeEnd ? '–' + t.timeEnd : '')) +
          kv('Группа', t.groupName || '') +
          kv('Направление', t.direction || (grp ? grp.direction : '')) +
          kv('Возраст', grp ? grp.ageCategory : '') +
          kv('Уровень', grp ? grp.level : '') +
          kv('Стоимость', grp && grp.price ? RR.money(grp.price) + ' / месяц' : '') +
          kv('Тренер', s.coachName || 'Роман Рудой') +
          (full
            ? '<div class="card mt12" style="border-color:rgba(229,72,77,.4)"><b>Мест нет</b> <span class="muted">— группа набрана. Можно записаться без даты: тренер предложит ближайшее окно.</span></div>'
            : kv('Свободных мест', String(t.freePlaces))) +
        '</div>',
      footer: '<button type="button" class="btn btn-ghost auto" id="tr-back">Назад</button><button type="button" class="btn btn-primary" id="tr-book">Записаться на тренировку</button>',
      onOpen(e) {
        e.footEl.querySelector('#tr-back').addEventListener('click', () => RR.Modal.closeTopUI());
        e.footEl.querySelector('#tr-book').addEventListener('click', () => RR.Booking.open({ training: t }));
      },
    });
  };

  const PHILOSOPHY = [
    { ic: 'target', t: 'Техническая подготовка', d: 'Стойка, перемещения, удары и защиты — база, на которой строится всё остальное.' },
    { ic: 'bolt', t: 'Физическая подготовка', d: 'Сила, скорость и выносливость под уровень группы.' },
    { ic: 'shield', t: 'Дисциплина', d: 'Режим, регулярность и уважение к партнёру на тренировке.' },
    { ic: 'move', t: 'Координация', d: 'Чувство дистанции, баланс и контроль собственного тела.' },
    { ic: 'users', t: 'Работа в парах', d: 'Отработка заданий с партнёром под контролем тренера.' },
    { ic: 'layers', t: 'Постепенность', d: 'Техника осваивается от простого к сложному, нагрузка растёт шаг за шагом.' },
    { ic: 'flag', t: 'Подготовка к соревнованиям', d: 'Отдельный трек для спортсменов, которые готовы выходить на старт.' },
  ];

  RR.Site.openCoach = function () {
    const s = RR.state.site.settings;
    const achItems = (s.coachAchievements || '').split('\n').map(x => x.trim()).filter(Boolean);
    const paras = (s.coachBio || '').split(/\n\s*\n/).filter(Boolean).map(p => '<p>' + RR.esc(p).replace(/\n/g, '<br>') + '</p>').join('');
    const galIdx = [0, 1, 2, 4, 5, 10];
    RR.Modal.open({
      title: 'Тренер', tier: 'C', id: 'coach',
      content:
        '<div class="coach-modal-top"><div class="coach-modal-photo"><img src="' + RR.esc(s.coachPhoto || '/assets/coach.webp') + '" alt="Роман Рудой — тренер по смешанным единоборствам" onerror="this.src=\'/assets/train2.jpg\'"></div>' +
        '<div><div class="coach-name" style="font-size:24px">' + RR.esc(s.coachName || 'Роман Рудой') + '</div>' +
        '<div class="coach-role">' + RR.esc(s.coachRole || '') + '</div>' +
        (s.coachExp ? '<div class="coach-exp-chip" style="margin-top:10px">' + ICON.clock + '<span>' + RR.esc(s.coachExp) + '</span></div>' : '') +
        '<div class="mt12 coach-bio">' + paras + '</div></div></div>' +
        (achItems.length
          ? '<div class="ach-title" style="margin-top:20px">Регалии и квалификация</div><div class="ach-grid">' +
            achItems.map(a => '<div class="ach-item"><span class="ach-ic">' + ICON.medal + '</span><span>' + RR.esc(a) + '</span></div>').join('') + '</div>'
          : '') +
        '<div class="ach-title" style="margin-top:22px">Философия тренировок</div><div class="phil-grid">' +
          PHILOSOPHY.map(p => '<div class="phil-item"><span class="ach-ic">' + ICON[p.ic] + '</span><div><b>' + RR.esc(p.t) + '</b><span>' + RR.esc(p.d) + '</span></div></div>').join('') +
        '</div>' +
        '<div class="ach-title" style="margin-top:22px">Тренировки и зал</div><div class="coach-gal">' +
          galIdx.map(i => '<button type="button" data-gal-to="' + i + '" aria-label="' + RR.esc(GALLERY[i].cap) + '"><img src="' + GALLERY[i].src + '" alt="" loading="lazy"></button>').join('') +
        '</div>',
      footer: '<button type="button" class="btn btn-primary" id="coach-book">Записаться на тренировку</button>',
      onOpen(e) {
        RR.qsa('[data-gal-to]', e.panel).forEach(b => b.addEventListener('click', () => RR.Site.openGallery(parseInt(b.getAttribute('data-gal-to'), 10))));
        const bb = e.footEl.querySelector('#coach-book');
        if (bb) bb.addEventListener('click', () => RR.Booking.open({}));
      },
    });
  };

  RR.Site.openGallery = function (idx) {
    let i = (((parseInt(idx, 10) || 0) % GALLERY.length) + GALLERY.length) % GALLERY.length;
    const entry = RR.Modal.open({
      title: 'Галерея', tier: 'C', id: 'gallery/' + i,
      content:
        '<div class="gal-wrap"><div class="gal-stage" id="gal-stage"><img id="gal-img" alt=""></div>' +
        '<div class="gal-caprow"><span id="gal-cap"></span><span id="gal-count" class="muted"></span></div>' +
        '<div class="gal-nav"><button type="button" class="btn btn-ghost auto" id="gal-prev">← Назад</button><button type="button" class="btn btn-ghost auto" id="gal-next">Вперёд →</button></div>' +
        '<div class="gal-thumbs">' + GALLERY.map((g, j) => '<button type="button" data-gal-thumb="' + j + '" aria-label="' + RR.esc(g.cap) + '"><img src="' + g.src + '" alt="" loading="lazy"></button>').join('') + '</div>' +
        '<p class="hint center">Нажмите на фото, чтобы увеличить; листайте свайпом</p></div>',
      onOpen(e) {
        const img = e.bodyEl.querySelector('#gal-img');
        const cap = e.bodyEl.querySelector('#gal-cap');
        const cnt = e.bodyEl.querySelector('#gal-count');
        const stage = e.bodyEl.querySelector('#gal-stage');
        const show = (j) => {
          i = (((j % GALLERY.length) + GALLERY.length) % GALLERY.length);
          const g = GALLERY[i];
          img.src = g.src; img.alt = g.cap;
          img.classList.remove('zoomed'); img.style.transform = '';
          cap.textContent = g.cap;
          cnt.textContent = (i + 1) + ' / ' + GALLERY.length;
          RR.qsa('[data-gal-thumb]', e.bodyEl).forEach((b, k) => b.classList.toggle('on', k === i));
        };
        e.bodyEl.querySelector('#gal-prev').addEventListener('click', () => show(i - 1));
        e.bodyEl.querySelector('#gal-next').addEventListener('click', () => show(i + 1));
        RR.qsa('[data-gal-thumb]', e.bodyEl).forEach(b => b.addEventListener('click', () => show(parseInt(b.getAttribute('data-gal-thumb'), 10))));
        let d = null;
        stage.addEventListener('pointerdown', (ev) => { d = { sx: ev.clientX, sy: ev.clientY, lx: ev.clientX, ly: ev.clientY, px: 0, py: 0, moved: false }; });
        stage.addEventListener('pointermove', (ev) => {
          if (!d) return;
          const dx = ev.clientX - d.lx, dy = ev.clientY - d.ly;
          if (Math.abs(ev.clientX - d.sx) > 8 || Math.abs(ev.clientY - d.sy) > 8) d.moved = true;
          if (img.classList.contains('zoomed') && d.moved) {
            d.px += dx; d.py += dy;
            img.style.transform = 'translate(' + d.px + 'px,' + d.py + 'px) scale(1.8)';
          }
          d.lx = ev.clientX; d.ly = ev.clientY;
        });
        stage.addEventListener('pointerup', (ev) => {
          if (!d) return;
          const totalX = ev.clientX - d.sx;
          if (!d.moved) {
            img.classList.toggle('zoomed');
            if (!img.classList.contains('zoomed')) img.style.transform = '';
          } else if (!img.classList.contains('zoomed') && Math.abs(totalX) > 45) {
            show(i + (totalX < 0 ? 1 : -1));
          }
          d = null;
        });
        stage.addEventListener('pointercancel', () => { d = null; });
        show(i);
      },
    });
    return entry;
  };

  RR.Site.openAnnouncementById = function (id) {
    const a = ((RR.state.site && RR.state.site.announcements) || []).find(x => x.id === id);
    if (!a) return;
    RR.Modal.open({
      title: '', tier: 'B', id: 'announcement/' + a.id,
      content:
        (a.photo ? '<div class="ann-photo"><img src="' + RR.esc(a.photo) + '" alt="" onerror="this.closest(\'.ann-photo\').style.display=\'none\'"></div>' : '') +
        '<h3 style="font-size:20px;font-weight:900;line-height:1.25">' + RR.esc(a.title) + '</h3>' +
        '<div class="muted small mt8">' + RR.esc(RR.fmtDateTime(a.createdAt)) + ' · тренер Рудой</div>' +
        '<div class="mt12 ann-body">' + (a.body || '').split(/\n\s*\n/).filter(Boolean).map(p => '<p>' + RR.esc(p).replace(/\n/g, '<br>') + '</p>').join('') + '</div>',
    });
  };

  if (RR.Route) {
    RR.Route.register('success', () => { const s = RR.Booking._lastSuccess; if (s) RR.Booking._openSuccess(s.booking, s.tr); });
    RR.Route.register('schedule', () => RR.Site.openSchedule());
    RR.Route.register('training', (id) => RR.Site.openTraining(String(id || '').split('/')[1]));
    RR.Route.register('coach', () => RR.Site.openCoach());
    RR.Route.register('gallery', (id) => RR.Site.openGallery(parseInt(String(id || '').split('/')[1] || '0', 10)));
    RR.Route.register('direction', (id) => RR.Site.openDirection(String(id || '').split('/')[1]));
    RR.Route.register('announcement', (id) => RR.Site.openAnnouncementById(String(id || '').split('/')[1]));
    RR.Route.register('booking', () => RR.Booking.open({}));
    RR.Route.register('auth', () => RR.Auth.openLogin());
  }

  RR._ageFrom = function (birthDate) {
    if (!birthDate || !/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) return null;
    const b = new Date(birthDate + 'T12:00:00'); if (isNaN(b)) return null;
    const r = new Date();
    let age = r.getFullYear() - b.getFullYear();
    const m = r.getMonth() - b.getMonth();
    if (m < 0 || (m === 0 && r.getDate() < b.getDate())) age--;
    return age;
  };

  /* global site click delegation (bound once by app boot) */
  RR.Site.bindGlobal = function () {
    document.addEventListener('click', (e) => {
      const goto = e.target.closest('[data-goto]');
      if (goto) {
        const id = goto.getAttribute('data-goto');
        if (id === 'trainings') { RR.Site.openSchedule(); return; }
        if (id === 'coach') { RR.Site.openCoach(); return; }
        const t = document.getElementById(id);
        if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
        RR.qsa('#chipnav .chip').forEach(c => c.classList.toggle('active', c === goto));
        return;
      }
      const dir = e.target.closest('[data-dir-open]');
      if (dir) { RR.Site.openDirection(dir.getAttribute('data-dir-open')); return; }
      const tf = e.target.closest('[data-tfilter]');
      if (tf) {
        RR.Site.filterGroup = tf.getAttribute('data-tfilter') || '';
        RR.qsa('[data-tfilter]').forEach(b => b.classList.toggle('active', b === tf));
        RR.Site.loadTrainings();
        return;
      }
      const tb = e.target.closest('[data-train-book]');
      if (tb) { RR.Site.openTraining(tb.getAttribute('data-train-book')); return; }
      const tc = e.target.closest('[data-tcard]');
      if (tc) { RR.Site.openTraining(tc.getAttribute('data-tcard')); return; }
      const ann = e.target.closest('[data-ann-open]');
      if (ann) { RR.Site.openAnnouncementById(ann.getAttribute('data-ann-open')); return; }
    });
  };
})();
