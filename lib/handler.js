'use strict';
/* ММА · Роман Рудой — backend core (local server.js + Vercel api/[...path].js)
 * Roles are assigned by the server (owner | student). Passwords: scrypt, never plaintext
 * (except a one-time temporary password shown to the owner after booking confirmation;
 *  it is cleared after the student's first login).
 * State: data/state.json locally; in-memory on serverless (production needs a real DB).
 */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

/* ---------- utils ---------- */
let _seq = 0;
function uid(p) { return (p || 'x') + '_' + Date.now().toString(36) + (++_seq).toString(36) + crypto.randomBytes(3).toString('hex'); }
function nowISO() { return new Date().toISOString(); }
function cleanStr(v, max) { return String(v == null ? '' : v).replace(/[<>]/g, '').trim().slice(0, max || 300); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function hashPw(pw) {
  const salt = crypto.randomBytes(16).toString('hex');
  return salt + ':' + crypto.scryptSync(String(pw), salt, 64).toString('hex');
}
function verifyPw(pw, stored) {
  try {
    const [salt, hash] = String(stored || '').split(':');
    if (!salt || !hash) return false;
    const a = crypto.scryptSync(String(pw || ''), salt, 64);
    const b = Buffer.from(hash, 'hex');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch (e) { return false; }
}
function phoneDigits(p) { return String(p || '').replace(/\D/g, ''); }
function phoneDisplay(d) {
  const x = phoneDigits(d);
  if (x.length === 11 && (x[0] === '7' || x[0] === '8')) return '+7 ' + x.slice(1, 4) + ' ' + x.slice(4, 7) + '-' + x.slice(7, 9) + '-' + x.slice(9, 11);
  return cleanStr(d, 32);
}
function validDateStr(s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')) && !isNaN(Date.parse(String(s) + 'T12:00:00')); }
function ageAt(birthDate, refDate) {
  if (!validDateStr(birthDate)) return null;
  const b = new Date(birthDate + 'T12:00:00'), r = refDate ? new Date(refDate + 'T12:00:00') : new Date();
  let age = r.getFullYear() - b.getFullYear();
  const m = r.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && r.getDate() < b.getDate())) age--;
  return age;
}
function addDays(dateStr, n) {
  const d = new Date(dateStr + 'T12:00:00'); d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}
function todayStr() { return new Date().toISOString().slice(0, 10); }
function json(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(body);
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []; let size = 0;
    req.on('data', c => { size += c.length; if (size > 6 * 1024 * 1024) { reject(new Error('too_large')); req.destroy(); } chunks.push(c); });
    req.on('end', () => { const raw = Buffer.concat(chunks).toString('utf8'); if (!raw) return resolve({}); try { resolve(JSON.parse(raw)); } catch (e) { reject(new Error('bad_json')); } });
    req.on('error', reject);
  });
}
/* simple in-memory rate limits: key -> [timestamps] */
const RL = new Map();
function rateLimited(key, limit, windowMs) {
  const t = Date.now(); const arr = (RL.get(key) || []).filter(x => t - x < windowMs);
  if (arr.length >= limit) { RL.set(key, arr); return true; }
  arr.push(t); RL.set(key, arr); return false;
}
function reqIp(req) {
  try { return String((req.headers && req.headers['x-forwarded-for']) || (req.socket && req.socket.remoteAddress) || (req.connection && req.connection.remoteAddress) || '').split(',')[0].trim(); }
  catch (e) { return ''; }
}

/* ---------- state ---------- */
let MEM = null;
const DATA_FILE = () => process.env.DATA_FILE || path.join(__dirname, '..', 'data', 'state.json');
function loadState() {
  if (MEM) return MEM;
  try { MEM = JSON.parse(fs.readFileSync(DATA_FILE(), 'utf8')); } catch (e) { MEM = null; }
  if (!MEM || !Array.isArray(MEM.users)) MEM = emptyState();
  if (!MEM.seeded) { seed(MEM); MEM.seeded = true; saveState(); }
  return MEM;
}
function saveState() { try { fs.mkdirSync(path.dirname(DATA_FILE()), { recursive: true }); fs.writeFileSync(DATA_FILE(), JSON.stringify(MEM)); } catch (e) { /* read-only runtime: in-memory */ } }
function emptyState() {
  return { seeded: false, users: [], sessions: {}, groups: [], trainings: [], bookings: [], attendance: [], notifications: [], announcements: [], payments: [], resets: {}, audit: [], settings: null };
}

