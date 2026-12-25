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

const ACCENTS = ['#e75480', '#2b88d8', '#34a853', '#9c27b0', '#ff7043', '#00acc1', '#f59e0b', '#ec4899', '#6366f1'];

export function syncAppearance() {
  const mode = localStorage.getItem('sk-theme-mode') || 'sakura';
  const accent = localStorage.getItem('sk-accent') || '#e75480';
  const autoNight = localStorage.getItem('sk-auto-night') === 'true';
  let isDark = mode === 'night';

  if (autoNight) {
    const start = localStorage.getItem('sk-night-start') || '22:00';
    const end = localStorage.getItem('sk-night-end') || '07:00';
    const now = new Date().toTimeString().slice(0, 5);
    isDark = start > end ? (now >= start || now < end) : (now >= start && now < end);
  }

  document.body.classList.toggle('sk-dark', isDark);
  document.documentElement.style.setProperty('--sk-accent', accent);
  const scale = localStorage.getItem('sk-scale') || '100';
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

  function header(title, hasBack = false) {
    return `<div class="sk-top-bar"><button class="icon-btn" id="sk-back-btn">${hasBack ? '←' : '✕'}</button><span style="flex:1;">${title}</span></div>`;
  }

  function bindBack(backFn) {
    document.getElementById('sk-back-btn').onclick = backFn || (() => { modal.style.display = 'none'; });
  }

  function renderMainMenu() {
    const scale = localStorage.getItem('sk-scale') || '100';
    const lang = localStorage.getItem('sk-lang') || 'Русский';
    const avaHtml = myData.avatar ? `<img src="${myData.avatar}">` : (myData.name || 'U')[0].toUpperCase();

    box.innerHTML = [
      header('Настройки', false),
      '<div class="sk-scroll">',
      `<div class="sk-profile-head"><div class="avatar large-avatar">${avaHtml}</div><div><div style="font-weight:700;font-size:16px;">${myData.name || 'Пользователь'} ${myData.isPremium ? '⭐' : ''}</div><div class="small-info">${myData.username ? '@' + myData.username : ''} ${myData.phone || ''}</div></div></div>`,
      '<div class="sk-row" id="go-plus"><div class="sk-row-left"><span>🌸</span><span>Sakura Plus (Эксклюзив)</span></div><span>›</span></div>',
      '<div class="sk-divider"></div>',
      '<div class="sk-row" id="go-account"><div class="sk-row-left"><span>👤</span><span>Мой аккаунт</span></div><span>›</span></div>',
      '<div class="sk-row" id="go-notif"><div class="sk-row-left"><span>🔔</span><span>Уведомления и звуки</span></div><span>›</span></div>',
      '<div class="sk-row" id="go-privacy"><div class="sk-row-left"><span>🔒</span><span>Конфиденциальность и безопасность</span></div><span>›</span></div>',
      '<div class="sk-row" id="go-chats"><div class="sk-row-left"><span>💬</span><span>Настройки чатов и темы</span></div><span>›</span></div>',
      `<div class="sk-row" id="go-lang"><div class="sk-row-left"><span>🌐</span><span>Язык</span></div><span class="sk-row-val">${lang}</span></div>`,
      `<div class="sk-pad"><div style="display:flex;justify-content:space-between;font-size:13px;"><span>👁️ Масштаб интерфейса</span><b>${scale}%</b></div><input type="range" id="sk-scale-range" min="80" max="125" step="5" value="${scale}"></div>`,
      '<div class="sk-divider"></div>',
      `<div class="sk-row" id="go-prem"><div class="sk-row-left"><span>⭐</span><span>Sakura Premium</span></div><span class="sk-row-val">${myData.isPremium ? 'Активен' : '0$'}</span></div>`,
      '<div class="sk-row" id="go-faq"><div class="sk-row-left"><span>❓</span><span>Вопросы и поддержка Sakura</span></div><span>›</span></div>',
      '<div class="sk-row" id="sk-exit" style="color:#e53935;"><div class="sk-row-left"><span>🚪</span><span>Выйти из аккаунта</span></div></div>',
      '</div>'
    ].join('');
    bindBack(null);
    document.getElementById('sk-scale-range').oninput = (e) => {
      localStorage.setItem('sk-scale', e.target.value);
      syncAppearance();
    };
    document.getElementById('go-chats').onclick = renderChatSettings;
    document.getElementById('go-privacy').onclick = renderPrivacySettings;
    document.getElementById('go-account').onclick = renderAccountSettings;
    document.getElementById('go-plus').onclick = renderPlusSettings;
    document.getElementById('go-prem').onclick = renderPlusSettings;
    document.getElementById('go-notif').onclick = () => alert('🔔 Звуковые уведомления и push-оповещения активны.');
    document.getElementById('go-lang').onclick = () => {
      const next = lang === 'Русский' ? 'Українська' : (lang === 'Українська' ? 'English' : 'Русский');
      localStorage.setItem('sk-lang', next);
      renderMainMenu();
    };
    document.getElementById('go-faq').onclick = () => {
      modal.style.display = 'none';
      document.querySelector('[data-chat="sakura_ai"]')?.click();
    };
    document.getElementById('sk-exit').onclick = () => authMod.signOut(auth);
  }

  function renderChatSettings() {
    const curMode = localStorage.getItem('sk-theme-mode') || 'sakura';
    const curAccent = localStorage.getItem('sk-accent') || '#e75480';
    const autoNight = localStorage.getItem('sk-auto-night') === 'true';
    const nStart = localStorage.getItem('sk-night-start') || '22:00';
    const nEnd = localStorage.getItem('sk-night-end') || '07:00';
    const dotsHtml = ACCENTS.map(c => `<div class="a-dot ${c === curAccent ? 'active' : ''}" data-c="${c}" style="background:${c};"></div>`).join('');

    box.innerHTML = [
      header('Настройки чатов', true),
      '<div class="sk-scroll">',
      '<div class="sk-section-label">Темы оформления</div>',
      '<div class="theme-cards-row">',
      `<div class="t-card ${curMode === 'classic' ? 'active' : ''}" data-m="classic" style="background:#d4e8c4;color:#222;"><div class="t-bubble-demo" style="background:#fff;"></div>Классика</div>`,
      `<div class="t-card ${curMode === 'day' ? 'active' : ''}" data-m="day" style="background:#e3f2fd;color:#222;"><div class="t-bubble-demo" style="background:#2b88d8;"></div>День</div>`,
      `<div class="t-card ${curMode === 'sakura' ? 'active' : ''}" data-m="sakura" style="background:#ffdde1;color:#222;"><div class="t-bubble-demo" style="background:#e75480;"></div>Сакура</div>`,
      `<div class="t-card ${curMode === 'night' ? 'active' : ''}" data-m="night" style="background:#17212b;color:#fff;"><div class="t-bubble-demo" style="background:#2b5278;"></div>Ночь</div>`,
      '</div>',
      `<div class="accent-dots">${dotsHtml}</div>`,
      '<div class="sk-divider"></div>',
      '<div class="sk-section-label">Параметры темы и ночной режим</div>',
      `<div class="sk-row"><span>🌙 Авто-ночной режим по расписанию</span><input type="checkbox" class="sk-switch" id="sk-auto-n" ${autoNight ? 'checked' : ''}></div>`,
      `<div class="sk-pad" id="sk-night-times" style="display:${autoNight ? 'flex' : 'none'};"><div class="row-gap" style="align-items:center;"><span style="font-size:13px;">С</span><input type="time" id="sk-n-start" value="${nStart}"><span style="font-size:13px;">до</span><input type="time" id="sk-n-end" value="${nEnd}"></div></div>`,
      '<div class="sk-pad"><label>Шрифт сообщений</label><select id="sk-font-sel">',
      '<option value="\'Segoe UI\', Roboto, sans-serif">По умолчанию (Классический)</option>',
      '<option value="\'Comic Sans MS\', cursive">Мягкий округлый</option>',
      '<option value="\'Georgia\', serif">Книжный с засечками</option>',
      '<option value="\'Consolas\', monospace">Моноширинный</option>',
      '</select></div>',
      '<div class="sk-divider"></div>',
      '<div class="sk-section-label">Фон чата</div>',
      '<div class="sk-row" id="sk-open-wp-gal"><span>🖼️ Выбрать из галереи (20 фонов)</span><span>›</span></div>',
      '<div class="sk-row" id="sk-pick-wp-file"><span>📁 Выбрать из файла (свое фото)</span><span>›</span></div>',
      '<input type="file" id="sk-wp-file-inp" accept="image/*" style="display:none;">',
      '<div class="sk-pad" id="sk-wp-gal-box" style="display:none;"><div class="wp-grid" id="sk-wp-grid-inner"></div></div>',
      '</div>'
    ].join('');
    bindBack(renderMainMenu);

    box.querySelectorAll('.t-card').forEach(el => {
      el.onclick = () => {
        localStorage.setItem('sk-theme-mode', el.dataset.m);
        localStorage.removeItem('sk-custom-wp');
        applyWallpaper(el.dataset.m === 'night' ? 'night-sakura' : (el.dataset.m === 'classic' ? 'classic-garden' : 'sakura-live'));
        syncAppearance();
        renderChatSettings();
      };
    });

    box.querySelectorAll('.a-dot').forEach(el => {
      el.onclick = () => {
        localStorage.setItem('sk-accent', el.dataset.c);
        syncAppearance();
        renderChatSettings();
      };
    });

    const autoChk = document.getElementById('sk-auto-n');
    autoChk.onchange = () => {
      localStorage.setItem('sk-auto-night', autoChk.checked);
      document.getElementById('sk-night-times').style.display = autoChk.checked ? 'flex' : 'none';
      syncAppearance();
    };
    document.getElementById('sk-n-start').onchange = (e) => { localStorage.setItem('sk-night-start', e.target.value); syncAppearance(); };
    document.getElementById('sk-n-end').onchange = (e) => { localStorage.setItem('sk-night-end', e.target.value); syncAppearance(); };

    const fSel = document.getElementById('sk-font-sel');
    fSel.value = localStorage.getItem('chat-font-family') || "'Segoe UI', Roboto, sans-serif";
    fSel.onchange = () => { localStorage.setItem('chat-font-family', fSel.value); document.body.style.fontFamily = fSel.value; };

    document.getElementById('sk-open-wp-gal').onclick = () => {
      const gBox = document.getElementById('sk-wp-gal-box');
      gBox.style.display = gBox.style.display === 'none' ? 'flex' : 'none';
      const inner = document.getElementById('sk-wp-grid-inner');
      inner.innerHTML = '';
      WALLPAPERS.forEach(w => {
        const t = document.createElement('div');
        t.className = 'wp-tile';
        t.style.background = w.bg;
        t.textContent = w.name;
        t.onclick = () => { localStorage.removeItem('sk-custom-wp'); applyWallpaper(w.id); };
        inner.appendChild(t);
      });
    };

    const wpFile = document.getElementById('sk-wp-file-inp');
    document.getElementById('sk-pick-wp-file').onclick = () => wpFile.click();
    wpFile.onchange = (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = (ev) => { localStorage.setItem('sk-custom-wp', ev.target.result); syncAppearance(); };
      r.readAsDataURL(f);
    };
  }
  function renderPrivacySettings() {
    const masked = user.email ? user.email.slice(0, 2) + '••••@' + user.email.split('@')[1] : 'Не привязана';
    box.innerHTML = [
      header('Конфиденциальность и безопасность', true),
      '<div class="sk-scroll">',
      '<div class="sk-section-label">Безопасность</div>',
      `<div class="sk-row" id="sk-set-2fa"><span>🔐 Облачный пароль (2FA)</span><span class="sk-row-val">${myData.cloudPassword ? 'Вкл' : 'Выкл'}</span></div>`,
      `<div class="sk-row" id="sk-set-email"><span>✉️ Почта для входа</span><span class="sk-row-val">${masked}</span></div>`,
      `<div class="sk-row" id="sk-sessions"><span>💻 Активные сеансы</span><span class="sk-row-val">${Object.keys(myData.devices || {}).length || 1}</span></div>`,
      '<div class="sk-divider"></div>',
      '<div class="sk-section-label">Конфиденциальность</div>',
      `<div class="sk-row" id="sk-priv-phone"><span>📱 Номер телефона</span><span class="sk-row-val">${myData.privPhone === 'all' ? 'Все' : 'Никто'}</span></div>`,
      `<div class="sk-row" id="sk-priv-online"><span>🕒 Время захода и «в сети»</span><span class="sk-row-val">${myData.hideOnline ? 'Никто' : 'Все'}</span></div>`,
      `<div class="sk-row" id="sk-priv-dm"><span>💬 Личные сообщения</span><span class="sk-row-val">${myData.privDm === 'nobody' ? 'Никто' : 'Все'}</span></div>`,
      '</div>'
    ].join('');
    bindBack(renderMainMenu);

    document.getElementById('sk-set-2fa').onclick = async () => {
      const p = prompt('Введите новый облачный пароль (от 4 символов):');
      if (p && p.length >= 4) { await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { cloudPassword: p }); renderPrivacySettings(); }
    };
    document.getElementById('sk-set-email').onclick = async () => {
      const em = prompt('Введите почту для привязки к аккаунту:', user.email || '');
      if (em && em.includes('@')) { await authMod.verifyBeforeUpdateEmail(user, em); alert('Письмо для подтверждения отправлено на ' + em); }
    };
    document.getElementById('sk-sessions').onclick = () => {
      const list = Object.values(myData.devices || {}).map(d => `• ${d.name} (${d.lastActive})`).join('\n');
      alert('Активные устройства:\n' + (list || 'Текущее устройство'));
    };
    document.getElementById('sk-priv-phone').onclick = async () => {
      await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { privPhone: myData.privPhone === 'all' ? 'nobody' : 'all' });
      renderPrivacySettings();
    };
    document.getElementById('sk-priv-online').onclick = async () => {
      await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { hideOnline: !myData.hideOnline });
      renderPrivacySettings();
    };
    document.getElementById('sk-priv-dm').onclick = async () => {
      await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { privDm: myData.privDm === 'nobody' ? 'all' : 'nobody' });
      renderPrivacySettings();
    };
  }

  function renderAccountSettings() {
    box.innerHTML = [
      header('Мой аккаунт', true),
      '<div class="sk-scroll"><div class="sk-pad">',
      '<button type="button" class="btn-secondary" id="sk-ch-ava">📷 Сменить фото профиля</button>',
      '<input type="file" id="sk-ava-file" accept="image/*" style="display:none;">',
      '<label>Имя</label>',
      `<input type="text" id="sk-inp-name" value="${myData.name || ''}">`,
      '<label>@username</label>',
      `<input type="text" id="sk-inp-user" value="${myData.username || ''}">`,
      '<label>О себе</label>',
      `<input type="text" id="sk-inp-bio" value="${myData.bio || ''}">`,
      '<label>Телефон</label>',
      `<input type="tel" id="sk-inp-phone" value="${myData.phone || ''}">`,
      '<button type="button" class="btn-primary" id="sk-save-acc">Сохранить профиль</button>',
      '</div></div>'
    ].join('');
    bindBack(renderMainMenu);

    const fInp = document.getElementById('sk-ava-file');
    document.getElementById('sk-ch-ava').onclick = () => fInp.click();
    fInp.onchange = (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = (ev) => {
        const img = new Image();
        img.onload = async () => {
          const c = document.createElement('canvas');
          c.width = 200;
          c.height = 200;
          const m = Math.min(img.width, img.height);
          c.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, 200, 200);
          await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { avatar: c.toDataURL('image/jpeg', 0.85) });
          alert('✅ Аватарка обновлена!');
        };
        img.src = ev.target.result;
      };
      r.readAsDataURL(f);
    };

    document.getElementById('sk-save-acc').onclick = async () => {
      const name = document.getElementById('sk-inp-name').value.trim();
      const username = document.getElementById('sk-inp-user').value.trim().replace(/^@+/, '').toLowerCase();
      const bio = document.getElementById('sk-inp-bio').value.trim();
      const phone = document.getElementById('sk-inp-phone').value.trim();
      if (!name) return alert('Укажите имя');
      await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { name, username, bio, phone });
      alert('✅ Профиль сохранён!');
      renderMainMenu();
    };
  }

  function renderPlusSettings() {
    const ghostChk = localStorage.getItem('prem-ghost') === 'true' ? 'checked' : '';
    const secChk = localStorage.getItem('prem-seconds') === 'true' ? 'checked' : '';
    const compChk = localStorage.getItem('prem-compact') === 'true' ? 'checked' : '';

    box.innerHTML = [
      header('Sakura Plus & Premium', true),
      '<div class="sk-scroll"><div class="sk-pad">',
      '<div class="premium-card">',
      '<h4>⭐ Sakura Premium — $0.00</h4>',
      '<p>Звёздочка возле имени, режим призрака, секунды во времени сообщений и компактные чаты.</p>',
      `<button type="button" class="btn-premium" id="sk-act-prem">${myData.isPremium ? '✅ Подписка активна' : 'Подключить бесплатно (0$)'}</button>`,
      '</div></div>',
      `<div class="sk-row"><span>👻 Режим призрака</span><input type="checkbox" class="sk-switch" id="sk-p-ghost" ${ghostChk}></div>`,
      `<div class="sk-row"><span>⏱️ Секунды во времени</span><input type="checkbox" class="sk-switch" id="sk-p-sec" ${secChk}></div>`,
      `<div class="sk-row"><span>📑 Компактные чаты</span><input type="checkbox" class="sk-switch" id="sk-p-comp" ${compChk}></div>`,
      '</div>'
    ].join('');
    bindBack(renderMainMenu);

    document.getElementById('sk-act-prem').onclick = async () => {
      await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { isPremium: true });
      renderPlusSettings();
    };
    document.getElementById('sk-p-ghost').onchange = (e) => localStorage.setItem('prem-ghost', e.target.checked);
    document.getElementById('sk-p-sec').onchange = (e) => localStorage.setItem('prem-seconds', e.target.checked);
    document.getElementById('sk-p-comp').onchange = (e) => {
      localStorage.setItem('prem-compact', e.target.checked);
      document.body.classList.toggle('compact-chats', e.target.checked);
    };
  }
});
