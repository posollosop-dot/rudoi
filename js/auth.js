'use strict';
/* Authorization: login / registration / password recovery (phone or email + password).
 * Roles are assigned by the server — a student can never self-promote. */
(function () {
  RR.Auth = {
    _entry: null,

    openLogin() {
      this._open('login');
    },

    _open(mode) {
      const entry = RR.Modal.open({
        title: 'Кабинет участника', tier: 'C', id: 'auth',
        content: '<div id="auth-body"></div>',
        onOpen(e) { RR.Auth._entry = e; RR.Auth._render(mode); },
        onClose() { RR.Auth._entry = null; RR.stopFighters(); },
      });
      this._entry = entry;
      this._render(mode);
    },

    _render(mode) {
      const e = this._entry || RR.Modal.top();
      if (!e) return;
      const box = e.bodyEl.querySelector('#auth-body') || e.bodyEl;
      if (mode === 'login') box.innerHTML = this._loginHtml();
      else if (mode === 'register') box.innerHTML = this._registerHtml();
      else if (mode === 'forgot') box.innerHTML = this._forgotHtml();
      else if (mode === 'reset') box.innerHTML = this._resetHtml();
      RR.Modal.setTitle(mode === 'login' ? 'Вход в кабинет' : mode === 'register' ? 'Регистрация участника' : mode === 'forgot' ? 'Восстановление пароля' : 'Новый пароль');
      RR.Modal.clearFooter();
      this._bind(mode, box);
      RR.initFighters(box);
    },

    _loginHtml() {
      const last = '';
      return '<div class="tabs mb12" style="padding-bottom:0">' +
        '<button type="button" class="tab active" data-authmode="login">Вход</button>' +
        '<button type="button" class="tab" data-authmode="register">Регистрация</button></div>' +
        '<form class="form" id="auth-login-form" novalidate>' +
          '<div class="field"><label for="al-id">Телефон или почта</label>' +
          '<input class="inp" id="al-id" type="text" inputmode="email" autocomplete="username" placeholder="+7 999 123-45-67 или you@example.ru" value="' + RR.esc(last) + '"></div>' +
          '<div class="field"><label for="al-pw">Пароль</label>' +
          '<input class="inp" id="al-pw" type="password" autocomplete="current-password" placeholder="Ваш пароль"></div>' +
          '<div class="err-t hide" id="al-err"></div>' +
          '<button type="submit" class="btn btn-primary btn-block" id="al-submit">Войти</button>' +
          '<button type="button" class="btn btn-ghost btn-block" data-authmode="forgot">Забыли пароль?</button>' +
          '<p class="hint center">Временный пароль от тренера меняется после первого входа — в разделе «Профиль».</p>' +
        '</form>' +
        '<div class="mt16">' + RR.fightCard('Стойка · удар · защита', 'готовы к тренировке?') + '</div>';
    },

    _registerHtml() {
      return '<div class="tabs mb12" style="padding-bottom:0">' +
        '<button type="button" class="tab" data-authmode="login">Вход</button>' +
        '<button type="button" class="tab active" data-authmode="register">Регистрация</button></div>' +
        '<form class="form" id="auth-reg-form" novalidate>' +
          '<div class="field"><label for="ar-name">Имя и фамилия</label><input class="inp" id="ar-name" type="text" autocomplete="name" placeholder="Как обращаться в секции"></div>' +
          '<div class="field"><label for="ar-phone">Телефон</label><input class="inp" id="ar-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 ___ ___-__-__"><div class="hint">Телефон будет логином для входа</div></div>' +
          '<div class="field"><label for="ar-email">Почта <span style="text-transform:none;letter-spacing:0">(необязательно)</span></label><input class="inp" id="ar-email" type="email" inputmode="email" autocomplete="email" placeholder="you@example.ru"></div>' +
          '<div class="two">' +
            '<div class="field"><label for="ar-birth">Дата рождения</label><input class="inp" id="ar-birth" type="date"></div>' +
            '<div class="field"><label for="ar-exp">Опыт</label><select class="inp" id="ar-exp"><option value="">Выберите…</option><option>Нет опыта</option><option>Занимался раньше</option><option>Есть спортивная подготовка</option></select></div>' +
          '</div>' +
          '<div id="ar-parent" class="hide">' +
            '<div class="card" style="border-color:rgba(229,72,77,.35)">' +
            '<b style="font-size:14px">Родитель или представитель</b>' +
            '<div class="field mt12"><label for="ar-pname">Имя родителя</label><input class="inp" id="ar-pname" type="text" placeholder="Имя и фамилия"></div>' +
            '<div class="field mt12"><label for="ar-pphone">Телефон родителя</label><input class="inp" id="ar-pphone" type="tel" inputmode="tel" placeholder="+7 ___ ___-__-__"></div>' +
            '</div></div>' +
          '<div class="field"><label for="ar-pw">Пароль</label><input class="inp" id="ar-pw" type="password" autocomplete="new-password" placeholder="Минимум 6 символов"></div>' +
          '<div class="field"><label for="ar-pw2">Пароль ещё раз</label><input class="inp" id="ar-pw2" type="password" autocomplete="new-password" placeholder="Повторите пароль"></div>' +
          '<label class="checkrow"><input type="checkbox" id="ar-agree"><span>Соглашаюсь с обработкой персональных данных.</span></label>' +
          '<div class="err-t hide" id="ar-err"></div>' +
          '<button type="submit" class="btn btn-primary btn-block" id="ar-submit">Создать кабинет</button>' +
          '<p class="hint center">Группа будет назначена тренером после подтверждения первой заявки на тренировку.</p>' +
        '</form>';
    },

    _forgotHtml() {
      return '<form class="form" id="auth-forgot-form" novalidate>' +
        '<p class="muted">Укажите телефон или почту — пришлём код для смены пароля. Если аккаунта нет, код не придёт, но ошибка не показывается.</p>' +
        '<div class="field"><label for="af-id">Телефон или почта</label><input class="inp" id="af-id" type="text" inputmode="email" autocomplete="username" placeholder="+7 999 123-45-67 или you@example.ru"></div>' +
        '<div class="err-t hide" id="af-err"></div>' +
        '<button type="submit" class="btn btn-primary btn-block">Получить код</button>' +
        '<button type="button" class="btn btn-ghost btn-block" data-authmode="login">Назад к входу</button>' +
      '</form>';
    },

    _resetHtml() {
      return '<form class="form" id="auth-reset-form" novalidate>' +
        '<p class="muted">Введите код из письма или SMS и новый пароль. Код действует 15 минут.</p>' +
        '<div id="ar-devhint"></div>' +
        '<div class="field"><label for="ars-code">Код подтверждения</label><input class="inp" id="ars-code" inputmode="numeric" autocomplete="one-time-code" placeholder="6 цифр"></div>' +
        '<div class="field"><label for="ars-pw">Новый пароль</label><input class="inp" id="ars-pw" type="password" autocomplete="new-password" placeholder="Минимум 6 символов"></div>' +
        '<div class="field"><label for="ars-pw2">Новый пароль ещё раз</label><input class="inp" id="ars-pw2" type="password" autocomplete="new-password"></div>' +
        '<div class="err-t hide" id="ars-err"></div>' +
        '<button type="submit" class="btn btn-primary btn-block">Сменить пароль</button>' +
        '<button type="button" class="btn btn-ghost btn-block" data-authmode="login">Назад к входу</button>' +
      '</form>';
    },

    _bind(mode, box) {
      const self = this;
      RR.qsa('[data-authmode]', box).forEach(b => b.addEventListener('click', () => self._render(b.getAttribute('data-authmode'))));

      if (mode === 'login') {
        const form = box.querySelector('#auth-login-form');
        form.addEventListener('submit', async (ev) => {
          ev.preventDefault();
          const errEl = box.querySelector('#al-err');
          const btn = box.querySelector('#al-submit');
          const idf = box.querySelector('#al-id').value.trim();
          const pw = box.querySelector('#al-pw').value;
          const fail = (m) => { errEl.textContent = m; errEl.classList.remove('hide'); };
          if (!idf) return fail('Укажите телефон или почту.');
          if (!pw) return fail('Введите пароль.');
          btn.disabled = true; btn.innerHTML = '<span class="spin"></span>';
          try {
            const res = await RR.Api.post('/api/auth/login', { identifier: idf, password: pw });
            await RR.onLoggedIn(res.user);
            if (res.tempCleared) RR.toast('Временный пароль сменён. Рекомендуем задать свой в профиле.');
            else RR.toast('С возвращением, ' + (res.user.name || '').split(' ')[0] + '!');
          } catch (e) {
            btn.disabled = false; btn.textContent = 'Войти';
            fail(RR.errText(e));
          }
        });
      }

      if (mode === 'register') {
        const birth = box.querySelector('#ar-birth');
        const parent = box.querySelector('#ar-parent');
        const upd = () => {
          const age = RR._ageFrom(birth.value);
          parent.classList.toggle('hide', !(age !== null && age < 18));
        };
        birth.addEventListener('change', upd); birth.addEventListener('input', upd);
        const phone = box.querySelector('#ar-phone');
        phone.addEventListener('input', () => { phone.value = RR.fmtPhoneLive(phone.value); });
        const pp = box.querySelector('#ar-pphone');
        if (pp) pp.addEventListener('input', () => { pp.value = RR.fmtPhoneLive(pp.value); });
        box.querySelector('#auth-reg-form').addEventListener('submit', async (ev) => {
          ev.preventDefault();
          const errEl = box.querySelector('#ar-err');
          const btn = box.querySelector('#ar-submit');
          const fail = (m) => { errEl.textContent = m; errEl.classList.remove('hide'); };
          const name = box.querySelector('#ar-name').value.trim();
          const ph = box.querySelector('#ar-phone').value.trim();
          const email = box.querySelector('#ar-email').value.trim();
          const pw = box.querySelector('#ar-pw').value;
          const pw2 = box.querySelector('#ar-pw2').value;
          const age = RR._ageFrom(birth.value);
          if (!box.querySelector('#ar-agree').checked) return fail('Нужно согласие на обработку данных.');
          if (pw !== pw2) return fail('Пароли не совпадают.');
          let parentName = '', parentPhone = '';
          if (age !== null && age < 18) {
            parentName = box.querySelector('#ar-pname').value.trim();
            parentPhone = box.querySelector('#ar-pphone').value.trim();
            if (parentName.length < 2 || parentPhone.replace(/\D/g, '').length < 10) return fail('Для несовершеннолетних нужны имя и телефон родителя.');
          }
          btn.disabled = true; btn.innerHTML = '<span class="spin"></span>';
          try {
            const res = await RR.Api.post('/api/auth/register', {
              name, phone: ph, email, password: pw,
              birthDate: birth.value, experience: box.querySelector('#ar-exp').value,
              parentName, parentPhone,
            });
            await RR.onLoggedIn(res.user);
            RR.toast('Кабинет создан. Запишитесь на первую тренировку!');
          } catch (e) {
            btn.disabled = false; btn.textContent = 'Создать кабинет';
            fail(RR.errText(e));
          }
        });
      }

      if (mode === 'forgot') {
        box.querySelector('#auth-forgot-form').addEventListener('submit', async (ev) => {
          ev.preventDefault();
          const errEl = box.querySelector('#af-err');
          const idf = box.querySelector('#af-id').value.trim();
          if (!idf) { errEl.textContent = 'Укажите телефон или почту.'; errEl.classList.remove('hide'); return; }
          try {
            const res = await RR.Api.post('/api/auth/forgot', { identifier: idf });
            self._pendingIdf = idf;
            self._render('reset');
            if (res.devCode) {
              const hint = box.querySelector('#ar-devhint');
              if (hint) hint.innerHTML = '<div class="tempbox" style="margin:0 0 14px"><div class="small muted">Dev-режим: код подтверждения</div><div class="tpw">' + RR.esc(res.devCode) + '</div></div>';
            }
            RR.toast('Если аккаунт существует, код уже отправлен.');
          } catch (e) {
            errEl.textContent = RR.errText(e); errEl.classList.remove('hide');
          }
        });
      }

      if (mode === 'reset') {
        box.querySelector('#auth-reset-form').addEventListener('submit', async (ev) => {
          ev.preventDefault();
          const errEl = box.querySelector('#ars-err');
          const fail = (m) => { errEl.textContent = m; errEl.classList.remove('hide'); };
          const code = box.querySelector('#ars-code').value.trim();
          const pw = box.querySelector('#ars-pw').value;
          const pw2 = box.querySelector('#ars-pw2').value;
          if (!code) return fail('Введите код подтверждения.');
          if (pw.length < 6) return fail('Новый пароль — минимум 6 символов.');
          if (pw !== pw2) return fail('Пароли не совпадают.');
          try {
            await RR.Api.post('/api/auth/reset', { identifier: self._pendingIdf || '', code, newPassword: pw });
            self._render('login');
            RR.toast('Пароль изменён. Войдите с новым паролем.');
          } catch (e) { fail(RR.errText(e)); }
        });
      }
    },

    async logout() {
      try { await RR.Api.post('/api/auth/logout', {}); } catch (e) { /* clear anyway */ }
      if (typeof RR.onLoggedOut === 'function') RR.onLoggedOut();
      RR.toast('Вы вышли из кабинета.');
    },
  };
})();