/* ---------- seed ---------- */
function seed(st) {
  const ownerPass = process.env.RR_OWNER_PASS || 'owner2026';
  const owner = { id: uid('u'), name: 'Роман Рудой', email: 'admin@rudoy.club', phone: '', phoneDigits: '', pw: hashPw(ownerPass),
    role: 'owner', status: 'active', birthDate: '', experience: '', parentName: '', parentPhone: '', groupId: '', coachNote: '', createdAt: nowISO() };
  st.users.push(owner);

  const demoStudent = { id: uid('u'), name: 'Дмитрий Волков', email: 'student@rudoy.club', phone: '+7 999 123-45-67', phoneDigits: '79991234567', pw: hashPw('demo1234'),
    role: 'student', status: 'active', birthDate: '2007-05-14', experience: 'Занимался раньше', parentName: '', parentPhone: '', groupId: '', coachNote: 'Демо-ученик для показа кабинета.', createdAt: '2025-09-01T10:00:00.000Z' };
  st.users.push(demoStudent);

  const groupsSpec = [
    { key: 'adult', name: 'Взрослая группа', direction: 'Смешанные единоборства (ММА)', ageCategory: '18+', level: 'Любой уровень', maxMembers: 16, price: 5000, days: [1, 3, 5], timeStart: '19:00', timeEnd: '20:30', active: true },
    { key: 'juniors', name: 'Юниоры 14–17', direction: 'Смешанные единоборства (ММА)', ageCategory: '14–17 лет', level: 'Базовая подготовка', maxMembers: 14, price: 4000, days: [2, 4, 6], timeStart: '17:30', timeEnd: '19:00', active: true },
    { key: 'kids', name: 'Дети 7–13', direction: 'Смешанные единоборства (ММА)', ageCategory: '7–13 лет', level: 'Начальный', maxMembers: 12, price: 4000, days: [2, 4], timeStart: '16:00', timeEnd: '17:00', active: true },
    { key: 'ofp', name: 'ОФП вечер', direction: 'Общая физическая подготовка', ageCategory: '18+', level: 'Любой уровень', maxMembers: 20, price: 3500, days: [1, 4], timeStart: '20:00', timeEnd: '21:00', active: true },
  ];
  const groupsByKey = {};
  groupsSpec.forEach(g => {
    const grp = { id: uid('g'), name: g.name, direction: g.direction, ageCategory: g.ageCategory, level: g.level, coachName: 'Роман Рудой',
      maxMembers: g.maxMembers, price: g.price, active: true, createdAt: nowISO() };
    st.groups.push(grp); groupsByKey[g.key] = { ...grp, spec: g };
  });
  demoStudent.groupId = groupsByKey.adult.id;

  // trainings: past 21 days + next 21 days by pattern
  const t0 = todayStr();
  Object.values(groupsByKey).forEach(({ spec, id }) => {
    for (let off = -21; off <= 21; off++) {
      const date = addDays(t0, off);
      const dow = new Date(date + 'T12:00:00').getDay();
      if (!spec.days.includes(dow)) continue;
      st.trainings.push({ id: uid('t'), groupId: id, date, timeStart: spec.timeStart, timeEnd: spec.timeEnd, title: '', limit: spec.maxMembers, status: 'scheduled', createdAt: nowISO() });
    }
  });
  // demo attendance for demo student in adult group (past)
  let mi = 0;
  st.trainings.filter(t => t.groupId === groupsByKey.adult.id && t.date < t0).sort((a, b) => a.date.localeCompare(b.date)).forEach(t => {
    let mark = 'present';
    if (mi === 2) mark = 'absent'; else if (mi === 5) mark = 'excused'; else if (mi === 7) mark = 'absent';
    st.attendance.push({ id: uid('a'), trainingId: t.id, userId: demoStudent.id, mark, updatedAt: nowISO(), updatedBy: owner.id });
    mi++;
  });
  const nextAdult = st.trainings.filter(t => t.groupId === groupsByKey.adult.id && t.date >= t0).sort((a, b) => a.date.localeCompare(b.date))[0];
  const nextKids = st.trainings.filter(t => t.groupId === groupsByKey.kids.id && t.date >= t0).sort((a, b) => a.date.localeCompare(b.date))[0];
  // demo bookings pending at the owner
  st.bookings.push({ id: uid('b'), clientToken: 'seed-booking-1', userId: '', name: 'Артём Ковалёв', phone: '+7 916 555-01-01', phoneDigits: '79165550101', email: 'artem@example.ru',
    birthDate: '2004-11-03', experience: 'Занимался раньше', comment: 'Хочу сначала прийти на одну тренировку.', parentName: '', parentPhone: '',
    direction: 'Смешанные единоборства (ММА)', groupId: groupsByKey.adult.id, trainingId: nextAdult ? nextAdult.id : '', status: 'new', ownerComment: '', tempPw: '', createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString() });
  st.bookings.push({ id: uid('b'), clientToken: 'seed-booking-2', userId: '', name: 'София Соколова', phone: '+7 925 555-02-02', phoneDigits: '79255550202', email: 'maria.sokolova@example.ru',
    birthDate: '2015-03-02', experience: 'Нет опыта', comment: '', parentName: 'Мария Соколова', parentPhone: '+7 925 555-02-02',
    direction: 'Смешанные единоборства (ММА)', groupId: groupsByKey.kids.id, trainingId: nextKids ? nextKids.id : '', status: 'pending', ownerComment: '', tempPw: '', createdAt: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString() });
  // payment demo record
  st.payments.push({ id: uid('p'), userId: demoStudent.id, amount: 5000, periodText: 'Декабрь 2026', date: addDays(t0, -9), status: 'paid', note: 'Абонемент, демо-запись', createdAt: nowISO() });
  // announcement from real section story (28.12 — last training, restart Jan 4)
  st.announcements.push({ id: uid('n'), title: 'С 4 января — по обычному расписанию', body: '28 декабря — заключительная тренировка этого года. С 4 января занятия идут по обычному расписанию групп. До встречи в зале!', photo: '', audience: { type: 'all' }, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(), authorId: owner.id });
  // welcome notification for demo student
  st.notifications.push({ id: uid('nt'), userId: demoStudent.id, text: 'Добро пожаловать в секцию! Здесь появятся ближайшие тренировки, объявления тренера и история посещений.', type: 'system', read: false, createdAt: nowISO() });

  st.settings = {
    sectionName: 'СМЕШАННЫЕ ЕДИНОБОРСТВА',
    heroTitle: 'СМЕШАННЫЕ ЕДИНОБОРСТВА',
    heroSubtitle: 'Секция Романа Рудого. Смешанные единоборства: ударная техника, борьба и партер — взрослым и детям.',
    heroPhoto: '/assets/hero.webp',
    aboutText: 'Смешанные единоборства (ММА) объединяют ударную технику, борьбу в стойке и работу в партере.\n\nМы тренируем технику последовательно: сначала стойка и перемещения, затем удары и защиты, потом борьбу в стойке, проход в ноги и контроль в партере. Работа в парах и спарринги — только после базовой подготовки; нагрузка подбирается под уровень группы.',
    coachName: 'Роман Рудой',
    coachRole: 'Тренер по смешанным единоборствам (ММА)',
    coachPhoto: '/assets/coach.webp',
    coachBio: 'Роман Рудой — тренер по смешанным единоборствам. Ведёт группы детей и взрослых: ударная техника, борьба в стойке и партере, работа в парах — с постепенным усложнением нагрузки. Тренировки проходят в центре единоборств Fight-zone.pro.',
    coachExp: 'Работа с детьми и взрослыми с 2014 года',
    coachAchievements: 'Кандидат в мастера спорта по смешанным единоборствам\nЧемпион Санкт-Петербурга по смешанным единоборствам\nНеоднократный победитель и призёр турниров по ММА\nПризёр турниров по боевому самбо и грэпплингу\nМагистратура Института физической культуры и спорта им. А. И. Герцена\nПедагогическое образование в области физической культуры и спорта',
    address: 'Санкт-Петербург, Дальневосточный проспект, 30 к3, 2 этаж',
    phone: '+7 (812) 989-23-77',
    email: '',
    mapQuery: 'Санкт-Петербург, Дальневосточный проспект 30 к3, Fight-zone.pro',
    tg: '@FightZoneProSPB',
    whatsapp: '+7 (991) 014-85-72',
    scheduleNote: 'На первую тренировку приходите за 15 минут: познакомимся, подберём группу под ваш уровень и выдадим всё необходимое для старта.',
    directions: [
      { id: 'd1', name: 'ММА — смешанные единоборства', desc: 'Полный раздел: стойка и перемещения, ударная техника, борьба в стойке, партер, работа в парах и спарринги. База для взрослых и юниоров.', photo: '/assets/train1.jpg', groupName: 'Взрослая группа' },
      { id: 'd2', name: 'Ударная техника', desc: 'Удары руками и ногами из стойки ММА: джеб и кросс, хуки, лоукик и мидл-кик. Дистанция, корпус и возврат в стойку. Отработка на лапах, мешках и в парах.', photo: '/assets/train2.jpg', groupName: 'Взрослая группа' },
      { id: 'd3', name: 'Борьба в стойке и клинч', desc: 'Контроль дистанции в клинче и у сетки: проход в ноги, броски с захватом корпуса, защита от тейкдаунов.', photo: '/assets/train3.jpg', groupName: 'Юниоры 14–17' },
      { id: 'd4', name: 'Партер и контроль', desc: 'Позиции сверху и снизу: проходы гарда, удержания, выходы из-под соперника и контроль после тейкдауна.', photo: '/assets/train4.jpg', groupName: 'Взрослая группа' },
      { id: 'd5', name: 'Работа в парах и спарринги', desc: 'Парная отработка и учебные спарринги с защитной экипировкой под контролем тренера. Только после базовой подготовки.', photo: '/assets/train5.jpg', groupName: 'Юниоры 14–17' },
      { id: 'd6', name: 'Общая физическая подготовка', desc: 'Сила, выносливость и подвижность: база, которая держит ударную и борцовскую работу и снижает травматизм.', photo: '/assets/train6.jpg', groupName: 'ОФП вечер' },
      { id: 'd7', name: 'Защитные действия и контратака', desc: 'Уклонения, блоки, уход с линии атаки, защита от тейкдаунов и встречные действия. Защита как основа спокойного боя.', photo: '/assets/trainer.jpg', groupName: 'Юниоры 14–17' },
    ],
  };
}

