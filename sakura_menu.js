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

const css = document.createElement('link');
css.rel = 'stylesheet';
css.href = 'sakura_menu.css';
document.head.appendChild(css);

const ACCENTS = ['#5288c1', '#38bdf8', '#4ade80', '#e75480', '#fb923c', '#a855f7', '#f87171', '#eab308'];
const NAME_COLS = ['#e75480', '#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#a855f7'];

function applyThemeState() {
  const mode = localStorage.getItem('sk-theme-mode') || 'night';
  const accent = localStorage.getItem('sk-accent') || '#5288c1';
  const autoN = localStorage.getItem('sk-auto-night') || 'off';
  let dark = mode === 'night' || mode === 'sakura-night';

  if (autoN === 'schedule') {
    const s = localStorage.getItem('sk-night-start') || '22:00';
    const e = localStorage.getItem('sk-night-end') || '07:00';
    const now = new Date().toTimeString().slice(0, 5);
    dark = s > e ? (now >= s || now < e) : (now >= s && now < e);
  } else if (autoN === 'system') {
    dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  document.body.classList.toggle('sk-dark', dark);
  document.documentElement.style.setProperty('--sk-accent', accent);
  const defSc = localStorage.getItem('sk-def-scale') !== 'false';
  document.body.style.zoom = (defSc ? '100' : (localStorage.getItem('sk-scale') || '100')) + '%';
  const customWp = localStorage.getItem('sk-custom-wp');
  if (customWp) document.body.style.background = `url(${customWp}) center/cover no-repeat fixed`;
}
applyThemeState();

authMod.onAuthStateChanged(auth, (user) => {
  if (!user || !window.location.pathname.includes('p1.html')) return;

  const modal = document.getElementById('settings-modal');
  modal.innerHTML = '';
  const panel = document.createElement('div');
  panel.className = 'sm-panel';
  modal.appendChild(panel);

  let myData = {};
  dbMod.onValue(dbMod.ref(db, 'users/' + user.uid), (s) => { myData = s.val() || {}; });

  const openBtn = document.getElementById('open-settings');
  const freshBtn = openBtn.cloneNode(true);
  openBtn.parentNode.replaceChild(freshBtn, openBtn);
  freshBtn.onclick = () => { renderHome(); modal.style.display = 'flex'; };
  modal.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };

  function setScreen(title, backFn) {
    panel.innerHTML = '';
    const hdr = document.createElement('div');
    hdr.className = 'sm-header';
    if (backFn) {
      const b = document.createElement('button');
      b.className = 'sm-hbtn'; b.textContent = '←'; b.onclick = backFn;
      hdr.appendChild(b);
    }
    const ttl = document.createElement('span');
    ttl.style.flex = '1'; ttl.textContent = title;
    const find = document.createElement('button');
    find.className = 'sm-hbtn'; find.textContent = '🔍';
    find.onclick = () => {
      const q = (prompt('Поиск по настройкам:') || '').toLowerCase();
      if (!q) return;
      if (q.includes('тем') || q.includes('фон') || q.includes('chat')) renderThemes();
      else if (q.includes('приват') || q.includes('парол')) renderPrivacy();
      else renderAccount();
    };
    const dots = document.createElement('button');
    dots.className = 'sm-hbtn'; dots.textContent = '⋮';
    dots.onclick = () => { if (confirm('Выйти из аккаунта Sakura Chat?')) authMod.signOut(auth); };
    const cls = document.createElement('button');
    cls.className = 'sm-hbtn'; cls.textContent = '✕';
    cls.onclick = () => { modal.style.display = 'none'; };

    hdr.append(ttl, find, dots, cls);
    const scroll = document.createElement('div');
    scroll.className = 'sm-scroll';
    panel.append(hdr, scroll);
    return scroll;
  }

  function addRow(parent, ico, text, valText, onClick) {
    const row = document.createElement('div');
    row.className = 'sm-row';
    const left = document.createElement('div');
    left.className = 'sm-row-l';
    left.innerHTML = `<span class="sm-ico">${ico}</span><span>${text}</span>`;
    row.appendChild(left);
    if (valText !== null) {
      const val = document.createElement('span');
      val.className = 'sm-val'; val.textContent = valText;
      row.appendChild(val);
    }
    if (onClick) row.onclick = onClick;
    parent.appendChild(row);
    return row;
  }

  function addSep(parent) {
    const s = document.createElement('div');
    s.className = 'sm-sep';
    parent.appendChild(s);
  }
  function renderHome() {
    const sc = setScreen('Настройки', null);
    const defSc = localStorage.getItem('sk-def-scale') !== 'false';
    const scaleVal = defSc ? '100' : (localStorage.getItem('sk-scale') || '100');
    const lang = localStorage.getItem('sk-lang') || 'Русский';

    const prof = document.createElement('div');
    prof.className = 'sm-prof';
    const pLeft = document.createElement('div');
    pLeft.className = 'sm-prof-l';
    const av = document.createElement('div');
    av.className = 'avatar large-avatar';
    if (myData.avatar) av.innerHTML = `<img src="${myData.avatar}">`;
    else av.textContent = (myData.name || 'U')[0].toUpperCase();

    const info = document.createElement('div');
    info.innerHTML = `<div style="font-weight:700;font-size:16px;">${myData.name || 'Пользователь'} ${myData.isPremium ? '⭐' : ''}</div>` +
      `<div class="sm-sub">${myData.phone || user.uid.slice(0, 10)}</div>` +
      `<div class="sm-sub" style="color:var(--sk-accent);">${myData.username ? '@' + myData.username : 'Задайте @username'}</div>`;
    pLeft.append(av, info);

    const qr = document.createElement('button');
    qr.className = 'sm-hbtn'; qr.style.color = 'var(--sk-accent)'; qr.textContent = '⊞';
    qr.onclick = () => alert(`Профиль Sakura Chat:\nИмя: ${myData.name}\nЮзернейм: @${myData.username || 'не задан'}\nID: ${user.uid}`);
    prof.append(pLeft, qr);
    sc.appendChild(prof);

    addSep(sc);
    addRow(sc, '⭐', 'Sakura Premium Preferences', null, renderPremPrefs);
    addSep(sc);
    addRow(sc, '👤', 'Мой аккаунт', null, renderAccount);
    addRow(sc, '🔔', 'Уведомления и звуки', null, () => alert('🔔 Звуковые уведомления и оповещения включены.'));
    addRow(sc, '🔒', 'Конфиденциальность и безопасность', null, renderPrivacy);
    addRow(sc, '💬', 'Настройки чатов (Themes)', null, renderThemes);
    addRow(sc, '📁', 'Папки с чатами', null, () => alert('📁 Вкладки «Все», «Личные», «Группы» и «Каналы» доступны над списком чатов.'));
    addRow(sc, '⚙️', 'Продвинутые настройки', null, () => alert('⚙️ Sakura Chat 2.0 • Облачная синхронизация активна.'));
    addRow(sc, '🎙️', 'Динамики и камера', null, () => alert('🎙️ Используются системные устройства ввода и вывода.'));
    addRow(sc, '🔋', 'Энергосбережение и анимации', null, () => alert('🔋 Аппаратное ускорение живых обоев включено.'));
    addRow(sc, '🌐', 'Язык', lang, () => {
      const next = lang === 'Русский' ? 'Українська' : (lang === 'Українська' ? 'English' : 'Русский');
      localStorage.setItem('sk-lang', next);
      renderHome();
    });

    addSep(sc);
    const scRow = addRow(sc, '👁️', 'Стандартный масштаб интерфейса', null, null);
    const chk = document.createElement('input');
    chk.type = 'checkbox'; chk.className = 'sm-chk'; chk.checked = defSc;
    chk.onchange = () => { localStorage.setItem('sk-def-scale', chk.checked); applyThemeState(); renderHome(); };
    scRow.appendChild(chk);

    const rngPad = document.createElement('div');
    rngPad.className = 'sm-pad';
    rngPad.style.opacity = defSc ? '0.45' : '1';
    const rngRow = document.createElement('div');
    rngRow.style.cssText = 'display:flex;align-items:center;gap:12px;';
    const rng = document.createElement('input');
    rng.type = 'range'; rng.min = '80'; rng.max = '125'; rng.step = '5';
    rng.value = scaleVal; rng.disabled = defSc; rng.style.flex = '1';
    const lbl = document.createElement('b');
    lbl.style.fontSize = '13px'; lbl.textContent = scaleVal + '%';
    rng.oninput = () => { lbl.textContent = rng.value + '%'; localStorage.setItem('sk-scale', rng.value); applyThemeState(); };
    rngRow.append(rng, lbl);
    rngPad.appendChild(rngRow);
    sc.appendChild(rngPad);

    addSep(sc);
    addRow(sc, '💜', 'Sakura Premium', myData.isPremium ? 'Активен' : '0$', renderPremPrefs);
    addRow(sc, '🌟', 'Мои Звёзды Сакуры', '0', () => alert('🌟 Баланс: 0 Звёзд Сакуры.'));
    addRow(sc, '🏪', 'Sakura Бизнес', null, () => alert('🏪 Публичные каналы и боты поддержки доступны бесплатно.'));
    addRow(sc, '🎁', 'Отправить подарок', null, () => alert('🎁 Подписка Sakura Premium сейчас бесплатна (0$) для всех!'));

    addSep(sc);
    const openChat = (id) => { modal.style.display = 'none'; document.querySelector(`[data-chat="${id}"]`)?.click(); };
    addRow(sc, '❓', 'Вопросы о Sakura Chat', null, () => openChat('sakura_ai'));
    addRow(sc, '💡', 'Возможности Sakura', null, () => openChat('sakura_ai'));
    addRow(sc, '💬', 'Задать вопрос поддержке', null, () => openChat('sakura_bot'));
  }
  function renderThemes() {
    const sc = setScreen('Настройки чатов', renderHome);
    const mode = localStorage.getItem('sk-theme-mode') || 'night';
    const accent = localStorage.getItem('sk-accent') || '#5288c1';
    const nameCol = myData.nameColor || '#e75480';
    const autoN = localStorage.getItem('sk-auto-night') || 'off';
    const autoTxt = { off: 'Выкл', schedule: 'По расписанию', system: 'Системный' };

    const sec1 = document.createElement('div');
    sec1.className = 'sm-sec'; sec1.textContent = 'Темы (Themes)';
    sc.appendChild(sec1);

    const grid = document.createElement('div');
    grid.className = 'sm-themes';
    const themes = [
      { id: 'classic', name: 'Классика', bg: 'linear-gradient(135deg,#b8df9e,#8ec47e)', b1: '#fff', b2: '#effdde', wp: 'classic-garden' },
      { id: 'day', name: 'День', bg: 'linear-gradient(135deg,#8ec5fc,#e0c3fc)', b1: '#fff', b2: '#5288c1', wp: 'classic-day' },
      { id: 'sakura-night', name: 'Сакура', bg: 'linear-gradient(135deg,#2b193d,#4a154b)', b1: '#38224e', b2: '#e75480', wp: 'night-sakura' },
      { id: 'night', name: 'Ночь', bg: '#17212b', b1: '#242f3d', b2: '#3b526b', wp: 'classic-night' }
    ];
    themes.forEach(t => {
      const card = document.createElement('div');
      card.className = 'sm-tcard' + (mode === t.id ? ' active' : '');
      card.innerHTML = `<div class="sm-tbox" style="background:${t.bg};"><div class="sm-b1" style="background:${t.b1};"></div><div class="sm-b2" style="background:${t.b2};"></div><div class="sm-rad"></div></div><span>${t.name}</span>`;
      card.onclick = () => {
        localStorage.setItem('sk-theme-mode', t.id);
        localStorage.removeItem('sk-custom-wp');
        applyWallpaper(t.wp);
        applyThemeState();
        renderThemes();
      };
      grid.appendChild(card);
    });
    sc.appendChild(grid);

    const dotsBar = document.createElement('div');
    dotsBar.className = 'sm-dots';
    ACCENTS.forEach(c => {
      const d = document.createElement('div');
      d.className = 'sm-dot' + (c === accent ? ' active' : '');
      d.style.background = c;
      d.onclick = () => { localStorage.setItem('sk-accent', c); applyThemeState(); renderThemes(); };
      dotsBar.appendChild(d);
    });
    sc.appendChild(dotsBar);

    addSep(sc);
    const ncolRow = addRow(sc, '🎨', 'Цвет вашего имени', null, async () => {
      const next = NAME_COLS[(NAME_COLS.indexOf(nameCol) + 1) % NAME_COLS.length];
      await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { nameColor: next });
      renderThemes();
    });
    const pill = document.createElement('span');
    pill.style.cssText = `background:${nameCol}25;color:${nameCol};padding:3px 10px;border-radius:8px;font-weight:700;font-size:12px;`;
    pill.textContent = myData.name || 'Имя';
    ncolRow.appendChild(pill);

    addRow(sc, '🌙', 'Авто-ночной режим', autoTxt[autoN], () => {
      const ord = ['off', 'schedule', 'system'];
      localStorage.setItem('sk-auto-night', ord[(ord.indexOf(autoN) + 1) % ord.length]);
      applyThemeState();
      renderThemes();
    });

    if (autoN === 'schedule') {
      const sch = document.createElement('div');
      sch.className = 'sm-pad';
      sch.innerHTML = `<div class="row-gap" style="align-items:center;"><span>С</span><input type="time" id="t-s1" value="${localStorage.getItem('sk-night-start') || '22:00'}"><span>до</span><input type="time" id="t-s2" value="${localStorage.getItem('sk-night-end') || '07:00'}"></div>`;
      sc.appendChild(sch);
      sch.querySelector('#t-s1').onchange = (e) => { localStorage.setItem('sk-night-start', e.target.value); applyThemeState(); };
      sch.querySelector('#t-s2').onchange = (e) => { localStorage.setItem('sk-night-end', e.target.value); applyThemeState(); };
    }

    addRow(sc, '🔤', 'Шрифт', 'Сменить', () => {
      const f = ["'Segoe UI', Roboto, sans-serif", "'Comic Sans MS', cursive", "'Georgia', serif", "'Consolas', monospace"];
      const next = f[(f.indexOf(localStorage.getItem('chat-font-family') || f[0]) + 1) % f.length];
      localStorage.setItem('chat-font-family', next);
      document.body.style.fontFamily = next;
    });

    addSep(sc);
    const curWp = WALLPAPERS.find(w => w.id === (localStorage.getItem('chat-wp') || 'sakura-live')) || WALLPAPERS[0];
    const customWp = localStorage.getItem('sk-custom-wp');
    const wpRow = document.createElement('div');
    wpRow.className = 'sm-wp-row';
    const thumb = document.createElement('div');
    thumb.className = 'sm-wp-thumb';
    if (customWp) thumb.style.backgroundImage = `url(${customWp})`;
    else thumb.style.background = curWp.bg;

    const links = document.createElement('div');
    links.style.cssText = 'display:flex;flex-direction:column;gap:8px;';
    const bGal = document.createElement('button');
    bGal.className = 'sm-link'; bGal.textContent = 'Выбрать из галереи (20 фонов)';
    const bFile = document.createElement('button');
    bFile.className = 'sm-link'; bFile.textContent = 'Выбрать из файла';
    const finp = document.createElement('input');
    finp.type = 'file'; finp.accept = 'image/*'; finp.style.display = 'none';
    bFile.onclick = () => finp.click();
    finp.onchange = (e) => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = (ev) => { localStorage.setItem('sk-custom-wp', ev.target.result); applyThemeState(); renderThemes(); };
      r.readAsDataURL(f);
    };
    links.append(bGal, bFile, finp);
    wpRow.append(thumb, links);
    sc.appendChild(wpRow);

    const galBox = document.createElement('div');
    galBox.className = 'sm-pad'; galBox.style.display = 'none';
    const galGrid = document.createElement('div');
    galGrid.className = 'wp-grid';
    WALLPAPERS.forEach(w => {
      const tile = document.createElement('div');
      tile.className = 'wp-tile'; tile.style.background = w.bg; tile.textContent = w.name;
      tile.onclick = () => { localStorage.removeItem('sk-custom-wp'); applyWallpaper(w.id); renderThemes(); };
      galGrid.appendChild(tile);
    });
    galBox.appendChild(galGrid);
    sc.appendChild(galBox);
    bGal.onclick = () => { galBox.style.display = galBox.style.display === 'none' ? 'flex' : 'none'; };
  }
  function renderPrivacy() {
    const sc = setScreen('Конфиденциальность', renderHome);
    addRow(sc, '🔑', 'Облачный пароль', myData.cloudPassword ? 'Вкл' : 'Выкл', async () => {
      const p = prompt('Облачный пароль (от 4 символов):');
      if (p && p.length >= 4) { await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { cloudPassword: p }); renderPrivacy(); }
    });
    addRow(sc, '📱', 'Номер телефона видят', myData.privPhone === 'all' ? 'Все' : 'Никто', async () => {
      await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { privPhone: myData.privPhone === 'all' ? 'nobody' : 'all' });
      renderPrivacy();
    });
    addRow(sc, '🕒', 'Время захода и «в сети»', myData.hideOnline ? 'Никто' : 'Все', async () => {
      await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { hideOnline: !myData.hideOnline });
      renderPrivacy();
    });
    addRow(sc, '💬', 'Личные сообщения', myData.privDm === 'nobody' ? 'Никто' : 'Все', async () => {
      await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { privDm: myData.privDm === 'nobody' ? 'all' : 'nobody' });
      renderPrivacy();
    });
  }

  function renderAccount() {
    const sc = setScreen('Мой аккаунт', renderHome);
    const pad = document.createElement('div');
    pad.className = 'sm-pad';

    const avaBtn = document.createElement('button');
    avaBtn.type = 'button'; avaBtn.className = 'btn-secondary'; avaBtn.textContent = '📷 Сменить фото профиля';
    const fileInp = document.createElement('input');
    fileInp.type = 'file'; fileInp.accept = 'image/*'; fileInp.style.display = 'none';
    avaBtn.onclick = () => fileInp.click();
    fileInp.onchange = (e) => {
      const file = e.target.files[0]; if (!file) return;
      const r = new FileReader();
      r.onload = (ev) => {
        const img = new Image();
        img.onload = async () => {
          const c = document.createElement('canvas'); c.width = 200; c.height = 200;
          const m = Math.min(img.width, img.height);
          c.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, 200, 200);
          await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { avatar: c.toDataURL('image/jpeg', 0.85) });
          alert('✅ Аватарка обновлена!');
        };
        img.src = ev.target.result;
      };
      r.readAsDataURL(file);
    };

    const addField = (label, val, type = 'text') => {
      const l = document.createElement('label'); l.textContent = label;
      const i = document.createElement('input'); i.type = type; i.value = val || '';
      pad.append(l, i);
      return i;
    };

    pad.append(avaBtn, fileInp);
    const iName = addField('Имя', myData.name);
    const iUser = addField('@username', myData.username);
    const iBio = addField('О себе', myData.bio);
    const iPhone = addField('Телефон', myData.phone, 'tel');

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button'; saveBtn.className = 'btn-primary'; saveBtn.textContent = 'Сохранить профиль';
    saveBtn.onclick = async () => {
      const name = iName.value.trim();
      const username = iUser.value.trim().replace(/^@+/, '').toLowerCase();
      if (!name) return alert('Укажите имя');
      await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { name, username, bio: iBio.value.trim(), phone: iPhone.value.trim() });
      alert('✅ Сохранено!');
      renderHome();
    };
    pad.appendChild(saveBtn);
    sc.appendChild(pad);
  }

  function renderPremPrefs() {
    const sc = setScreen('Sakura Premium Preferences', renderHome);
    const pad = document.createElement('div');
    pad.className = 'sm-pad';
    const card = document.createElement('div');
    card.className = 'premium-card';
    card.innerHTML = '<h4>⭐ Sakura Premium — $0.00</h4><p>Звёздочка возле имени, режим призрака, секунды во времени и компактные чаты.</p>';
    const buyBtn = document.createElement('button');
    buyBtn.type = 'button'; buyBtn.className = 'btn-premium';
    buyBtn.textContent = myData.isPremium ? '✅ Подписка активна' : 'Активировать бесплатно (0$)';
    buyBtn.onclick = async () => { await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { isPremium: true }); renderPremPrefs(); };
    card.appendChild(buyBtn);
    pad.appendChild(card);
    sc.appendChild(pad);

    const toggles = [
      { ico: '👻', label: 'Режим призрака', key: 'prem-ghost' },
      { ico: '⏱️', label: 'Секунды во времени', key: 'prem-seconds' },
      { ico: '📑', label: 'Компактные чаты', key: 'prem-compact', extra: (v) => document.body.classList.toggle('compact-chats', v) }
    ];
    toggles.forEach(t => {
      const row = addRow(sc, t.ico, t.label, null, null);
      const chk = document.createElement('input');
      chk.type = 'checkbox'; chk.className = 'sm-chk';
      chk.checked = localStorage.getItem(t.key) === 'true';
      chk.onchange = () => { localStorage.setItem(t.key, chk.checked); if (t.extra) t.extra(chk.checked); };
      row.appendChild(chk);
    });
  }
});
