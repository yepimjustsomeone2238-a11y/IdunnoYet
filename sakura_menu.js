import { WALLPAPERS, applyWallpaper } from './wallpapers.js';
import { LANGUAGES, getLangCode, t, applyTranslations } from './i18n.js';
import { showLockOverlay, resetIdleTimer } from './passcode_lock.js';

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

const ACCENTS = ['#5288c1', '#38bdf8', '#4ade80', '#e75480', '#fb923c', '#a855f7', '#f87171', '#eab308'];
const NAME_COLS = ['#e75480', '#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#a855f7'];

function playDing() {
  if (localStorage.getItem('sk-sound') === 'false') return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 0.25);
  } catch {}
}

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

  const powerSave = localStorage.getItem('sk-power-save') === 'true';
  const canvas = document.getElementById('live-bg-canvas');
  if (canvas) canvas.style.display = powerSave ? 'none' : 'block';

  const customWp = localStorage.getItem('sk-custom-wp');
  if (customWp) document.body.style.background = `url(${customWp}) center/cover no-repeat fixed`;
  applyTranslations();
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

    const logoutTop = document.createElement('button');
    logoutTop.className = 'sm-hbtn'; logoutTop.title = 'Выйти из аккаунта'; logoutTop.textContent = '🚪';
    logoutTop.onclick = () => {
      if (confirm('Выйти из аккаунта Sakura Chat?')) {
        localStorage.removeItem('sk_logged_in');
        authMod.signOut(auth);
      }
    };

    const cls = document.createElement('button');
    cls.className = 'sm-hbtn'; cls.textContent = '✕';
    cls.onclick = () => { modal.style.display = 'none'; };

    hdr.append(ttl, logoutTop, cls);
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
    left.innerHTML = '<span class="sm-ico">' + ico + '</span><span>' + text + '</span>';
    row.appendChild(left);
    if (valText !== null && valText !== undefined) {
      const val = document.createElement('span');
      val.className = 'sm-val'; val.textContent = valText;
      row.appendChild(val);
    }
    if (onClick) row.onclick = onClick;
    parent.appendChild(row);
    return row;
  }

  function addToggleRow(parent, ico, text, storageKey, defVal = true, onChangeFn = null) {
    const row = addRow(parent, ico, text, null, null);
    const chk = document.createElement('input');
    chk.type = 'checkbox'; chk.className = 'sm-chk';
    const saved = localStorage.getItem(storageKey);
    chk.checked = saved === null ? defVal : saved === 'true';
    chk.onchange = () => {
      localStorage.setItem(storageKey, chk.checked);
      if (onChangeFn) onChangeFn(chk.checked);
    };
    row.appendChild(chk);
    return chk;
  }

  function addSec(parent, title) {
    const d = document.createElement('div');
    d.className = 'sm-sec'; d.textContent = title;
    parent.appendChild(d);
  }

  function addSep(parent) {
    const s = document.createElement('div'); s.className = 'sm-sep'; parent.appendChild(s);
  }
  function renderHome() {
    const sc = setScreen(t('settings'), null);
    const defSc = localStorage.getItem('sk-def-scale') !== 'false';
    const scaleVal = defSc ? '100' : (localStorage.getItem('sk-scale') || '100');
    const curLangObj = LANGUAGES.find(l => l.code === getLangCode()) || LANGUAGES[0];

    const prof = document.createElement('div');
    prof.className = 'sm-prof';
    prof.style.cursor = 'pointer';
    prof.onclick = renderAccount;
    const pLeft = document.createElement('div');
    pLeft.className = 'sm-prof-l';
    const av = document.createElement('div');
    av.className = 'avatar large-avatar';
    if (myData.avatar) av.innerHTML = '<img src="' + myData.avatar + '">';
    else av.textContent = (myData.name || 'U')[0].toUpperCase();

    const contactStr = myData.phone || myData.email || user.email || 'Контакт не указан';
    const info = document.createElement('div');
    info.innerHTML = '<div style="font-weight:700;font-size:16px;">' + (myData.name || 'Пользователь') + (myData.isPremium ? ' ⭐' : '') + '</div>' +
      '<div class="sm-sub">' + contactStr + '</div>' +
      '<div class="sm-sub" style="color:var(--sk-accent);">' + (myData.username ? '@' + myData.username : 'Задайте @username') + '</div>';
    pLeft.append(av, info);
    prof.appendChild(pLeft);
    sc.appendChild(prof);

    addSep(sc);
    addRow(sc, '⭐', t('pref'), myData.isPremium ? 'Активно' : '0$', renderPremPrefs);
    addSep(sc);
    addRow(sc, '👤', t('acc'), null, renderAccount);
    addRow(sc, '🔔', t('notif'), null, renderNotifications);
    addRow(sc, '🔒', t('priv'), null, renderPrivacy);
    addRow(sc, '💬', t('chatSet'), null, renderThemes);
    addRow(sc, '📁', t('folders'), null, renderFolders);
    addRow(sc, '⚙️', t('adv'), null, renderAdvanced);
    addRow(sc, '🎙️', t('media'), null, renderDevicesMedia);
    addRow(sc, '🔋', t('battery'), null, renderBattery);
    addRow(sc, '🌐', t('lang'), curLangObj.native, renderLanguages);

    addSep(sc);
    addToggleRow(sc, '👁️', t('scale'), 'sk-def-scale', true, () => { applyThemeState(); renderHome(); });
    const rngPad = document.createElement('div');
    rngPad.className = 'sm-pad'; rngPad.style.opacity = defSc ? '0.45' : '1';
    const rngRow = document.createElement('div');
    rngRow.style.cssText = 'display:flex;align-items:center;gap:12px;';
    const rng = document.createElement('input');
    rng.type = 'range'; rng.min = '80'; rng.max = '125'; rng.step = '5';
    rng.value = scaleVal; rng.disabled = defSc; rng.style.flex = '1';
    const lbl = document.createElement('b'); lbl.style.fontSize = '13px'; lbl.textContent = scaleVal + '%';
    rng.oninput = () => { lbl.textContent = rng.value + '%'; localStorage.setItem('sk-scale', rng.value); applyThemeState(); };
    rngRow.append(rng, lbl); rngPad.appendChild(rngRow); sc.appendChild(rngPad);

    addSep(sc);
    addRow(sc, '🌟', t('stars'), String(myData.stars || 0), renderStars);
    addRow(sc, '🏪', t('biz'), null, renderBusiness);
    addRow(sc, '🎁', t('gift'), null, renderGift);

    addSep(sc);
    const openChat = (id) => { modal.style.display = 'none'; document.querySelector('[data-chat="' + id + '"]')?.click(); };
    addRow(sc, '❓', t('faq'), null, () => openChat('sakura_ai'));
    addRow(sc, '💬', t('ask'), null, () => openChat('sakura_bot'));
    addRow(sc, '🚪', 'Выйти из аккаунта', null, () => {
      localStorage.removeItem('sk_logged_in');
      authMod.signOut(auth);
    });
  }
  function renderPrivacy() {
    const sc = setScreen(t('priv'), renderHome);
    const hasPasscode = Boolean(localStorage.getItem('sk-passcode'));
    const blockedCnt = Object.keys(myData.blockedUsers || {}).length;
    const devCnt = Object.keys(myData.devices || {}).length || 1;
    const ttlMap = { '0': 'Выкл', '24h': '24 часа', '7d': '7 дней', '30d': '30 дней' };

    addSec(sc, 'Безопасность');
    addRow(sc, '🔑', 'Облачный пароль (2FA)', myData.cloudPassword ? 'Вкл' : 'Выкл', renderCloudPassEditor);
    addRow(sc, '🔒', 'Код-пароль (блокировка экрана)', hasPasscode ? 'Вкл' : 'Выкл', renderPasscodeEditor);
    addRow(sc, '⏱️', 'Автоудаление сообщений', ttlMap[myData.autoDelete || '0'] || 'Выкл', async () => {
      const ord = ['0', '24h', '7d', '30d'];
      const next = ord[(ord.indexOf(myData.autoDelete || '0') + 1) % ord.length];
      await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { autoDelete: next });
      renderPrivacy();
    });
    addRow(sc, '🚫', 'Чёрный список', String(blockedCnt), renderBlockedList);
    addRow(sc, '💻', 'Активные сеансы', String(devCnt), renderDevicesList);

    addSep(sc);
    addSec(sc, 'Конфиденциальность');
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

  function renderCloudPassEditor() {
    const sc = setScreen('Облачный пароль (2FA)', renderPrivacy);
    const pad = document.createElement('div'); pad.className = 'sm-pad';
    pad.innerHTML = '<p class="sm-sub">Дополнительный пароль будет запрашиваться при каждом входе в аккаунт с любого устройства.</p>';
    const pInp = document.createElement('input'); pInp.type = 'password'; pInp.placeholder = 'Новый пароль (от 4 символов)';
    const hInp = document.createElement('input'); hInp.type = 'text'; hInp.placeholder = 'Подсказка (необязательно)'; hInp.value = myData.cloudHint || '';
    const saveBtn = document.createElement('button'); saveBtn.className = 'btn-primary';
    saveBtn.textContent = myData.cloudPassword ? 'Обновить пароль' : 'Включить облачный пароль';
    saveBtn.onclick = async () => {
      if (pInp.value.trim().length < 4) return alert('Пароль должен быть от 4 символов');
      await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { cloudPassword: pInp.value.trim(), cloudHint: hInp.value.trim() });
      sessionStorage.setItem('sk_2fa_passed_' + user.uid, '1');
      alert('✅ Облачный пароль установлен!');
      renderPrivacy();
    };
    pad.append(pInp, hInp, saveBtn);
    if (myData.cloudPassword) {
      const offBtn = document.createElement('button'); offBtn.className = 'btn-danger'; offBtn.textContent = 'Отключить облачный пароль';
      offBtn.onclick = async () => {
        await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { cloudPassword: null, cloudHint: null });
        alert('Облачный пароль отключён');
        renderPrivacy();
      };
      pad.appendChild(offBtn);
    }
    sc.appendChild(pad);
  }

  function renderPasscodeEditor() {
    const sc = setScreen('Код-пароль', renderPrivacy);
    const pad = document.createElement('div'); pad.className = 'sm-pad';
    const curPin = localStorage.getItem('sk-passcode');
    const pinInp = document.createElement('input'); pinInp.type = 'password'; pinInp.maxLength = 6;
    pinInp.placeholder = 'PIN-код (4–6 цифр)';
    pinInp.style.cssText = 'text-align:center;font-size:20px;letter-spacing:6px;';
    const setBtn = document.createElement('button'); setBtn.className = 'btn-primary';
    setBtn.textContent = curPin ? 'Изменить код-пароль' : 'Включить код-пароль';
    setBtn.onclick = () => {
      if (!/^\d{4,6}$/.test(pinInp.value)) return alert('Введите от 4 до 6 цифр');
      localStorage.setItem('sk-passcode', pinInp.value);
      resetIdleTimer();
      alert('✅ Код-пароль включён!');
      renderPrivacy();
    };
    pad.append(pinInp, setBtn);
    if (curPin) {
      const lockNow = document.createElement('button'); lockNow.className = 'btn-secondary'; lockNow.textContent = '🔒 Заблокировать экран сейчас';
      lockNow.onclick = () => { modal.style.display = 'none'; showLockOverlay(); };
      const disBtn = document.createElement('button'); disBtn.className = 'btn-danger'; disBtn.textContent = 'Отключить код-пароль';
      disBtn.onclick = () => { localStorage.removeItem('sk-passcode'); renderPrivacy(); };
      pad.append(lockNow, disBtn);
    }
    sc.appendChild(pad);
  }

  function renderBlockedList() {
    const sc = setScreen('Чёрный список', renderPrivacy);
    const pad = document.createElement('div'); pad.className = 'sm-pad';
    const inp = document.createElement('input'); inp.placeholder = 'Заблокировать по @username';
    const btn = document.createElement('button'); btn.className = 'btn-secondary'; btn.textContent = 'Заблокировать';
    btn.onclick = async () => {
      const u = inp.value.trim().replace(/^@+/, '').toLowerCase();
      if (!u) return;
      await dbMod.set(dbMod.ref(db, 'users/' + user.uid + '/blockedUsers/' + u), true);
      renderBlockedList();
    };
    pad.append(inp, btn); sc.appendChild(pad);
    Object.keys(myData.blockedUsers || {}).forEach(u => {
      addRow(sc, '🚫', '@' + u, 'Разблокировать', async () => {
        await dbMod.remove(dbMod.ref(db, 'users/' + user.uid + '/blockedUsers/' + u));
        renderBlockedList();
      });
    });
  }

  function renderDevicesList() {
    const sc = setScreen('Активные сеансы', renderPrivacy);
    const devs = Object.values(myData.devices || {});
    if (!devs.length) addRow(sc, '💻', 'Текущее устройство', 'В сети', null);
    devs.forEach(d => {
      addRow(sc, '💻', d.name || 'Устройство', d.lastActive || 'Активен', async () => {
        if (d.id && d.id !== localStorage.getItem('sakura_device_id')) {
          await dbMod.remove(dbMod.ref(db, 'users/' + user.uid + '/devices/' + d.id));
          renderDevicesList();
        }
      });
    });
  }
  function renderLanguages() {
    const sc = setScreen(t('lang'), renderHome);
    const cur = getLangCode();
    LANGUAGES.forEach(l => {
      addRow(sc, l.code === cur ? '✅' : '🌐', l.native + ' (' + l.name + ')', l.code.toUpperCase(), () => {
        localStorage.setItem('sk-lang-code', l.code);
        applyTranslations();
        renderLanguages();
      });
    });
  }

  function renderNotifications() {
    const sc = setScreen(t('notif'), renderHome);
    addToggleRow(sc, '🔊', 'Звук сообщений', 'sk-sound', true, (v) => { if (v) playDing(); });
    addToggleRow(sc, '🔔', 'Всплывающие уведомления', 'sk-toasts', true);
    addToggleRow(sc, '📳', 'Вибрация на телефоне', 'sk-vibe', true);
    const pad = document.createElement('div'); pad.className = 'sm-pad';
    const btn = document.createElement('button'); btn.className = 'btn-secondary';
    btn.textContent = '🎵 Проверить звук уведомления'; btn.onclick = playDing;
    pad.appendChild(btn); sc.appendChild(pad);
  }

  function renderFolders() {
    const sc = setScreen(t('folders'), renderHome);
    addToggleRow(sc, '📂', 'Показывать панель папок над чатами', 'sk-show-folders', true, (v) => {
      const bar = document.querySelector('.folder-tabs');
      if (bar) bar.style.display = v ? 'flex' : 'none';
    });
    addRow(sc, '💬', 'Все чаты', 'Активно', null);
    addRow(sc, '👤', 'Личные переписки', 'Активно', null);
    addRow(sc, '👥', 'Группы и сообщества', 'Активно', null);
    addRow(sc, '📢', 'Каналы', 'Активно', null);
  }

  function renderAdvanced() {
    const sc = setScreen(t('adv'), renderHome);
    addToggleRow(sc, '↵', 'Отправка сообщения по Enter', 'sk-enter-send', true);
    addToggleRow(sc, '🖼️', 'Автозагрузка изображений', 'sk-auto-img', true);
    const pad = document.createElement('div'); pad.className = 'sm-pad';
    const clr = document.createElement('button'); clr.className = 'btn-danger';
    clr.textContent = '🧹 Очистить локальный кэш и перезагрузить';
    clr.onclick = async () => {
      if ('caches' in window) { const keys = await caches.keys(); await Promise.all(keys.map(k => caches.delete(k))); }
      location.reload();
    };
    pad.appendChild(clr); sc.appendChild(pad);
  }

  async function renderDevicesMedia() {
    const sc = setScreen(t('media'), renderHome);
    const pad = document.createElement('div'); pad.className = 'sm-pad';
    pad.innerHTML = '<div class="sm-sub">Проверка микрофонов и камер...</div>';
    sc.appendChild(pad);
    try {
      const devs = await navigator.mediaDevices.enumerateDevices();
      pad.innerHTML = '';
      addRow(sc, '🎤', 'Микрофоны', devs.filter(d => d.kind === 'audioinput').length + ' найдено', null);
      addRow(sc, '📷', 'Камеры', devs.filter(d => d.kind === 'videoinput').length + ' найдено', null);
      const testBtn = document.createElement('button'); testBtn.className = 'btn-secondary';
      testBtn.textContent = '🔊 Проверить динамики'; testBtn.onclick = playDing;
      pad.appendChild(testBtn);
    } catch { pad.innerHTML = '<div class="sm-sub">Нет доступа к списку устройств.</div>'; }
  }

  function renderBattery() {
    const sc = setScreen(t('battery'), renderHome);
    addToggleRow(sc, '🔋', 'Режим энергосбережения (откл. живой фон)', 'sk-power-save', false, applyThemeState);
    addToggleRow(sc, '✨', 'Плавные анимации интерфейса', 'sk-anims', true);
  }

  function renderStars() {
    const sc = setScreen(t('stars'), renderHome);
    const pad = document.createElement('div'); pad.className = 'sm-pad';
    pad.innerHTML = '<div class="premium-card"><h4>🌟 Баланс: ' + (myData.stars || 0) + ' Звёзд Сакуры</h4><p>Ежедневный бонус для отправки подарков друзьям.</p></div>';
    const claim = document.createElement('button'); claim.className = 'btn-primary';
    claim.textContent = '🎁 Забрать +10 бесплатных Звёзд';
    claim.onclick = async () => { await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { stars: (myData.stars || 0) + 10 }); renderStars(); };
    pad.appendChild(claim); sc.appendChild(pad);
  }

  function renderBusiness() {
    const sc = setScreen(t('biz'), renderHome);
    const pad = document.createElement('div'); pad.className = 'sm-pad';
    const lbl = document.createElement('label'); lbl.textContent = 'Автоответчик (приветствие в ЛС)';
    const inp = document.createElement('input'); inp.type = 'text'; inp.value = myData.bizGreeting || '';
    const btn = document.createElement('button'); btn.className = 'btn-primary'; btn.textContent = t('save');
    btn.onclick = async () => { await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { bizGreeting: inp.value.trim() }); alert('✅ Сохранено!'); };
    pad.append(lbl, inp, btn); sc.appendChild(pad);
  }

  function renderGift() {
    const sc = setScreen(t('gift'), renderHome);
    const pad = document.createElement('div'); pad.className = 'sm-pad';
    const btn = document.createElement('button'); btn.className = 'btn-primary';
    btn.textContent = '🌸 Отправить подарок в Общий чат';
    btn.onclick = async () => {
      await dbMod.push(dbMod.ref(db, 'messages'), {
        sender: myData.name || 'Участник', uid: user.uid,
        text: '🎁 Отправил(а) праздничный подарок 🌸 Ветка цветущей сакуры!',
        time: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
      });
      modal.style.display = 'none';
    };
    pad.appendChild(btn); sc.appendChild(pad);
  }

  function renderThemes() {
    const sc = setScreen(t('chatSet'), renderHome);
    const mode = localStorage.getItem('sk-theme-mode') || 'night';
    const accent = localStorage.getItem('sk-accent') || '#5288c1';
    const nameCol = myData.nameColor || '#e75480';
    const autoN = localStorage.getItem('sk-auto-night') || 'off';
    const autoTxt = { off: 'Выкл', schedule: 'По расписанию', system: 'Системный' };

    const grid = document.createElement('div'); grid.className = 'sm-themes';
    [
      { id: 'classic', name: 'Классика', bg: 'linear-gradient(135deg,#b8df9e,#8ec47e)', b1: '#fff', b2: '#effdde', wp: 'classic-garden' },
      { id: 'day', name: 'День', bg: 'linear-gradient(135deg,#8ec5fc,#e0c3fc)', b1: '#fff', b2: '#5288c1', wp: 'classic-day' },
      { id: 'sakura-night', name: 'Сакура', bg: 'linear-gradient(135deg,#2b193d,#4a154b)', b1: '#38224e', b2: '#e75480', wp: 'night-sakura' },
      { id: 'night', name: 'Ночь', bg: '#17212b', b1: '#242f3d', b2: '#3b526b', wp: 'classic-night' }
    ].forEach(th => {
      const card = document.createElement('div');
      card.className = 'sm-tcard' + (mode === th.id ? ' active' : '');
      card.innerHTML = '<div class="sm-tbox" style="background:' + th.bg + ';"><div class="sm-b1" style="background:' + th.b1 + ';"></div><div class="sm-b2" style="background:' + th.b2 + ';"></div><div class="sm-rad"></div></div><span>' + th.name + '</span>';
      card.onclick = () => { localStorage.setItem('sk-theme-mode', th.id); localStorage.removeItem('sk-custom-wp'); applyWallpaper(th.wp); applyThemeState(); renderThemes(); };
      grid.appendChild(card);
    });
    sc.appendChild(grid);

    const dotsBar = document.createElement('div'); dotsBar.className = 'sm-dots';
    ACCENTS.forEach(c => {
      const d = document.createElement('div'); d.className = 'sm-dot' + (c === accent ? ' active' : ''); d.style.background = c;
      d.onclick = () => { localStorage.setItem('sk-accent', c); applyThemeState(); renderThemes(); };
      dotsBar.appendChild(d);
    });
    sc.appendChild(dotsBar);

    addSep(sc);
    const ncolRow = addRow(sc, '🎨', 'Цвет вашего имени', null, async () => {
      const next = NAME_COLS[(NAME_COLS.indexOf(nameCol) + 1) % NAME_COLS.length];
      await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { nameColor: next }); renderThemes();
    });
    const pill = document.createElement('span');
    pill.style.cssText = 'background:' + nameCol + '25;color:' + nameCol + ';padding:3px 10px;border-radius:8px;font-weight:700;font-size:12px;';
    pill.textContent = myData.name || 'Имя'; ncolRow.appendChild(pill);

    addRow(sc, '🌙', 'Авто-ночной режим', autoTxt[autoN], () => {
      const ord = ['off', 'schedule', 'system'];
      localStorage.setItem('sk-auto-night', ord[(ord.indexOf(autoN) + 1) % ord.length]); applyThemeState(); renderThemes();
    });

    const curWp = WALLPAPERS.find(w => w.id === (localStorage.getItem('chat-wp') || 'sakura-live')) || WALLPAPERS[0];
    const customWp = localStorage.getItem('sk-custom-wp');
    const wpRow = document.createElement('div'); wpRow.className = 'sm-wp-row';
    const thumb = document.createElement('div'); thumb.className = 'sm-wp-thumb';
    if (customWp) thumb.style.backgroundImage = 'url(' + customWp + ')'; else thumb.style.background = curWp.bg;

    const links = document.createElement('div'); links.style.cssText = 'display:flex;flex-direction:column;gap:8px;';
    const bGal = document.createElement('button'); bGal.className = 'sm-link'; bGal.textContent = 'Выбрать из галереи (20 фонов)';
    const bFile = document.createElement('button'); bFile.className = 'sm-link'; bFile.textContent = 'Выбрать из файла';
    const finp = document.createElement('input'); finp.type = 'file'; finp.accept = 'image/*'; finp.style.display = 'none';
    bFile.onclick = () => finp.click();
    finp.onchange = (e) => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader(); r.onload = (ev) => { localStorage.setItem('sk-custom-wp', ev.target.result); applyThemeState(); renderThemes(); }; r.readAsDataURL(f);
    };
    links.append(bGal, bFile, finp); wpRow.append(thumb, links); sc.appendChild(wpRow);

    const galBox = document.createElement('div'); galBox.className = 'sm-pad'; galBox.style.display = 'none';
    const galGrid = document.createElement('div'); galGrid.className = 'wp-grid';
    WALLPAPERS.forEach(w => {
      const tile = document.createElement('div');
      tile.className = 'wp-tile';
      tile.style.background = w.bg;
      tile.textContent = w.name;
      tile.onclick = () => {
        localStorage.removeItem('sk-custom-wp');
        applyWallpaper(w.id);
        renderThemes();
      };
      galGrid.appendChild(tile);
    });
    galBox.appendChild(galGrid);
    sc.appendChild(galBox);
    bGal.onclick = () => {
      galBox.style.display = galBox.style.display === 'none' ? 'flex' : 'none';
    };
  }

  function renderAccount() {
    const sc = setScreen(t('acc'), renderHome);
    const pad = document.createElement('div');
    pad.className = 'sm-pad';
    const avaBtn = document.createElement('button');
    avaBtn.type = 'button';
    avaBtn.className = 'btn-secondary';
    avaBtn.textContent = '📷 Сменить фото профиля';
    const fileInp = document.createElement('input');
    fileInp.type = 'file';
    fileInp.accept = 'image/*';
    fileInp.style.display = 'none';
    avaBtn.onclick = () => fileInp.click();

    fileInp.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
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
      r.readAsDataURL(file);
    };

    const addField = (label, val) => {
      const l = document.createElement('label');
      l.textContent = label;
      const i = document.createElement('input');
      i.value = val || '';
      pad.append(l, i);
      return i;
    };

    pad.append(avaBtn, fileInp);
    const iUser = addField('@username *', myData.username);
    const iNick = addField('Никнейм (если пусто — @username)', myData.name);
    const iFull = addField('Имя и фамилия (необязательно)', myData.fullName);
    const iBio = addField('О себе', myData.bio);
    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'btn-primary';
    saveBtn.textContent = t('save');

    saveBtn.onclick = async () => {
      const username = iUser.value.trim().replace(/^@+/, '').toLowerCase();
      if (!/^[a-z0-9_]{3,20}$/.test(username)) return alert('Неверный @username');
      const uSnap = await dbMod.get(dbMod.ref(db, 'usernames/' + username));
      if (uSnap.exists() && uSnap.val() !== user.uid) return alert('Юзернейм @' + username + ' уже занят!');
      if (myData.username && myData.username !== username) await dbMod.remove(dbMod.ref(db, 'usernames/' + myData.username));
      await dbMod.set(dbMod.ref(db, 'usernames/' + username), user.uid);
      await dbMod.update(dbMod.ref(db, 'users/' + user.uid), {
        name: iNick.value.trim() || username,
        username,
        fullName: iFull.value.trim(),
        bio: iBio.value.trim()
      });
      alert('✅ Сохранено!');
      renderHome();
    };
    pad.appendChild(saveBtn);
    sc.appendChild(pad);
  }

  function renderPremPrefs() {
    const sc = setScreen(t('pref'), renderHome);
    const pad = document.createElement('div');
    pad.className = 'sm-pad';
    const card = document.createElement('div');
    card.className = 'premium-card';
    card.innerHTML = '<h4>⭐ Sakura Premium — $0.00</h4><p>Звёздочка возле имени, режим призрака, секунды во времени и компактные чаты.</p>';
    const buyBtn = document.createElement('button');
    buyBtn.type = 'button';
    buyBtn.className = 'btn-premium';
    buyBtn.textContent = myData.isPremium ? '✅ Подписка активна' : 'Активировать бесплатно (0$)';
    buyBtn.onclick = async () => {
      await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { isPremium: true });
      renderPremPrefs();
    };
    card.appendChild(buyBtn);
    pad.appendChild(card);
    sc.appendChild(pad);
    addToggleRow(sc, '👻', 'Режим призрака', 'prem-ghost', false);
    addToggleRow(sc, '⏱️', 'Секунды во времени', 'prem-seconds', false);
    addToggleRow(sc, '📑', 'Компактные чаты', 'prem-compact', false, (v) => document.body.classList.toggle('compact-chats', v));
  }
});