/* ---------- domain helpers ---------- */
function notify(st, userId, text, type) {
  if (!userId) return;
  st.notifications.push({ id: uid('nt'), userId, text, type: type || 'system', read: false, createdAt: nowISO() });
}
function audit(st, actorId, action, meta) { st.audit.push({ id: uid('au'), ts: nowISO(), actorId: actorId || '', action, meta: meta || {} }); }
function groupOf(st, id) { return st.groups.find(g => g.id === id) || null; }
function userOf(st, id) { return st.users.find(u => u.id === id) || null; }
function groupsMembers(st, groupId) { return st.users.filter(u => u.role === 'student' && u.groupId === groupId && u.status === 'active'); }
function activeBookingsForTraining(st, trainingId) {
  return st.bookings.filter(b => b.trainingId === trainingId && ['new', 'pending', 'confirmed'].includes(b.status));
}
function trainingView(st, t, viewer) {
  const g = groupOf(st, t.groupId);
  const booked = activeBookingsForTraining(st, t.id).length;
  return {
    id: t.id, groupId: t.groupId, groupName: g ? g.name : '', direction: g ? g.direction : '',
    date: t.date, timeStart: t.timeStart, timeEnd: t.timeEnd, title: t.title || '', limit: t.limit,
    status: t.status, bookedCount: booked, freePlaces: Math.max(0, t.limit - booked),
    membersCount: g ? groupsMembers(st, g.id).length : 0,
  };
}
function bookingView(st, b) {
  const g = b.groupId ? groupOf(st, b.groupId) : null;
  const t = b.trainingId ? st.trainings.find(x => x.id === b.trainingId) : null;
  return { id: b.id, userId: b.userId || '', name: b.name, phone: b.phone, email: b.email || '', birthDate: b.birthDate || '',
    experience: b.experience || '', comment: b.comment || '', parentName: b.parentName || '', parentPhone: b.parentPhone || '',
    direction: b.direction || '', groupId: b.groupId || '', groupName: g ? g.name : '', trainingId: b.trainingId || '',
    training: t ? { date: t.date, timeStart: t.timeStart, timeEnd: t.timeEnd } : null,
    status: b.status, ownerComment: b.ownerComment || '', tempPw: b.tempPw || '', createdAt: b.createdAt };
}
function userView(u, extended) {
  const base = { id: u.id, name: u.name, email: u.email || '', phone: u.phone || '', birthDate: u.birthDate || '', age: ageAt(u.birthDate),
    experience: u.experience || '', parentName: u.parentName || '', parentPhone: u.parentPhone || '', role: u.role, status: u.status || 'active',
    groupId: u.groupId || '', createdAt: u.createdAt };
  if (extended) base.coachNote = u.coachNote || '';
  return base;
}
function studentAdminView(st, u) {
  const v = userView(u, true);
  const g = u.groupId ? groupOf(st, u.groupId) : null;
  v.groupName = g ? g.name : '';
  v.attended = st.attendance.filter(a => a.userId === u.id && a.mark === 'present').length;
  v.absent = st.attendance.filter(a => a.userId === u.id && a.mark === 'absent').length;
  v.excused = st.attendance.filter(a => a.userId === u.id && a.mark === 'excused').length;
  v.bookingsCount = st.bookings.filter(b => b.userId === u.id).length;
  const lastPay = st.payments.filter(p => p.userId === u.id).sort((a, b) => String(b.date).localeCompare(String(a.date)))[0];
  v.lastPayment = lastPay ? { amount: lastPay.amount, periodText: lastPay.periodText, date: lastPay.date, status: lastPay.status } : null;
  return v;
}
function announcementView(a) { return { id: a.id, title: a.title, body: a.body, photo: a.photo || '', audience: a.audience, createdAt: a.createdAt }; }
function audienceUserIds(st, aud) {
  if (!aud || aud.type === 'all') return st.users.filter(u => u.role === 'student').map(u => u.id);
  if (aud.type === 'group') return st.users.filter(u => u.role === 'student' && u.groupId === aud.groupId).map(u => u.id);
  if (aud.type === 'users') return (aud.userIds || []).filter(id => userOf(st, id));
  return [];
}

/* ---------- auth/session ---------- */
function getUser(st, req) {
  let token = '';
  const cookie = String((req.headers && req.headers.cookie) || '');
  const m = cookie.match(/rr_session=([^;]+)/);
  if (m) token = m[1];
  if (!token) {
    const auth = String((req.headers && req.headers.authorization) || '');
    if (auth.startsWith('Bearer ')) token = auth.slice(7).trim();
  }
  if (!token) return null;
  const s = st.sessions[token];
  if (!s) return null;
  const user = userOf(st, s.userId);
  if (!user || user.status === 'suspended') return null;
  return { user, token, via: m ? 'cookie' : 'bearer' };
}
function makeSession(st, userId) {
  const token = crypto.randomBytes(32).toString('hex');
  st.sessions[token] = { userId, ts: Date.now() };
  return token;
}
function killUserSessions(st, userId) { Object.keys(st.sessions).forEach(t => { if (st.sessions[t].userId === userId) delete st.sessions[t]; }); }
function setSessionCookie(res, token) { res.setHeader('Set-Cookie', 'rr_session=' + token + '; HttpOnly; Path=/; Max-Age=2592000; SameSite=Lax'); }
function findUserByIdentifier(st, identifier) {
  const idf = cleanStr(identifier, 160).toLowerCase();
  const digits = phoneDigits(idf);
  let byEmail = st.users.find(u => (u.email || '').toLowerCase() === idf);
  if (byEmail) return byEmail;
  if (digits.length >= 10) {
    const matches = st.users.filter(u => u.phoneDigits === digits);
    if (matches.length === 1) return matches[0];
    if (matches.length > 1) return null; // ambiguous: use email
  }
  return st.users.find(u => phoneDigits(u.phone) === digits && digits.length >= 10) || null;
}
function randInt(n) { return crypto.randomBytes(4).readUInt32BE(0) % n; }
function genTempPw() {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let s = ''; for (let i = 0; i < 8; i++) s += chars[randInt(chars.length)];
  return s;
}

