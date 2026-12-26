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

authMod.onAuthStateChanged(auth, (user) => {
  if (!user || !window.location.pathname.includes('p1.html')) return;

  let myData = {};
  dbMod.onValue(dbMod.ref(db, 'users/' + user.uid), (s) => { myData = s.val() || {}; });

  // Перехватываем открытие раздела "Конфиденциальность и безопасность" (#r-priv)
  document.addEventListener('click', (e) => {
    const row = e.target.closest('#r-priv');
    if (!row) return;
    e.stopImmediatePropagation();
    openFullSecurityScreen();
  }, true);

  function getPanel() {
    return document.querySelector('.sm-panel');
  }

  function buildHeader(title, onBack) {
    const panel = getPanel();
    panel.innerHTML = '';
    const hdr = document.createElement('div');
    hdr.className = 'sm-header';
    const b = document.createElement('button');
    b.className = 'sm-hbtn'; b.textContent = '←'; b.onclick = onBack;
    const t = document.createElement('span');
    t.style.flex = '1'; t.textContent = title;
    const c = document.createElement('button');
    c.className = 'sm-hbtn'; c.textContent = '✕';
    c.onclick = () => { document.getElementById('settings-modal').style.display = 'none'; };
    hdr.append(b, t, c);

    const sc = document.createElement('div');
    sc.className = 'sm-scroll';
    panel.append(hdr, sc);
    return sc;
  }

  function addItem(sc, ico, label, val, onClick) {
    const r = document.createElement('div');
    r.className = 'sm-row';
    r.innerHTML = `<div class="sm-row-l"><span class="sm-ico">${ico}</span><span>${label}</span></div>` +
      (val ? `<span class="sm-val">${val}</span>` : '');
    if (onClick) r.onclick = onClick;
    sc.appendChild(r);
  }

  function addSec(sc, title) {
    const d = document.createElement('div');
    d.className = 'sm-sec'; d.textContent = title;
    sc.appendChild(d);
  }

  function addSep(sc) {
    const d = document.createElement('div');
    d.className = 'sm-sep';
    sc.appendChild(d);
  }

  function backToSettingsHome() {
    document.getElementById('open-settings')?.click();
  }

  function openFullSecurityScreen() {
    const sc = buildHeader('Конфиденциальность и безопасность', backToSettingsHome);
    const hasPasscode = Boolean(localStorage.getItem('sk-passcode'));
    const blockedCnt = Object.keys(myData.blockedUsers || {}).length;
    const devCnt = Object.keys(myData.devices || {}).length || 1;
    const ttlMap = { '0': 'Выкл', '24h': '24 часа', '7d': '7 дней', '30d': '30 дней' };

    addSec(sc, 'Безопасность');
    addItem(sc, '🔑', 'Облачный пароль (2FA)', myData.cloudPassword ? 'Вкл' : 'Выкл', openCloudPassEditor);
    addItem(sc, '🔒', 'Код-пароль (блокировка экрана)', hasPasscode ? 'Вкл' : 'Выкл', openPasscodeEditor);
    addItem(sc, '⏱️', 'Автоудаление сообщений', ttlMap[myData.autoDelete || '0'] || 'Выкл', async () => {
      const ord = ['0', '24h', '7d', '30d'];
      const next = ord[(ord.indexOf(myData.autoDelete || '0') + 1) % ord.length];
      await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { autoDelete: next });
      openFullSecurityScreen();
    });
    addItem(sc, '🚫', 'Чёрный список', String(blockedCnt), openBlockedList);
    addItem(sc, '💻', 'Активные сеансы', String(devCnt), openDevicesList);

    addSep(sc);
    addSec(sc, 'Конфиденциальность');
    addItem(sc, '📱', 'Номер телефона', myData.privPhone === 'all' ? 'Все' : 'Никто', async () => {
      await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { privPhone: myData.privPhone === 'all' ? 'nobody' : 'all' });
      openFullSecurityScreen();
    });
    addItem(sc, '🕒', 'Время захода и «в сети»', myData.hideOnline ? 'Никто' : 'Все', async () => {
      await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { hideOnline: !myData.hideOnline });
      openFullSecurityScreen();
    });
    addItem(sc, '💬', 'Личные сообщения', myData.privDm === 'nobody' ? 'Никто' : 'Все', async () => {
      await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { privDm: myData.privDm === 'nobody' ? 'all' : 'nobody' });
      openFullSecurityScreen();
    });

    addSep(sc);
    addSec(sc, 'Удалить мой аккаунт');
    const delDays = myData.selfDestruct || '6 мес.';
    addItem(sc, '⏳', 'Если я не захожу', delDays, async () => {
      const opts = ['1 мес.', '3 мес.', '6 мес.', '1 год'];
      const next = opts[(opts.indexOf(delDays) + 1) % opts.length];
      await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { selfDestruct: next });
      openFullSecurityScreen();
    });
  }
  // Экран настройки Облачного пароля (2FA) без системных prompt
  function openCloudPassEditor() {
    const sc = buildHeader('Облачный пароль', openFullSecurityScreen);
    const pad = document.createElement('div');
    pad.className = 'sm-pad';
    pad.innerHTML = '<div style="font-size:38px;text-align:center;">🔐</div><p class="sm-sub" style="text-align:center;">Дополнительный пароль будет запрашиваться при каждом входе в аккаунт с любого устройства.</p>';

    const pInp = document.createElement('input');
    pInp.type = 'password'; pInp.placeholder = 'Новый облачный пароль (от 4 символов)';
    const hInp = document.createElement('input');
    hInp.type = 'text'; hInp.placeholder = 'Подсказка для пароля (необязательно)';
    hInp.value = myData.cloudHint || '';

    const saveBtn = document.createElement('button');
    saveBtn.className = 'btn-primary';
    saveBtn.textContent = myData.cloudPassword ? 'Обновить облачный пароль' : 'Включить облачный пароль';
    saveBtn.onclick = async () => {
      if (pInp.value.trim().length < 4) return alert('Пароль должен быть от 4 символов');
      await dbMod.update(dbMod.ref(db, 'users/' + user.uid), {
        cloudPassword: pInp.value.trim(),
        cloudHint: hInp.value.trim()
      });
      sessionStorage.setItem('sk_2fa_passed_' + user.uid, '1');
      alert('✅ Облачный пароль установлен!');
      openFullSecurityScreen();
    };

    pad.append(pInp, hInp, saveBtn);

    if (myData.cloudPassword) {
      const offBtn = document.createElement('button');
      offBtn.className = 'btn-danger';
      offBtn.textContent = 'Отключить облачный пароль';
      offBtn.onclick = async () => {
        await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { cloudPassword: null, cloudHint: null });
        alert('Облачный пароль отключён');
        openFullSecurityScreen();
      };
      pad.appendChild(offBtn);
    }
    sc.appendChild(pad);
  }

  // Экран настройки Код-пароля (блокировка экрана приложения)
  function openPasscodeEditor() {
    const sc = buildHeader('Код-пароль', openFullSecurityScreen);
    const pad = document.createElement('div');
    pad.className = 'sm-pad';
    const curPin = localStorage.getItem('sk-passcode');

    const pinInp = document.createElement('input');
    pinInp.type = 'password'; pinInp.maxLength = 6;
    pinInp.placeholder = 'Придумайте PIN-код (4–6 цифр)';
    pinInp.style.cssText = 'text-align:center;font-size:20px;letter-spacing:6px;';

    const autoSel = document.createElement('select');
    [['0', 'Автоблокировка: Выкл'], ['1', 'Автоблокировка: через 1 мин'], ['5', 'Автоблокировка: через 5 мин'], ['15', 'Автоблокировка: через 15 мин']].forEach(([v, txt]) => {
      const o = document.createElement('option'); o.value = v; o.textContent = txt;
      if ((localStorage.getItem('sk-auto-lock-min') || '0') === v) o.selected = true;
      autoSel.appendChild(o);
    });
    autoSel.onchange = () => { localStorage.setItem('sk-auto-lock-min', autoSel.value); resetIdleTimer(); };

    const setBtn = document.createElement('button');
    setBtn.className = 'btn-primary';
    setBtn.textContent = curPin ? 'Изменить код-пароль' : 'Включить код-пароль';
    setBtn.onclick = () => {
      if (!/^\d{4,6}$/.test(pinInp.value)) return alert('Введите от 4 до 6 цифр');
      localStorage.setItem('sk-passcode', pinInp.value);
      const lockIco = document.getElementById('btn-lock-app');
      if (lockIco) lockIco.textContent = '🔓';
      resetIdleTimer();
      alert('✅ Код-пароль включён! Нажмите замок сверху для блокировки.');
      openFullSecurityScreen();
    };

    pad.append(pinInp, autoSel, setBtn);

    if (curPin) {
      const lockNow = document.createElement('button');
      lockNow.className = 'btn-secondary';
      lockNow.textContent = '🔒 Заблокировать экран сейчас';
      lockNow.onclick = () => { document.getElementById('settings-modal').style.display = 'none'; showLockOverlay(); };

      const disBtn = document.createElement('button');
      disBtn.className = 'btn-danger';
      disBtn.textContent = 'Отключить код-пароль';
      disBtn.onclick = () => {
        localStorage.removeItem('sk-passcode');
        const lockIco = document.getElementById('btn-lock-app');
        if (lockIco) lockIco.textContent = '🔒';
        openFullSecurityScreen();
      };
      pad.append(lockNow, disBtn);
    }
    sc.appendChild(pad);
  }

  function openBlockedList() {
    const sc = buildHeader('Чёрный список', openFullSecurityScreen);
    const pad = document.createElement('div'); pad.className = 'sm-pad';
    const inp = document.createElement('input'); inp.placeholder = 'Заблокировать по @username';
    const btn = document.createElement('button'); btn.className = 'btn-secondary'; btn.textContent = 'Заблокировать';
    btn.onclick = async () => {
      const u = inp.value.trim().replace(/^@+/, '').toLowerCase();
      if (!u) return;
      await dbMod.set(dbMod.ref(db, `users/${user.uid}/blockedUsers/${u}`), true);
      openBlockedList();
    };
    pad.append(inp, btn); sc.appendChild(pad);

    Object.keys(myData.blockedUsers || {}).forEach(u => {
      addItem(sc, '🚫', '@' + u, 'Разблокировать', async () => {
        await dbMod.remove(dbMod.ref(db, `users/${user.uid}/blockedUsers/${u}`));
        openBlockedList();
      });
    });
  }

  function openDevicesList() {
    const sc = buildHeader('Активные сеансы', openFullSecurityScreen);
    const devs = Object.values(myData.devices || {});
    if (!devs.length) addItem(sc, '💻', 'Текущее устройство', 'В сети', null);
    devs.forEach(d => {
      addItem(sc, '💻', d.name, d.lastActive || 'Активен', async () => {
        if (d.id !== localStorage.getItem('sakura_device_id')) {
          await dbMod.remove(dbMod.ref(db, `users/${user.uid}/devices/${d.id}`));
          openDevicesList();
        }
      });
    });
  }
});
