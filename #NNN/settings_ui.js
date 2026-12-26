import { WALLPAPERS, applyWallpaper } from './wallpapers.js';

const base = "https://" + ["www", "gstatic", "com"].join(".") + "/firebasejs/10.12.2/";
const { initializeApp, getApps } = await import(base + "firebase-app.js");
const authMod = await import(base + "firebase-auth.js");
const dbMod = await import(base + "firebase-database.js");

const firebaseConfig = {
  apiKey: "AIzaSyAUcj4vPmN3goxYuYQ4dSy0rGUgLA9GTo4",
  authDomain: ["idunnoyett-57244", "firebaseapp", "com"].join("."),
  databaseURL: "https://" + ["idunnoyett-57244-default-rtdb", "europe-west1", "firebasedatabase", "app"].join("."),
  projectId: "idunnoyett-57244",
  storageBucket: "idunnoyett-57244.firebasestorage.app",
  messagingSenderId: "417282682461",
  appId: "1:417282682461:web:e1a70636aa6524ef2da7b4",
  measurementId: "G-W1ZDBBJW7N"
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const auth = authMod.getAuth(app);
const db = dbMod.getDatabase(app);

const link = document.createElement('link');
link.rel = 'stylesheet';
link.href = 'settings_ui.css';
document.head.appendChild(link);

const ACCENTS = ['#5288c1', '#38bdf8', '#4ade80', '#e75480', '#fb923c', '#a855f7', '#f87171', '#eab308'];
const NAME_COLORS = ['#e75480', '#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#a855f7'];

export function syncAppearance() {
  const mode = localStorage.getItem('sk-theme-mode') || 'night';
  const accent = localStorage.getItem('sk-accent') || '#5288c1';
  const autoNight = localStorage.getItem('sk-auto-night') || 'off';
  let isDark = mode === 'night' || mode === 'sakura-night';

  if (autoNight === 'schedule') {
    const start = localStorage.getItem('sk-night-start') || '22:00';
    const end = localStorage.getItem('sk-night-end') || '07:00';
    const now = new Date().toTimeString().slice(0, 5);
    isDark = start > end ? (now >= start || now < end) : (now >= start && now < end);
  } else if (autoNight === 'system') {
    isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  document.body.classList.toggle('sk-dark', isDark);
  document.body.classList.toggle('large-emoji', localStorage.getItem('sk-large-emoji') !== 'false');
  document.documentElement.style.setProperty('--sk-accent', accent);

  const defScale = localStorage.getItem('sk-def-scale') !== 'false';
  const scale = defScale ? '100' : (localStorage.getItem('sk-scale') || '100');
  document.body.style.zoom = scale + '%';

  const customBg = localStorage.getItem('sk-custom-wp');
  if (customBg) {
    document.body.style.background = `url(${customBg}) center/cover no-repeat fixed`;
  }
}
syncAppearance();
setInterval(syncAppearance, 30000);

authMod.onAuthStateChanged(auth, async (user) => {
  if (!user || !window.location.pathname.includes('p1.html')) return;

  const modal = document.getElementById('settings-modal');
  if (!modal) return;
  modal.innerHTML = '<div class="sk-settings-box" id="sk-settings-box"></div>';
  const box = document.getElementById('sk-settings-box');
  let myData = {};
  dbMod.onValue(dbMod.ref(db, 'users/' + user.uid), (s) => { myData = s.val() || {}; });

  document.getElementById('open-settings').onclick = () => {
    renderMainMenu();
    modal.style.display = 'flex';
  };

  function topBar(title, hasBack = false) {
    return `<div class="sk-top-bar">
      <button class="icon-btn" id="sk-back">${hasBack ? '←' : ''}</button>
      <span style="flex:1;">${title}</span>
      <button class="icon-btn" id="sk-search-set" title="Поиск">🔍</button>
      <button class="icon-btn" id="sk-close-set" title="Закрыть">✕</button>
    </div>`;
  }

  function bindTop(backFn) {
    const b = document.getElementById('sk-back');
    if (b) b.onclick = backFn || (() => { modal.style.display = 'none'; });
    document.getElementById('sk-close-set').onclick = () => { modal.style.display = 'none'; };
    document.getElementById('sk-search-set').onclick = () => {
      const q = prompt('Поиск по настройкам (например: тема, почта, фон, пароль):');
      if (!q) return;
      const l = q.toLowerCase();
      if (l.includes('тем') || l.includes('фон') || l.includes('шрифт')) renderChatSettings();
      else if (l.includes('почт') || l.includes('парол') || l.includes('приват')) renderPrivacySettings();
      else renderAccountSettings();
    };
  }
function renderMainMenu() {
    const defScale = localStorage.getItem('sk-def-scale') !== 'false';
    const scale = defScale ? '100' : (localStorage.getItem('sk-scale') || '100');
    const lang = localStorage.getItem('sk-lang') || 'Русский';
    const ava = myData.avatar ? `<img src="${myData.avatar}">` : (myData.name || 'U')[0].toUpperCase();
    const shortId = user.uid.slice(0, 10);

    box.innerHTML = [
      topBar('Настройки', false),
      '<div class="sk-scroll">',
      '<div class="sk-profile-head"><div class="sk-profile-left">',
      `<div class="avatar large-avatar">${ava}</div>`,
      `<div><div style="font-weight:700;font-size:16px;">${myData.name || 'Пользователь'} ${myData.isPremium ? '⭐' : ''}</div>`,
      `<div class="small-info">${myData.phone || shortId}</div>`,
      `<div class="small-info" style="color:var(--sk-accent);">${myData.username ? '@' + myData.username : 'Задайте @username'}</div></div>`,
      '</div><button class="sk-qr-btn" id="sk-qr-show" title="Мой профиль">⊞</button></div>',
      '<div class="sk-sep"></div>',
      '<div class="sk-row" id="m-plus"><div class="sk-row-l"><span class="sk-ico">🌸</span><span>Настройки Sakura Plus</span></div></div>',
      '<div class="sk-sep"></div>',
      '<div class="sk-row" id="m-acc"><div class="sk-row-l"><span class="sk-ico">👤</span><span>Мой аккаунт</span></div></div>',
      '<div class="sk-row" id="m-notif"><div class="sk-row-l"><span class="sk-ico">🔔</span><span>Уведомления и звуки</span></div></div>',
      '<div class="sk-row" id="m-priv"><div class="sk-row-l"><span class="sk-ico">🔒</span><span>Конфиденциальность и безопасность</span></div></div>',
      '<div class="sk-row" id="m-chats"><div class="sk-row-l"><span class="sk-ico">💬</span><span>Настройки чатов</span></div></div>',
      '<div class="sk-row" id="m-folders"><div class="sk-row-l"><span class="sk-ico">📁</span><span>Папки с чатами</span></div></div>',
      '<div class="sk-row" id="m-adv"><div class="sk-row-l"><span class="sk-ico">⚙️</span><span>Продвинутые настройки</span></div></div>',
      `<div class="sk-row" id="m-lang"><div class="sk-row-l"><span class="sk-ico">🌐</span><span>Язык</span></div><span class="sk-val">${lang}</span></div>`,
      '<div class="sk-sep"></div>',
      `<div class="sk-row"><div class="sk-row-l"><span class="sk-ico">👁️</span><span>Стандартный масштаб интерфейса</span></div><input type="checkbox" class="sk-chk" id="m-def-sc" ${defScale ? 'checked' : ''}></div>`,
      `<div class="sk-pad" style="opacity:${defScale ? '0.5' : '1'};"><div style="display:flex;align-items:center;gap:12px;"><input type="range" id="m-sc-rng" min="80" max="125" step="5" value="${scale}" ${defScale ? 'disabled' : ''} style="flex:1;"><b style="font-size:13px;">${scale}%</b></div></div>`,
      '<div class="sk-sep"></div>',
      `<div class="sk-row" id="m-prem"><div class="sk-row-l"><span class="sk-ico">⭐</span><span>Sakura Premium</span></div><span class="sk-val">${myData.isPremium ? 'Активен' : '0$'}</span></div>`,
      '<div class="sk-row" id="m-stars"><div class="sk-row-l"><span class="sk-ico">🌟</span><span>Мои Звёзды Сакуры</span></div><span class="sk-val">0</span></div>',
      '<div class="sk-sep"></div>',
      '<div class="sk-row" id="m-faq"><div class="sk-row-l"><span class="sk-ico">❓</span><span>Вопросы о Sakura Chat</span></div></div>',
      '<div class="sk-row" id="m-exit" style="color:#ef4444;"><div class="sk-row-l"><span class="sk-ico">🚪</span><span>Выйти из аккаунта</span></div></div>',
      '</div>'
    ].join('');
    bindTop(null);

    document.getElementById('sk-qr-show').onclick = () => alert(`Ваш профиль Sakura Chat:\nИмя: ${myData.name}\nЮзернейм: @${myData.username || 'не задан'}\nID: ${user.uid}`);
    document.getElementById('m-plus').onclick = renderPlusSettings;
    document.getElementById('m-prem').onclick = renderPlusSettings;
    document.getElementById('m-acc').onclick = renderAccountSettings;
    document.getElementById('m-priv').onclick = renderPrivacySettings;
    document.getElementById('m-chats').onclick = renderChatSettings;
    document.getElementById('m-notif').onclick = () => alert('🔔 Звук сообщений и уведомления включены.');
    document.getElementById('m-folders').onclick = () => alert('📁 Вкладки «Все», «Личные», «Группы» и «Каналы» доступны в верхней панели списка чатов.');
    document.getElementById('m-adv').onclick = () => alert('⚡ Версия Sakura Chat 2.0 • Облачная синхронизация активна.');
    document.getElementById('m-stars').onclick = () => alert('🌟 Баланс: 0 Звёзд Сакуры. Подписка Sakura Premium сейчас доступна за 0$!');
    document.getElementById('m-lang').onclick = () => {
      const next = lang === 'Русский' ? 'Українська' : (lang === 'Українська' ? 'English' : 'Русский');
      localStorage.setItem('sk-lang', next);
      renderMainMenu();
    };
    document.getElementById('m-def-sc').onchange = (e) => { localStorage.setItem('sk-def-scale', e.target.checked); syncAppearance(); renderMainMenu(); };
    document.getElementById('m-sc-rng').oninput = (e) => { localStorage.setItem('sk-scale', e.target.value); syncAppearance(); };
    document.getElementById('m-faq').onclick = () => { modal.style.display = 'none'; document.querySelector('[data-chat="sakura_ai"]')?.click(); };
    document.getElementById('m-exit').onclick = () => authMod.signOut(auth);
  }  function renderChatSettings() {
    const mode = localStorage.getItem('sk-theme-mode') || 'night';
    const accent = localStorage.getItem('sk-accent') || '#5288c1';
    const nameCol = myData.nameColor || '#e75480';
    const autoNight = localStorage.getItem('sk-auto-night') || 'off';
    const autoLabels = { off: 'Выкл', schedule: 'По расписанию', system: 'Системный' };
    const curWp = WALLPAPERS.find(w => w.id === (localStorage.getItem('chat-wp') || 'sakura-live')) || WALLPAPERS[0];
    const customBg = localStorage.getItem('sk-custom-wp');
    const thumbStyle = customBg ? `background-image:url(${customBg})` : `background:${curWp.bg}`;
    const dotsHtml = ACCENTS.map(c => `<div class="c-dot ${c === accent ? 'active' : ''}" data-c="${c}" style="background:${c};"></div>`).join('');

    box.innerHTML = [
      topBar('Настройки чатов', true),
      '<div class="sk-scroll">',
      '<div class="sk-sec-title">Темы</div>',
      '<div class="t-grid">',
      `<div class="t-item ${mode === 'classic' ? 'active' : ''}" data-m="classic"><div class="t-box" style="background:linear-gradient(135deg,#b8df9e,#8ec47e);"><div class="t-bub-in"></div><div class="t-bub-out" style="background:#effdde;"></div><div class="t-radio"></div></div><span>Классика</span></div>`,
      `<div class="t-item ${mode === 'day' ? 'active' : ''}" data-m="day"><div class="t-box" style="background:linear-gradient(135deg,#8ec5fc,#e0c3fc);"><div class="t-bub-in"></div><div class="t-bub-out" style="background:#5288c1;"></div><div class="t-radio"></div></div><span>День</span></div>`,
      `<div class="t-item ${mode === 'sakura-night' ? 'active' : ''}" data-m="sakura-night"><div class="t-box" style="background:linear-gradient(135deg,#2b193d,#4a154b);"><div class="t-bub-in" style="background:#38224e;"></div><div class="t-bub-out" style="background:#e75480;"></div><div class="t-radio"></div></div><span>Сакура</span></div>`,
      `<div class="t-item ${mode === 'night' ? 'active' : ''}" data-m="night"><div class="t-box" style="background:#17212b;"><div class="t-bub-in" style="background:#242f3d;"></div><div class="t-bub-out" style="background:#3b526b;"></div><div class="t-radio"></div></div><span>Ночь</span></div>`,
      '</div>',
      `<div class="dots-bar">${dotsHtml}</div>`,
      '<div class="sk-sep"></div>',
      '<div class="sk-sec-title">Настройки темы</div>',
      `<div class="sk-row" id="c-name-col"><div class="sk-row-l"><span class="sk-ico">🎨</span><span>Цвет вашего имени</span></div><span class="name-pill" style="background:${nameCol}22;color:${nameCol};">${myData.name || 'Имя'}</span></div>`,
      `<div class="sk-row" id="c-auto-night"><div class="sk-row-l"><span class="sk-ico">🌙</span><span>Авто-ночной режим</span></div><span class="sk-val">${autoLabels[autoNight]}</span></div>`,
      `<div class="sk-pad" id="c-night-sched" style="display:${autoNight === 'schedule' ? 'flex' : 'none'};"><div class="row-gap" style="align-items:center;"><span style="font-size:13px;">С</span><input type="time" id="c-n1" value="${localStorage.getItem('sk-night-start') || '22:00'}"><span style="font-size:13px;">до</span><input type="time" id="c-n2" value="${localStorage.getItem('sk-night-end') || '07:00'}"></div></div>`,
      '<div class="sk-row" id="c-font"><div class="sk-row-l"><span class="sk-ico">🔤</span><span>Шрифт</span></div><span class="sk-val">По умолчанию</span></div>',
      '<div class="sk-sep"></div>',
      '<div class="sk-sec-title">Фон чата</div>',
      `<div class="wp-preview-row"><div class="wp-thumb" style="${thumbStyle}"></div><div class="wp-links"><button class="wp-link-btn" id="c-wp-gal">Выбрать из галереи (20 фонов)</button><button class="wp-link-btn" id="c-wp-file">Выбрать из файла</button></div></div>`,
      '<input type="file" id="c-wp-inp" accept="image/*" style="display:none;">',
      '<div class="sk-pad" id="c-gal-box" style="display:none;"><div class="wp-grid" id="c-gal-grid"></div></div>',
      `<div class="sk-row"><div class="sk-row-l"><input type="checkbox" class="sk-chk" id="c-wide" ${localStorage.getItem('sk-wide') !== 'false' ? 'checked' : ''}><span>Адаптивная раскладка для широких экранов</span></div></div>`,
      '<div class="sk-sep"></div>',
      '<div class="sk-sec-title">Стикеры и эмодзи</div>',
      `<div class="sk-row"><div class="sk-row-l"><input type="checkbox" class="sk-chk" id="c-emoji" ${localStorage.getItem('sk-large-emoji') !== 'false' ? 'checked' : ''}><span>Крупные эмодзи</span></div></div>`,
      '</div>'
    ].join('');
    bindTop(renderMainMenu);

    box.querySelectorAll('.t-item').forEach(el => {
      el.onclick = () => {
        const m = el.dataset.m;
        localStorage.setItem('sk-theme-mode', m);
        localStorage.removeItem('sk-custom-wp');
        const mapWp = { classic: 'classic-garden', day: 'classic-day', 'sakura-night': 'night-sakura', night: 'classic-night' };
        applyWallpaper(mapWp[m] || 'sakura-live');
        syncAppearance();
        renderChatSettings();
      };
    });

    box.querySelectorAll('.c-dot').forEach(el => {
      el.onclick = () => { localStorage.setItem('sk-accent', el.dataset.c); syncAppearance(); renderChatSettings(); };
    });

    document.getElementById('c-name-col').onclick = async () => {
      const idx = (NAME_COLORS.indexOf(nameCol) + 1) % NAME_COLORS.length;
      await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { nameColor: NAME_COLORS[idx] });
      renderChatSettings();
    };

    document.getElementById('c-auto-night').onclick = () => {
      const order = ['off', 'schedule', 'system'];
      const next = order[(order.indexOf(autoNight) + 1) % order.length];
      localStorage.setItem('sk-auto-night', next);
      syncAppearance();
      renderChatSettings();
    };

    document.getElementById('c-n1').onchange = (e) => { localStorage.setItem('sk-night-start', e.target.value); syncAppearance(); };
    document.getElementById('c-n2').onchange = (e) => { localStorage.setItem('sk-night-end', e.target.value); syncAppearance(); };

    document.getElementById('c-font').onclick = () => {
      const fonts = ["'Segoe UI', Roboto, sans-serif", "'Comic Sans MS', cursive", "'Georgia', serif", "'Consolas', monospace"];
      const cur = localStorage.getItem('chat-font-family') || fonts[0];
      const next = fonts[(fonts.indexOf(cur) + 1) % fonts.length];
      localStorage.setItem('chat-font-family', next);
      document.body.style.fontFamily = next;
      alert('Шрифт переключён!');
    };

    document.getElementById('c-wp-gal').onclick = () => {
      const gBox = document.getElementById('c-gal-box');
      gBox.style.display = gBox.style.display === 'none' ? 'flex' : 'none';
      const grid = document.getElementById('c-gal-grid');
      grid.innerHTML = '';
      WALLPAPERS.forEach(w => {
        const t = document.createElement('div');
        t.className = 'wp-tile'; t.style.background = w.bg; t.textContent = w.name;
        t.onclick = () => { localStorage.removeItem('sk-custom-wp'); applyWallpaper(w.id); renderChatSettings(); };
        grid.appendChild(t);
      });
    };

    const wpInp = document.getElementById('c-wp-inp');
    document.getElementById('c-wp-file').onclick = () => wpInp.click();
    wpInp.onchange = (e) => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = (ev) => { localStorage.setItem('sk-custom-wp', ev.target.result); syncAppearance(); renderChatSettings(); };
      r.readAsDataURL(f);
    };

    document.getElementById('c-wide').onchange = (e) => {
      localStorage.setItem('sk-wide', e.target.checked);
      const lay = document.querySelector('.tg-layout');
      if (lay) lay.style.maxWidth = e.target.checked ? '1100px' : '760px';
    };
    document.getElementById('c-emoji').onchange = (e) => { localStorage.setItem('sk-large-emoji', e.target.checked); syncAppearance(); };
  }
  function renderPrivacySettings() {
    const masked = user.email ? user.email.slice(0, 2) + '••••@' + user.email.split('@')[1] : 'Не привязана';
    box.innerHTML = [
      topBar('Конфиденциальность', true),
      '<div class="sk-scroll">',
      '<div class="sk-sec-title">Безопасность</div>',
      `<div class="sk-row" id="p-2fa"><div class="sk-row-l"><span class="sk-ico">🔑</span><span>Облачный пароль</span></div><span class="sk-val">${myData.cloudPassword ? 'Вкл' : 'Выкл'}</span></div>`,
      `<div class="sk-row" id="p-mail"><div class="sk-row-l"><span class="sk-ico">✉️</span><span>Почта для входа</span></div><span class="sk-val">${masked}</span></div>`,
      `<div class="sk-row" id="p-dev"><div class="sk-row-l"><span class="sk-ico">💻</span><span>Активные сеансы</span></div><span class="sk-val">${Object.keys(myData.devices || {}).length || 1}</span></div>`,
      '<div class="sk-sep"></div>',
      '<div class="sk-sec-title">Конфиденциальность</div>',
      `<div class="sk-row" id="p-ph"><span>Номер телефона</span><span class="sk-val">${myData.privPhone === 'all' ? 'Все' : 'Никто'}</span></div>`,
      `<div class="sk-row" id="p-on"><span>Время захода и «в сети»</span><span class="sk-val">${myData.hideOnline ? 'Никто' : 'Все'}</span></div>`,
      `<div class="sk-row" id="p-dm"><span>Личные сообщения</span><span class="sk-val">${myData.privDm === 'nobody' ? 'Никто' : 'Все'}</span></div>`,
      '</div>'
    ].join('');
    bindTop(renderMainMenu);

    document.getElementById('p-2fa').onclick = async () => {
      const p = prompt('Новый облачный пароль (от 4 символов):');
      if (p && p.length >= 4) { await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { cloudPassword: p }); renderPrivacySettings(); }
    };
    document.getElementById('p-mail').onclick = async () => {
      const em = prompt('Укажите почту:', user.email || '');
      if (em && em.includes('@')) { await authMod.verifyBeforeUpdateEmail(user, em); alert('Письмо отправлено на ' + em); }
    };
    document.getElementById('p-dev').onclick = () => alert(Object.values(myData.devices || {}).map(d => `• ${d.name}`).join('\n') || 'Текущее устройство');
    document.getElementById('p-ph').onclick = async () => { await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { privPhone: myData.privPhone === 'all' ? 'nobody' : 'all' }); renderPrivacySettings(); };
    document.getElementById('p-on').onclick = async () => { await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { hideOnline: !myData.hideOnline }); renderPrivacySettings(); };
    document.getElementById('p-dm').onclick = async () => { await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { privDm: myData.privDm === 'nobody' ? 'all' : 'nobody' }); renderPrivacySettings(); };
  }

  function renderAccountSettings() {
    box.innerHTML = [
      topBar('Мой аккаунт', true),
      '<div class="sk-scroll"><div class="sk-pad">',
      '<button type="button" class="btn-secondary" id="a-ava">📷 Изменить фото профиля</button>',
      '<input type="file" id="a-file" accept="image/*" style="display:none;">',
      '<label>Имя</label>', `<input type="text" id="a-name" value="${myData.name || ''}">`,
      '<label>@username</label>', `<input type="text" id="a-user" value="${myData.username || ''}">`,
      '<label>О себе</label>', `<input type="text" id="a-bio" value="${myData.bio || ''}">`,
      '<label>Телефон</label>', `<input type="tel" id="a-phone" value="${myData.phone || ''}">`,
      '<button type="button" class="btn-primary" id="a-save">Сохранить</button>',
      '</div></div>'
    ].join('');
    bindTop(renderMainMenu);

    const fInp = document.getElementById('a-file');
    document.getElementById('a-ava').onclick = () => fInp.click();
    fInp.onchange = (e) => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = (ev) => {
        const img = new Image();
        img.onload = async () => {
          const c = document.createElement('canvas'); c.width = 200; c.height = 200;
          const m = Math.min(img.width, img.height);
          c.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, 200, 200);
          await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { avatar: c.toDataURL('image/jpeg', 0.85) });
          alert('✅ Фото обновлено!');
        };
        img.src = ev.target.result;
      };
      r.readAsDataURL(f);
    };

    document.getElementById('a-save').onclick = async () => {
      const name = document.getElementById('a-name').value.trim();
      const username = document.getElementById('a-user').value.trim().replace(/^@+/, '').toLowerCase();
      if (!name) return alert('Укажите имя');
      await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { name, username, bio: document.getElementById('a-bio').value.trim(), phone: document.getElementById('a-phone').value.trim() });
      alert('✅ Сохранено!');
      renderMainMenu();
    };
  }

  function renderPlusSettings() {
    const gChk = localStorage.getItem('prem-ghost') === 'true' ? 'checked' : '';
    const sChk = localStorage.getItem('prem-seconds') === 'true' ? 'checked' : '';
    const cChk = localStorage.getItem('prem-compact') === 'true' ? 'checked' : '';

    box.innerHTML = [
      topBar('Sakura Plus & Premium', true),
      '<div class="sk-scroll"><div class="sk-pad">',
      '<div class="premium-card"><h4>⭐ Sakura Premium — $0.00</h4><p>Звёздочка возле имени, режим призрака, секунды во времени и компактные чаты.</p>',
      `<button type="button" class="btn-premium" id="pl-buy">${myData.isPremium ? '✅ Активен' : 'Активировать за 0$'}</button></div>`,
      `<div class="sk-row"><span>👻 Режим призрака</span><input type="checkbox" class="sk-chk" id="pl-gh" ${gChk}></div>`,
      `<div class="sk-row"><span>⏱️ Секунды во времени</span><input type="checkbox" class="sk-chk" id="pl-sc" ${sChk}></div>`,
      `<div class="sk-row"><span>📑 Компактный список чатов</span><input type="checkbox" class="sk-chk" id="pl-cm" ${cChk}></div>`,
      '</div></div>'
    ].join('');
    bindTop(renderMainMenu);

    document.getElementById('pl-buy').onclick = async () => { await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { isPremium: true }); renderPlusSettings(); };
    document.getElementById('pl-gh').onchange = (e) => localStorage.setItem('prem-ghost', e.target.checked);
    document.getElementById('pl-sc').onchange = (e) => localStorage.setItem('prem-seconds', e.target.checked);
    document.getElementById('pl-cm').onchange = (e) => { localStorage.setItem('prem-compact', e.target.checked); document.body.classList.toggle('compact-chats', e.target.checked); };
  }
});