/* ---------- HTTP core ---------- */
function normPath(req) {
  let u = req.url || '/';
  try {
    const parsed = new URL(u, 'http://x');
    let p = parsed.pathname;
    const r = parsed.searchParams.get('r');
    if (r && p.endsWith('/api/index.js')) p = '/api/' + r.replace(/^\/+/, '');
    return { pathname: p, query: parsed.searchParams };
  } catch (e) { return { pathname: u, query: new URLSearchParams() }; }
}
async function handle(req, res) {
  const st = loadState();
  const { pathname, query } = normPath(req);
  const method = req.method || 'GET';
  const seg = pathname.split('/').filter(Boolean);
  const isApi = seg[0] === 'api';
  const send = (code, obj) => json(res, code, obj);
  let body = {};
  if (method !== 'GET' && method !== 'HEAD') {
    try { body = await readBody(req); }
    catch (e) { return send(e.message === 'too_large' ? 413 : 400, { error: e.message }); }
  }
  const auth = getUser(st, req);
  function needUser() { if (!auth) { send(401, { error: 'auth_required' }); return null; } return auth.user; }
  function needOwner() { const u = needUser(); if (!u) return null; if (u.role !== 'owner') { send(403, { error: 'forbidden' }); return null; } return u; }
  function csrfOk() { if (!auth) return true; if (auth.via === 'bearer') return true; return req.headers['x-rr-app'] === '1'; }
  function guardCsrf() { if (method !== 'GET' && !csrfOk()) { send(403, { error: 'csrf' }); return false; } return true; }
  const owner = () => needOwner();
  try {
    if (!isApi) return send(404, { error: 'not_found' });

    /* ----- public site ----- */
    if (seg[1] === 'site' && method === 'GET') {
      const upcoming = st.trainings.filter(t => t.status === 'scheduled' && t.date >= todayStr());
      return send(200, {
        settings: st.settings,
        groups: st.groups.filter(g => g.active).map(g => ({ id: g.id, name: g.name, direction: g.direction, ageCategory: g.ageCategory, level: g.level, maxMembers: g.maxMembers, price: g.price, membersCount: groupsMembers(st, g.id).length })),
        trainingsCount: upcoming.length,
        announcements: st.announcements.filter(a => a.audience && a.audience.type === 'all').sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))).slice(0, 5).map(announcementView),
      });
    }
    if (seg[1] === 'trainings' && method === 'GET') {
      const from = query.get('from') || todayStr();
      const to = query.get('to') || addDays(from, 14);
      const gid = query.get('groupId') || '';
      const list = st.trainings
        .filter(t => t.status === 'scheduled' && t.date >= from && t.date <= to && (!gid || t.groupId === gid))
        .sort((a, b) => (a.date + a.timeStart).localeCompare(b.date + b.timeStart))
        .slice(0, 200)
        .map(t => trainingView(st, t));
      return send(200, { trainings: list });
    }

    /* ----- bookings (public + cabinet) ----- */
    if (seg[1] === 'bookings' && method === 'POST') {
      if (!guardCsrf()) return;
      const ip = reqIp(req);
      if (rateLimited('booking:' + ip, 6, 600000)) return send(429, { error: 'rate_limited' });
      const clientToken = cleanStr(body.clientToken, 80);
      if (clientToken) {
        const dup = st.bookings.find(b => b.clientToken === clientToken);
        if (dup) return send(200, { booking: bookingView(st, dup), deduped: true });
      }
      const name = cleanStr(body.name, 80);
      const phone = cleanStr(body.phone, 40);
      const digits = phoneDigits(phone);
      if (name.length < 2) return send(422, { error: 'name_invalid' });
      if (digits.length < 10) return send(422, { error: 'phone_invalid' });
      const birthDate = validDateStr(body.birthDate) ? body.birthDate : '';
      let age = ageAt(birthDate);
      if (age === null && Number.isFinite(+body.age)) age = Math.max(3, Math.min(100, +body.age | 0));
      const parentName = cleanStr(body.parentName, 80);
      const parentPhone = cleanStr(body.parentPhone, 40);
      if (age !== null && age < 18) {
        if (parentName.length < 2 || phoneDigits(parentPhone).length < 10) return send(422, { error: 'parent_required' });
        if (!body.consent) return send(422, { error: 'consent_required' });
      }
      const trainingId = cleanStr(body.trainingId, 60);
      const training = trainingId ? st.trainings.find(t => t.id === trainingId) : null;
      if (trainingId && !training) return send(404, { error: 'training_not_found' });
      if (training) {
        if (training.status !== 'scheduled') return send(409, { error: 'training_unavailable' });
        if (activeBookingsForTraining(st, training.id).length >= training.limit) return send(409, { error: 'training_full' });
        const samePhone = st.bookings.some(b => b.trainingId === training.id && b.phoneDigits === digits && ['new', 'pending', 'confirmed'].includes(b.status));
        if (samePhone) return send(409, { error: 'duplicate_booking' });
      }
      const groupId = cleanStr(body.groupId, 60) || (training ? training.groupId : '');
      const booking = {
        id: uid('b'), clientToken, userId: auth ? auth.user.id : '',
        name, phone: phoneDisplay(phone), phoneDigits: digits, email: cleanStr(body.email, 120).toLowerCase(),
        birthDate, experience: cleanStr(body.experience, 60), comment: cleanStr(body.comment, 600),
        parentName, parentPhone: parentPhone ? phoneDisplay(parentPhone) : '',
        direction: cleanStr(body.direction, 80), groupId, trainingId,
        status: 'new', ownerComment: '', tempPw: '', createdAt: nowISO(),
      };
      st.bookings.push(booking);
      st.users.filter(u => u.role === 'owner').forEach(o => notify(st, o.id, 'Новая заявка: ' + name + (training ? ', тренировка ' + training.date + ' в ' + training.timeStart : ''), 'booking_new'));
      audit(st, auth ? auth.user.id : '', 'booking_create', { bookingId: booking.id, trainingId });
      saveState();
      return send(201, { booking: bookingView(st, booking) });
    }

    /* ----- auth ----- */
    if (seg[1] === 'auth') {
      const ip = reqIp(req);
      if (seg[2] === 'register' && method === 'POST') {
        if (!guardCsrf()) return;
        if (rateLimited('reg:' + ip, 4, 600000)) return send(429, { error: 'rate_limited' });
        const name = cleanStr(body.name, 80), email = cleanStr(body.email, 120).toLowerCase();
        const phone = cleanStr(body.phone, 40), digits = phoneDigits(phone);
        const pw = String(body.password || '');
        if (name.length < 2) return send(422, { error: 'name_invalid' });
        if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return send(422, { error: 'email_invalid' });
        if (digits.length < 10) return send(422, { error: 'phone_invalid' });
        if (pw.length < 6) return send(422, { error: 'password_short' });
        if (email && st.users.some(u => (u.email || '').toLowerCase() === email)) return send(409, { error: 'email_taken' });
        const user = { id: uid('u'), name, email, phone: phoneDisplay(phone), phoneDigits: digits, pw: hashPw(pw),
          role: 'student', status: 'active', birthDate: validDateStr(body.birthDate) ? body.birthDate : '',
          experience: cleanStr(body.experience, 60), parentName: cleanStr(body.parentName, 80),
          parentPhone: cleanStr(body.parentPhone, 40) ? phoneDisplay(body.parentPhone) : '', groupId: '', coachNote: '', createdAt: nowISO() };
        st.users.push(user);
        const token = makeSession(st, user.id); setSessionCookie(res, token);
        audit(st, user.id, 'auth_register', {});
        saveState();
        return send(201, { user: userView(user) });
      }
      if (seg[2] === 'login' && method === 'POST') {
        if (!guardCsrf()) return;
        const identifier = cleanStr(body.identifier || body.email || body.phone, 160);
        if (rateLimited('login:' + ip + ':' + identifier.toLowerCase(), 6, 600000)) return send(429, { error: 'rate_limited' });
        const user = findUserByIdentifier(st, identifier);
        if (!user || user.status === 'suspended' || !verifyPw(body.password || '', user.pw)) return send(401, { error: 'bad_credentials' });
        const token = makeSession(st, user.id); setSessionCookie(res, token);
        // first login with a temporary password: clear stored temp passwords for this user
        let cleared = false;
        st.bookings.forEach(b => { if (b.userId === user.id && b.tempPw) { b.tempPw = ''; cleared = true; } });
        user.lastLoginAt = nowISO();
        // reminder injection: next training within 24h and no reminder notification yet
        maybeRemind(st, user);
        saveState();
        return send(200, { user: userView(user), tempCleared: cleared });
      }
      if (seg[2] === 'logout' && method === 'POST') {
        if (auth) { delete st.sessions[auth.token]; saveState(); }
        res.setHeader('Set-Cookie', 'rr_session=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax');
        return send(200, { ok: true });
      }
      if (seg[2] === 'forgot' && method === 'POST') {
        if (!guardCsrf()) return;
        const identifier = cleanStr(body.identifier || body.email || body.phone, 160);
        if (rateLimited('forgot:' + ip + ':' + identifier.toLowerCase(), 3, 600000)) return send(429, { error: 'rate_limited' });
        const user = findUserByIdentifier(st, identifier);
        // always 200 to avoid account enumeration; code issued only if user exists
        const out = { ok: true };
        if (user) {
          const code = String(100000 + randInt(900000));
          st.resets[user.id] = { codeHash: crypto.createHash('sha256').update(code + ':' + user.id).digest('hex'), exp: Date.now() + 15 * 60 * 1000 };
          saveState();
          if (process.env.NODE_ENV !== 'production') out.devCode = code; // local/dev only; production needs an email/SMS provider
        }
        return send(200, out);
      }
      if (seg[2] === 'reset' && method === 'POST') {
        if (!guardCsrf()) return;
        const identifier = cleanStr(body.identifier || body.email || body.phone, 160);
        const user = findUserByIdentifier(st, identifier);
        const rec = user ? st.resets[user.id] : null;
        const code = cleanStr(body.code, 12);
        const newPw = String(body.newPassword || '');
        if (!user || !rec || Date.now() > rec.exp) return send(422, { error: 'code_expired' });
        const h = crypto.createHash('sha256').update(code + ':' + user.id).digest('hex');
        if (h !== rec.codeHash) return send(422, { error: 'code_invalid' });
        if (newPw.length < 6) return send(422, { error: 'password_short' });
        user.pw = hashPw(newPw);
        delete st.resets[user.id];
        killUserSessions(st, user.id);
        audit(st, user.id, 'auth_reset', {});
        saveState();
        return send(200, { ok: true });
      }
      if (seg[2] === 'change-password' && method === 'POST') {
        const u = needUser(); if (!u) return;
        if (!guardCsrf()) return;
        if (!verifyPw(body.oldPassword || '', u.pw)) return send(401, { error: 'bad_credentials' });
        const np = String(body.newPassword || '');
        if (np.length < 6) return send(422, { error: 'password_short' });
        u.pw = hashPw(np);
        st.bookings.forEach(b => { if (b.userId === u.id && b.tempPw) b.tempPw = ''; });
        saveState();
        return send(200, { ok: true });
      }
      if (seg[2] === 'me' && method === 'GET') {
        const u = needUser(); if (!u) return;
        maybeRemind(st, u); saveState();
        return send(200, mePayload(st, u));
      }
      return send(404, { error: 'not_found' });
    }

    /* ----- student cabinet ----- */
    if (seg[1] === 'me') {
      const u = needUser(); if (!u) return;
      if (seg[2] === 'trainings' && method === 'GET') {
        const t0 = todayStr();
        const mine = new Map();
        st.trainings.filter(t => (u.groupId && t.groupId === u.groupId) || st.bookings.some(b => b.userId === u.id && b.trainingId === t.id))
          .forEach(t => mine.set(t.id, t));
        const list = Array.from(mine.values()).sort((a, b) => (a.date + a.timeStart).localeCompare(b.date + b.timeStart)).map(t => {
          const v = trainingView(st, t, u);
          const bk = st.bookings.filter(b => b.userId === u.id && b.trainingId === t.id).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))[0];
          const att = st.attendance.find(a => a.trainingId === t.id && a.userId === u.id);
          v.myBookingStatus = bk ? bk.status : '';
          v.myAttendance = att ? att.mark : '';
          v.past = t.date < t0 || (t.date === t0 && t.status === 'done');
          return v;
        });
        return send(200, { trainings: list });
      }
      if (seg[2] === 'bookings' && method === 'GET') {
        return send(200, { bookings: st.bookings.filter(b => b.userId === u.id).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))).map(b => bookingView(st, b)) });
      }
      if (seg[2] === 'notifications' && method === 'GET') {
        const list = st.notifications.filter(n => n.userId === u.id).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))).slice(0, 100);
        return send(200, { notifications: list, unread: list.filter(n => !n.read).length });
      }
      if (seg[2] === 'notifications' && seg[3] === 'read' && method === 'POST') {
        if (!guardCsrf()) return;
        if (body.all) st.notifications.forEach(n => { if (n.userId === u.id) n.read = true; });
        else { const n = st.notifications.find(x => x.id === body.id && x.userId === u.id); if (n) n.read = true; }
        saveState();
        return send(200, { ok: true });
      }
      if (seg[2] === 'announcements' && method === 'GET') {
        const list = st.announcements.filter(a => audienceUserIds(st, a.audience).includes(u.id))
          .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))).slice(0, 50).map(announcementView);
        return send(200, { announcements: list });
      }
      if (seg[2] === 'payments' && method === 'GET') {
        return send(200, { payments: st.payments.filter(p => p.userId === u.id).sort((a, b) => String(b.date).localeCompare(String(a.date))).map(p => ({ id: p.id, amount: p.amount, periodText: p.periodText, date: p.date, status: p.status, note: p.note || '' })) });
      }
      if (seg[2] === 'profile' && method === 'PATCH') {
        if (!guardCsrf()) return;
        if (body.name !== undefined) { const n = cleanStr(body.name, 80); if (n.length >= 2) u.name = n; }
        if (body.phone !== undefined) { const d = phoneDigits(body.phone); if (d.length >= 10) { u.phone = phoneDisplay(body.phone); u.phoneDigits = d; } }
        if (body.email !== undefined) {
          const em = cleanStr(body.email, 120).toLowerCase();
          if (em && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return send(422, { error: 'email_invalid' });
          if (em && st.users.some(x => x.id !== u.id && (x.email || '').toLowerCase() === em)) return send(409, { error: 'email_taken' });
          u.email = em;
        }
        if (body.birthDate !== undefined && validDateStr(body.birthDate)) u.birthDate = body.birthDate;
        if (body.experience !== undefined) u.experience = cleanStr(body.experience, 60);
        if (body.parentName !== undefined) u.parentName = cleanStr(body.parentName, 80);
        if (body.parentPhone !== undefined) u.parentPhone = cleanStr(body.parentPhone, 40) ? phoneDisplay(body.parentPhone) : '';
        saveState();
        return send(200, { user: userView(u) });
      }
      return send(404, { error: 'not_found' });
    }

    /* ----- images (owner) ----- */
    if (seg[1] === 'images' && method === 'POST') {
      const u = owner(); if (!u) return;
      if (!guardCsrf()) return;
      const m = String(body.dataUrl || '').match(/^data:image\/(png|jpeg|webp);base64,(.+)$/);
      if (!m) return send(422, { error: 'image_invalid' });
      const buf = Buffer.from(m[2], 'base64');
      if (buf.length > 3 * 1024 * 1024) return send(413, { error: 'image_too_large' });
      const magic = buf.slice(0, 4).toString('hex');
      const okMagic = (m[1] === 'png' && magic.startsWith('89504e47')) || (m[1] === 'jpeg' && magic.startsWith('ffd8')) || (m[1] === 'webp' && buf.slice(8, 12).toString() === 'WEBP');
      if (!okMagic) return send(422, { error: 'image_invalid' });
      const ext = m[1] === 'jpeg' ? 'jpg' : m[1];
      const name = 'up_' + uid('').replace(/[^a-z0-9]/gi, '') + '.' + ext;
      try {
        const dir = path.join(__dirname, '..', 'assets', 'uploads');
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, name), buf);
      } catch (e) { return send(500, { error: 'image_save_failed' }); }
      return send(201, { url: '/assets/uploads/' + name });
    }

    /* ----- owner cabinet ----- */
    if (seg[1] === 'admin') {
      const u = owner(); if (!u) return;
      if (!guardCsrf()) return;
      const [_, __, sub, id] = seg;

      if (sub === 'dashboard' && method === 'GET') {
        const t0 = todayStr();
        const weekAgo = addDays(t0, -7);
        const marked = st.attendance.filter(a => { const t = st.trainings.find(x => x.id === a.trainingId); return t && t.date >= weekAgo && t.date <= t0; });
        const present = marked.filter(a => a.mark === 'present').length;
        const recentAbs = {};
        st.attendance.filter(a => a.mark === 'absent').forEach(a => {
          const t = st.trainings.find(x => x.id === a.trainingId);
          if (t && t.date >= addDays(t0, -30)) recentAbs[a.userId] = (recentAbs[a.userId] || 0) + 1;
        });
        const attention = Object.keys(recentAbs).filter(uid2 => recentAbs[uid2] >= 2).map(uid2 => {
          const usr = userOf(st, uid2);
          return usr ? { id: usr.id, name: usr.name, absences: recentAbs[uid2], groupName: usr.groupId ? (groupOf(st, usr.groupId) || {}).name || '' : '' } : null;
        }).filter(Boolean);
        return send(200, {
          studentsActive: st.users.filter(x => x.role === 'student' && x.status === 'active').length,
          bookingsNew: st.bookings.filter(b => b.status === 'new').length,
          bookingsPending: st.bookings.filter(b => b.status === 'pending').length,
          upcoming48h: st.trainings.filter(t => t.status === 'scheduled' && t.date >= t0 && t.date <= addDays(t0, 1)).length,
          groups: st.groups.map(g => ({ id: g.id, name: g.name, members: groupsMembers(st, g.id).length, max: g.maxMembers, active: g.active })),
          weekAttendance: { present, total: marked.length, percent: marked.length ? Math.round(present / marked.length * 100) : 0 },
          attention,
          recentBookings: st.bookings.slice().sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))).slice(0, 5).map(b => bookingView(st, b)),
          recentAudit: st.audit.slice().sort((a, b) => String(b.ts).localeCompare(String(a.ts))).slice(0, 12),
        });
      }

      if (sub === 'bookings' && method === 'GET') {
        const status = query.get('status') || '';
        const q = (query.get('q') || '').toLowerCase();
        let list = st.bookings.slice().sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
        if (status) list = list.filter(b => b.status === status);
        if (q) list = list.filter(b => (b.name + ' ' + b.phone + ' ' + (b.email || '')).toLowerCase().includes(q));
        return send(200, { bookings: list.map(b => bookingView(st, b)) });
      }
      if (sub === 'bookings' && id && method === 'PATCH') {
        const b = st.bookings.find(x => x.id === id);
        if (!b) return send(404, { error: 'booking_not_found' });
        const newStatus = cleanStr(body.status, 30);
        const groupId = cleanStr(body.groupId, 60) || b.groupId;
        if (body.ownerComment !== undefined) b.ownerComment = cleanStr(body.ownerComment, 600);
        let createdUser = null, tempPw = '';
        if (newStatus === 'confirmed') {
          if (b.trainingId) {
            const t = st.trainings.find(x => x.id === b.trainingId);
            if (t && t.status === 'scheduled' && activeBookingsForTraining(st, t.id).filter(x => x.id !== b.id).length >= t.limit) return send(409, { error: 'training_full' });
          }
          let user = b.userId ? userOf(st, b.userId) : null;
          if (!user && b.email) user = st.users.find(x => (x.email || '').toLowerCase() === b.email.toLowerCase()) || null;
          if (!user && b.phoneDigits) {
            const ms = st.users.filter(x => x.phoneDigits === b.phoneDigits);
            if (ms.length) user = ms[0];
          }
          if (!user) {
            tempPw = genTempPw();
            user = { id: uid('u'), name: b.name, email: b.email || '', phone: b.phone, phoneDigits: b.phoneDigits, pw: hashPw(tempPw),
              role: 'student', status: 'active', birthDate: b.birthDate || '', experience: b.experience || '',
              parentName: b.parentName || '', parentPhone: b.parentPhone || '', groupId, coachNote: '', createdAt: nowISO() };
            st.users.push(user);
            createdUser = user;
          } else if (groupId) user.groupId = groupId;
          b.userId = user.id;
          if (groupId) b.groupId = groupId;
          b.tempPw = tempPw;
          b.status = 'confirmed';
          const t = b.trainingId ? st.trainings.find(x => x.id === b.trainingId) : null;
          notify(st, user.id, 'Заявка подтверждена' + (t ? ': тренировка ' + t.date + ' в ' + t.timeStart : '') + '. ' + (tempPw ? 'Вход в кабинет: ваш телефон и временный пароль у тренера.' : 'Ждём вас на тренировке!'), 'booking_confirmed');
          audit(st, u.id, 'booking_confirm', { bookingId: b.id, userId: user.id, createdUser: !!createdUser });
        } else if (['rejected', 'cancelled', 'pending', 'visited'].includes(newStatus)) {
          const prev = b.status;
          b.status = newStatus;
          if (groupId) b.groupId = groupId;
          if (b.userId && prev !== newStatus) notify(st, b.userId, newStatus === 'rejected' ? 'Заявка на тренировку отклонена. Уточните детали у тренера.' : 'Статус вашей заявки изменён: ' + newStatus, 'booking_changed');
          audit(st, u.id, 'booking_' + newStatus, { bookingId: b.id });
        } else if (newStatus) return send(422, { error: 'bad_status' });
        saveState();
        return send(200, { booking: bookingView(st, b), createdUser: createdUser ? userView(createdUser) : null, tempPw });
      }

      if (sub === 'students' && !id && method === 'GET') {
        const q = (query.get('q') || '').toLowerCase();
        const gid = query.get('groupId') || '';
        const status = query.get('status') || '';
        let list = st.users.filter(x => x.role === 'student');
        if (gid) list = list.filter(x => x.groupId === gid);
        if (status) list = list.filter(x => x.status === status);
        if (q) list = list.filter(x => (x.name + ' ' + x.phone + ' ' + (x.email || '')).toLowerCase().includes(q));
        list.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
        return send(200, { students: list.map(x => studentAdminView(st, x)) });
      }
      if (sub === 'students' && method === 'POST') {
        const name = cleanStr(body.name, 80), phone = cleanStr(body.phone, 40), digits = phoneDigits(phone);
        const email = cleanStr(body.email, 120).toLowerCase();
        if (name.length < 2) return send(422, { error: 'name_invalid' });
        if (digits.length < 10) return send(422, { error: 'phone_invalid' });
        if (email && st.users.some(x => (x.email || '').toLowerCase() === email)) return send(409, { error: 'email_taken' });
        const tempPw = genTempPw();
        const user = { id: uid('u'), name, email, phone: phoneDisplay(phone), phoneDigits: digits, pw: hashPw(tempPw),
          role: 'student', status: 'active', birthDate: validDateStr(body.birthDate) ? body.birthDate : '',
          experience: cleanStr(body.experience, 60), parentName: cleanStr(body.parentName, 80),
          parentPhone: cleanStr(body.parentPhone, 40) ? phoneDisplay(body.parentPhone) : '',
          groupId: cleanStr(body.groupId, 60), coachNote: cleanStr(body.coachNote, 600), createdAt: nowISO() };
        st.users.push(user);
        audit(st, u.id, 'student_create', { userId: user.id });
        saveState();
        return send(201, { student: studentAdminView(st, user), tempPw });
      }
      if (sub === 'students' && id && method === 'GET') {
        const s = st.users.find(x => x.id === id && x.role === 'student');
        if (!s) return send(404, { error: 'student_not_found' });
        const v = studentAdminView(st, s);
        v.trainings = st.attendance.filter(a => a.userId === s.id).sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt))).slice(0, 60).map(a => {
          const t = st.trainings.find(x => x.id === a.trainingId);
          return { trainingId: a.trainingId, date: t ? t.date : '', timeStart: t ? t.timeStart : '', groupName: t ? (groupOf(st, t.groupId) || {}).name || '' : '', mark: a.mark };
        });
        v.payments = st.payments.filter(p => p.userId === s.id).sort((a, b) => String(b.date).localeCompare(String(a.date)));
        v.bookings = st.bookings.filter(b => b.userId === s.id).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))).map(b => bookingView(st, b));
        return send(200, { student: v });
      }
      if (sub === 'students' && id && method === 'PATCH') {
        const s = st.users.find(x => x.id === id && x.role === 'student');
        if (!s) return send(404, { error: 'student_not_found' });
        if (body.name !== undefined && cleanStr(body.name, 80).length >= 2) s.name = cleanStr(body.name, 80);
        if (body.phone !== undefined) { const d = phoneDigits(body.phone); if (d.length >= 10) { s.phone = phoneDisplay(body.phone); s.phoneDigits = d; } }
        if (body.email !== undefined) {
          const em = cleanStr(body.email, 120).toLowerCase();
          if (em && st.users.some(x => x.id !== s.id && (x.email || '').toLowerCase() === em)) return send(409, { error: 'email_taken' });
          s.email = em;
        }
        if (body.birthDate !== undefined && validDateStr(body.birthDate)) s.birthDate = body.birthDate;
        if (body.experience !== undefined) s.experience = cleanStr(body.experience, 60);
        if (body.parentName !== undefined) s.parentName = cleanStr(body.parentName, 80);
        if (body.parentPhone !== undefined) s.parentPhone = cleanStr(body.parentPhone, 40) ? phoneDisplay(body.parentPhone) : '';
        if (body.groupId !== undefined) s.groupId = cleanStr(body.groupId, 60);
        if (body.status !== undefined && ['active', 'suspended'].includes(body.status)) {
          s.status = body.status;
          if (body.status === 'suspended') killUserSessions(st, s.id);
        }
        if (body.coachNote !== undefined) s.coachNote = cleanStr(body.coachNote, 600);
        audit(st, u.id, 'student_update', { userId: s.id });
        saveState();
        return send(200, { student: studentAdminView(st, s) });
      }

      if (sub === 'groups' && method === 'GET') {
        return send(200, { groups: st.groups.map(g => ({ ...g, members: groupsMembers(st, g.id).map(x => ({ id: x.id, name: x.name })) })) });
      }
      if (sub === 'groups' && method === 'POST') {
        const name = cleanStr(body.name, 80);
        if (name.length < 2) return send(422, { error: 'name_invalid' });
        const g = { id: uid('g'), name, direction: cleanStr(body.direction, 80), ageCategory: cleanStr(body.ageCategory, 40),
          level: cleanStr(body.level, 60), coachName: cleanStr(body.coachName, 80) || 'Роман Рудой',
          maxMembers: Math.max(1, Math.min(60, +body.maxMembers || 15)), price: Math.max(0, +body.price || 0), active: body.active !== false, createdAt: nowISO() };
        st.groups.push(g);
        audit(st, u.id, 'group_create', { groupId: g.id });
        saveState();
        return send(201, { group: g });
      }
      if (sub === 'groups' && id && method === 'PATCH') {
        const g = groupOf(st, id);
        if (!g) return send(404, { error: 'group_not_found' });
        ['name', 'direction', 'ageCategory', 'level', 'coachName'].forEach(f => { if (body[f] !== undefined) g[f] = cleanStr(body[f], 80); });
        if (body.maxMembers !== undefined) g.maxMembers = Math.max(1, Math.min(60, +body.maxMembers || g.maxMembers));
        if (body.price !== undefined) g.price = Math.max(0, +body.price || 0);
        if (body.active !== undefined) g.active = !!body.active;
        audit(st, u.id, 'group_update', { groupId: g.id });
        saveState();
        return send(200, { group: g });
      }
      if (sub === 'groups' && id && method === 'DELETE') {
        const g = groupOf(st, id);
        if (!g) return send(404, { error: 'group_not_found' });
        if (groupsMembers(st, g.id).length || st.trainings.some(t => t.groupId === g.id && t.status === 'scheduled' && t.date >= todayStr())) return send(409, { error: 'group_not_empty' });
        st.groups = st.groups.filter(x => x.id !== g.id);
        audit(st, u.id, 'group_delete', { groupId: g.id });
        saveState();
        return send(200, { ok: true });
      }

      if (sub === 'trainings' && !id && method === 'GET') {
        const from = query.get('from') || todayStr();
        const to = query.get('to') || addDays(from, 21);
        const gid = query.get('groupId') || '';
        const list = st.trainings.filter(t => t.date >= from && t.date <= to && (!gid || t.groupId === gid))
          .sort((a, b) => (a.date + a.timeStart).localeCompare(b.date + b.timeStart)).slice(0, 300).map(t => trainingView(st, t));
        return send(200, { trainings: list });
      }
      if (sub === 'trainings' && !id && method === 'POST') {
        const groupId = cleanStr(body.groupId, 60);
        const g = groupOf(st, groupId);
        if (!g) return send(404, { error: 'group_not_found' });
        if (!validDateStr(body.date)) return send(422, { error: 'date_invalid' });
        const t = { id: uid('t'), groupId, date: body.date, timeStart: cleanStr(body.timeStart, 10) || '19:00', timeEnd: cleanStr(body.timeEnd, 10) || '',
          title: cleanStr(body.title, 120), limit: Math.max(1, Math.min(60, +body.limit || g.maxMembers)), status: 'scheduled', createdAt: nowISO() };
        st.trainings.push(t);
        audit(st, u.id, 'training_create', { trainingId: t.id, date: t.date });
        saveState();
        return send(201, { training: trainingView(st, t) });
      }
      if (sub === 'trainings' && id && method === 'PATCH') {
        const t = st.trainings.find(x => x.id === id);
        if (!t) return send(404, { error: 'training_not_found' });
        const changed = [];
        if (body.date !== undefined && validDateStr(body.date) && body.date !== t.date) { t.date = body.date; changed.push('дата'); }
        if (body.timeStart !== undefined && cleanStr(body.timeStart, 10) && body.timeStart !== t.timeStart) { t.timeStart = cleanStr(body.timeStart, 10); changed.push('время'); }
        if (body.timeEnd !== undefined) t.timeEnd = cleanStr(body.timeEnd, 10);
        if (body.title !== undefined) t.title = cleanStr(body.title, 120);
        if (body.limit !== undefined) t.limit = Math.max(1, Math.min(60, +body.limit || t.limit));
        let cancelled = false;
        if (body.status !== undefined && ['scheduled', 'done', 'cancelled'].includes(body.status)) {
          if (body.status === 'cancelled' && t.status !== 'cancelled') cancelled = true;
          t.status = body.status;
        }
        const recipients = new Set(groupsMembers(st, t.groupId).map(x => x.id));
        st.bookings.filter(b => b.trainingId === t.id && b.userId).forEach(b => recipients.add(b.userId));
        if (cancelled) recipients.forEach(uid2 => notify(st, uid2, 'Тренировка ' + t.date + ' в ' + t.timeStart + ' отменена. Следите за расписанием.', 'training_cancelled'));
        else if (changed.length) recipients.forEach(uid2 => notify(st, uid2, 'Изменение тренировки: новые ' + changed.join(' и ') + ' — ' + t.date + ' в ' + t.timeStart + '.', 'training_moved'));
        audit(st, u.id, cancelled ? 'training_cancel' : 'training_update', { trainingId: t.id });
        saveState();
        return send(200, { training: trainingView(st, t) });
      }
      if (sub === 'trainings' && id && seg[4] === 'attendance' && method === 'GET') {
        const t = st.trainings.find(x => x.id === id);
        if (!t) return send(404, { error: 'training_not_found' });
        const rosterMap = new Map();
        groupsMembers(st, t.groupId).forEach(x => rosterMap.set(x.id, x));
        st.bookings.filter(b => b.trainingId === t.id && b.userId && b.status === 'confirmed').forEach(b => { const x = userOf(st, b.userId); if (x) rosterMap.set(x.id, x); });
        const roster = Array.from(rosterMap.values()).sort((a, b) => a.name.localeCompare(b.name, 'ru')).map(x => {
          const att = st.attendance.find(a => a.trainingId === t.id && a.userId === x.id);
          return { user: userView(x), mark: att ? att.mark : '' };
        });
        return send(200, { training: trainingView(st, t), roster });
      }
      if (sub === 'trainings' && id && seg[4] === 'attendance' && seg[5] === 'bulk' && method === 'POST') {
        const t = st.trainings.find(x => x.id === id);
        if (!t) return send(404, { error: 'training_not_found' });
        const marks = body.marks || {};
        Object.keys(marks).forEach(userId => setAttendance(st, t, userId, marks[userId], u.id));
        audit(st, u.id, 'attendance_bulk', { trainingId: t.id });
        saveState();
        return send(200, { ok: true });
      }
      if (sub === 'attendance' && method === 'POST') {
        const t = st.trainings.find(x => x.id === body.trainingId);
        if (!t) return send(404, { error: 'training_not_found' });
        if (!userOf(st, body.userId)) return send(404, { error: 'user_not_found' });
        setAttendance(st, t, body.userId, body.mark, u.id);
        saveState();
        return send(200, { ok: true });
      }

      if (sub === 'announcements' && method === 'GET') {
        return send(200, { announcements: st.announcements.slice().sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))).map(announcementView) });
      }
      if (sub === 'announcements' && method === 'POST') {
        const title = cleanStr(body.title, 140), text = cleanStr(body.body, 2000);
        if (title.length < 2 || text.length < 2) return send(422, { error: 'text_invalid' });
        const aud = body.audience && body.audience.type ? body.audience : { type: 'all' };
        if (aud.type === 'group' && !groupOf(st, aud.groupId)) return send(422, { error: 'group_invalid' });
        const ann = { id: uid('n'), title, body: text, photo: cleanStr(body.photo, 600), audience: aud, createdAt: nowISO(), authorId: u.id };
        st.announcements.push(ann);
        audienceUserIds(st, aud).forEach(uid2 => notify(st, uid2, 'Объявление тренера: ' + title, 'announcement'));
        audit(st, u.id, 'announcement_create', { announcementId: ann.id });
        saveState();
        return send(201, { announcement: announcementView(ann) });
      }
      if (sub === 'announcements' && id && method === 'DELETE') {
        st.announcements = st.announcements.filter(a => a.id !== id);
        audit(st, u.id, 'announcement_delete', { announcementId: id });
        saveState();
        return send(200, { ok: true });
      }

      if (sub === 'payments' && method === 'GET') {
        const userId = query.get('userId') || '';
        const status = query.get('status') || '';
        let list = st.payments.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
        if (userId) list = list.filter(p => p.userId === userId);
        if (status) list = list.filter(p => p.status === status);
        return send(200, { payments: list.map(p => ({ ...p, studentName: (userOf(st, p.userId) || {}).name || '' })) });
      }
      if (sub === 'payments' && method === 'POST') {
        const user = userOf(st, cleanStr(body.userId, 60));
        if (!user) return send(404, { error: 'user_not_found' });
        const amount = Math.max(0, Math.round(+body.amount || 0));
        if (!amount) return send(422, { error: 'amount_invalid' });
        const p = { id: uid('p'), userId: user.id, amount, periodText: cleanStr(body.periodText, 80), date: validDateStr(body.date) ? body.date : todayStr(),
          status: ['paid', 'pending'].includes(body.status) ? body.status : 'paid', note: cleanStr(body.note, 300), createdAt: nowISO() };
        st.payments.push(p);
        audit(st, u.id, 'payment_create', { paymentId: p.id, userId: user.id });
        saveState();
        return send(201, { payment: p });
      }
      if (sub === 'payments' && id && method === 'PATCH') {
        const p = st.payments.find(x => x.id === id);
        if (!p) return send(404, { error: 'payment_not_found' });
        if (body.amount !== undefined) p.amount = Math.max(0, Math.round(+body.amount || 0));
        if (body.periodText !== undefined) p.periodText = cleanStr(body.periodText, 80);
        if (body.date !== undefined && validDateStr(body.date)) p.date = body.date;
        if (body.status !== undefined && ['paid', 'pending'].includes(body.status)) p.status = body.status;
        if (body.note !== undefined) p.note = cleanStr(body.note, 300);
        audit(st, u.id, 'payment_update', { paymentId: p.id });
        saveState();
        return send(200, { payment: p });
      }
      if (sub === 'payments' && id && method === 'DELETE') {
        st.payments = st.payments.filter(x => x.id !== id);
        audit(st, u.id, 'payment_delete', { paymentId: id });
        saveState();
        return send(200, { ok: true });
      }

      if (sub === 'settings' && method === 'GET') return send(200, { settings: st.settings });
      if (sub === 'settings' && method === 'PATCH') {
        const s = st.settings;
        ['sectionName', 'heroTitle', 'heroSubtitle', 'heroPhoto', 'aboutText', 'coachName', 'coachRole', 'coachPhoto', 'coachBio', 'coachExp', 'coachAchievements', 'address', 'phone', 'email', 'mapQuery', 'tg', 'whatsapp', 'scheduleNote'].forEach(f => {
          if (body[f] !== undefined) s[f] = cleanStr(body[f], f === 'aboutText' || f === 'coachBio' ? 4000 : 600);
        });
        audit(st, u.id, 'settings_update', {});
        saveState();
        return send(200, { settings: s });
      }
      if (sub === 'directions' && method === 'POST') {
        const name = cleanStr(body.name, 80);
        if (name.length < 2) return send(422, { error: 'name_invalid' });
        const d = { id: uid('d'), name, desc: cleanStr(body.desc, 600), photo: cleanStr(body.photo, 600), groupName: cleanStr(body.groupName, 80) };
        st.settings.directions.push(d);
        audit(st, u.id, 'direction_create', { directionId: d.id });
        saveState();
        return send(201, { direction: d });
      }
      if (sub === 'directions' && id && method === 'PATCH') {
        const d = st.settings.directions.find(x => x.id === id);
        if (!d) return send(404, { error: 'direction_not_found' });
        ['name', 'desc', 'photo', 'groupName'].forEach(f => { if (body[f] !== undefined) d[f] = cleanStr(body[f], f === 'desc' ? 600 : 300); });
        saveState();
        return send(200, { direction: d });
      }
      if (sub === 'directions' && id && method === 'DELETE') {
        st.settings.directions = st.settings.directions.filter(x => x.id !== id);
        audit(st, u.id, 'direction_delete', { directionId: id });
        saveState();
        return send(200, { ok: true });
      }

      if (sub === 'audit' && method === 'GET') {
        const limit = Math.min(100, Math.max(1, +query.get('limit') || 50));
        const list = st.audit.slice().sort((a, b) => String(b.ts).localeCompare(String(a.ts))).slice(0, limit)
          .map(a => ({ ...a, actorName: (userOf(st, a.actorId) || {}).name || '' }));
        return send(200, { audit: list });
      }

      return send(404, { error: 'not_found' });
    }

    return send(404, { error: 'not_found' });
  } catch (e) {
    try { console.error('[handler]', method, pathname, e && e.stack || e); } catch (_) {}
    return send(500, { error: 'server_error' });
  }
}

function setAttendance(st, training, userId, mark, actorId) {
  if (!['present', 'absent', 'excused', ''].includes(mark)) return;
  const ix = st.attendance.findIndex(a => a.trainingId === training.id && a.userId === userId);
  if (!mark) { if (ix >= 0) st.attendance.splice(ix, 1); return; }
  if (ix >= 0) { st.attendance[ix] = { ...st.attendance[ix], mark, updatedAt: nowISO(), updatedBy: actorId }; }
  else st.attendance.push({ id: uid('a'), trainingId: training.id, userId, mark, updatedAt: nowISO(), updatedBy: actorId });
  if (mark === 'present') {
    st.bookings.forEach(b => { if (b.trainingId === training.id && b.userId === userId && b.status === 'confirmed') b.status = 'visited'; });
  }
}
function maybeRemind(st, user) {
  if (!user || user.role !== 'student') return;
  const t0 = todayStr();
  const next = st.trainings.filter(t => t.status === 'scheduled' && t.date >= t0 && ((user.groupId && t.groupId === user.groupId) || st.bookings.some(b => b.userId === user.id && b.trainingId === t.id && b.status === 'confirmed')))
    .sort((a, b) => (a.date + a.timeStart).localeCompare(b.date + b.timeStart))[0];
  if (!next) return;
  const ms = new Date(next.date + 'T' + (next.timeStart || '12:00') + ':00').getTime() - Date.now();
  if (ms < 0 || ms > 36 * 3600 * 1000) return;
  const already = st.notifications.some(n => n.userId === user.id && n.type === 'reminder' && n.metaTrainingId === next.id);
  if (!already) {
    st.notifications.push({ id: uid('nt'), userId: user.id, type: 'reminder', metaTrainingId: next.id, read: false,
      text: 'Завтра тренировка: ' + next.date + ' в ' + next.timeStart + '. Не опаздывайте!', createdAt: nowISO() });
  }
}
function mePayload(st, u) {
  const out = { user: userView(u) };
  if (u.role === 'student') {
    const t0 = todayStr();
    const upcoming = st.trainings.filter(t => t.status === 'scheduled' && t.date >= t0 && ((u.groupId && t.groupId === u.groupId) || st.bookings.some(b => b.userId === u.id && b.trainingId === t.id)))
      .sort((a, b) => (a.date + a.timeStart).localeCompare(b.date + b.timeStart));
    const bk = tid => st.bookings.filter(b => b.userId === u.id && b.trainingId === tid).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))[0];
    out.nextTraining = upcoming.length ? (() => { const t = upcoming[0]; const v = trainingView(st, t, u); const b = bk(t.id); v.myBookingStatus = b ? b.status : ''; return v; })() : null;
    out.stats = {
      attended: st.attendance.filter(a => a.userId === u.id && a.mark === 'present').length,
      absent: st.attendance.filter(a => a.userId === u.id && a.mark === 'absent').length,
      excused: st.attendance.filter(a => a.userId === u.id && a.mark === 'excused').length,
    };
    out.unread = st.notifications.filter(n => n.userId === u.id && !n.read).length;
    const g = u.groupId ? groupOf(st, u.groupId) : null;
    out.group = g ? { id: g.id, name: g.name, direction: g.direction } : null;
    const lastPay = st.payments.filter(p => p.userId === u.id).sort((a, b) => String(b.date).localeCompare(String(a.date)))[0];
    out.lastPayment = lastPay ? { amount: lastPay.amount, periodText: lastPay.periodText, date: lastPay.date, status: lastPay.status } : null;
  } else {
    out.dashboard = {
      studentsActive: st.users.filter(x => x.role === 'student' && x.status === 'active').length,
      bookingsNew: st.bookings.filter(b => b.status === 'new' || b.status === 'pending').length,
      unread: st.notifications.filter(n => n.userId === u.id && !n.read).length,
    };
  }
  return out;
}

module.exports = { handle, loadState };
