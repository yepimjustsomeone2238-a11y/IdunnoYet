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

// Подключаем extra.css автоматически
const extraLink = document.createElement('link');
extraLink.rel = 'stylesheet';
extraLink.href = 'extra.css';
document.head.appendChild(extraLink);

// Форматирование времени захода ("в сети" или "был(а) в сети в 16:20")
function formatLastSeen(u) {
  if (!u || u.hideOnline) return 'был(а) недавно';
  if (u.online === true) return 'в сети 🟢';
  if (typeof u.online === 'number') {
    const d = new Date(u.online);
    const time = d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    const isToday = d.toDateString() === new Date().toDateString();
    return isToday ? `был(а) в сети сегодня в ${time}` : `был(а) в сети ${d.toLocaleDateString('ru-RU')} в ${time}`;
  }
  return 'был(а) недавно';
}

// Сжатие фото аватарки в DataURL (180x180)
function compressAvatar(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 180; canvas.height = 180;
        const ctx = canvas.getContext('2d');
        const min = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - min) / 2, (img.height - min) / 2, min, min, 0, 0, 180, 180);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

// Установка PWA на телефон и ПК
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; });

// Применение выбранного семейства шрифтов
function applyFontFamily(family) {
  localStorage.setItem('chat-font-family', family);
  document.body.style.fontFamily = family;
  document.querySelectorAll('input, button, select').forEach(el => el.style.fontFamily = family);
}
const savedFamily = localStorage.getItem('chat-font-family');
if (savedFamily) applyFontFamily(savedFamily);

authMod.onAuthStateChanged(auth, (user) => {
  if (!user || !window.location.pathname.includes('p1.html')) return;

  let usersMap = {};
  const userRef = dbMod.ref(db, 'users/' + user.uid);

  // Обновляем статус "в сети" при отправке любого сообщения
  const sendBtn = document.getElementById('send-btn');
  const msgInput = document.getElementById('msg-input');
  const markActiveNow = () => dbMod.update(userRef, { online: true, lastAction: Date.now() });
  if (sendBtn) sendBtn.addEventListener('click', markActiveNow, true);
  if (msgInput) msgInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') markActiveNow(); }, true);

  // Слушаем пользователей для отрисовки аватарок и статусов захода
  dbMod.onValue(dbMod.ref(db, 'users'), (snap) => {
    usersMap = snap.val() || {};
    document.querySelectorAll('.user-contact').forEach(item => {
      const chatId = item.dataset.chat || '';
      const peerUid = chatId.split('_').find(id => id !== user.uid);
      const u = usersMap[peerUid];
      if (!u) return;
      const av = item.querySelector('.avatar');
      if (av && u.avatar) av.innerHTML = `<img src="${u.avatar}" alt="ava">`;
      const sub = item.querySelector('.chat-sub');
      if (sub) sub.textContent = `${u.username ? '@' + u.username + ' • ' : ''}${formatLastSeen(u)}`;
    });
  });

  // Расширяем карточку профиля: показ фото аватарки (и открытие на весь экран) + время захода
  const userModal = document.getElementById('user-modal');
  if (userModal) {
    const lastSeenRow = document.createElement('p');
    lastSeenRow.id = 'view-last-seen';
    lastSeenRow.className = 'small-info';
    userModal.querySelector('.profile-banner').after(lastSeenRow);

    const obs = new MutationObserver(() => {
      if (userModal.style.display === 'flex') {
        const uText = document.getElementById('view-username').textContent.replace('@', '');
        const found = Object.values(usersMap).find(u => u.username === uText || u.name === document.getElementById('view-name').textContent.replace(' ⭐', ''));
        const avEl = document.getElementById('view-avatar');
        if (found && found.avatar) {
          avEl.innerHTML = `<img src="${found.avatar}" alt="ava">`;
          avEl.onclick = () => openFullPhoto(found.avatar);
        } else {
          avEl.onclick = null;
        }
        lastSeenRow.textContent = 'Статус: ' + formatLastSeen(found);
      }
    });
    obs.observe(userModal, { attributes: true, attributeFilter: ['style'] });
  }

  function openFullPhoto(src) {
    const viewer = document.createElement('div');
    viewer.className = 'photo-viewer';
    viewer.innerHTML = `<img src="${src}"><p style="color:white;margin-top:12px;font-size:13px;">Нажмите в любое место, чтобы закрыть</p>`;
    viewer.onclick = () => viewer.remove();
    document.body.appendChild(viewer);
  }

  // Делаем команды вида /help, /start кликабельными синими ссылками и добавляем приветствие бота
  const messagesDiv = document.getElementById('messages');
  if (messagesDiv) {
    const msgObs = new MutationObserver(() => {
      messagesDiv.querySelectorAll('.msg').forEach(msgEl => {
        if (msgEl.dataset.cmdParsed) return;
        msgEl.dataset.cmdParsed = '1';
        const bodyDiv = msgEl.lastElementChild;
        if (bodyDiv && bodyDiv.innerHTML.includes('/')) {
          bodyDiv.innerHTML = bodyDiv.innerHTML.replace(/(\/[a-zA-Z0-9_]+)/g, '<span class="bot-cmd">$1</span>');
          bodyDiv.querySelectorAll('.bot-cmd').forEach(cmd => {
            cmd.onclick = () => {
              msgInput.value = cmd.textContent;
              sendBtn.click();
            };
          });
        }
      });

      // Если открыт пустой чат с Sakura AI — показываем подсказку с синей командой /help
      const title = document.getElementById('current-chat-title')?.textContent || '';
      if (title.includes('Sakura AI') && messagesDiv.children.length === 0) {
        const welcome = document.createElement('div');
        welcome.className = 'msg';
        welcome.innerHTML = `<div class="msg-top"><b>✨ Sakura AI</b></div><div>Привет! Я помощник пространства <b>Sakura Chat</b> 🌸<br>Нажмите <span class="bot-cmd">/help</span>, чтобы узнать обо всех функциях приложения.</div>`;
        welcome.querySelector('.bot-cmd').onclick = () => { msgInput.value = '/help'; sendBtn.click(); };
        messagesDiv.appendChild(welcome);
      }
    });
    msgObs.observe(messagesDiv, { childList: true });
  }

  // Добавляем в Настройки: загрузку аватарки, выбор шрифта, статус захода и установку на телефон
  const secProfile = document.getElementById('sec-profile');
  if (secProfile && !document.getElementById('ava-upload-box')) {
    const avaBox = document.createElement('div');
    avaBox.id = 'ava-upload-box';
    avaBox.className = 'col-gap';
    avaBox.innerHTML = `
      <label>Фото профиля (аватарка)</label>
      <input type="file" id="set-avatar-file" accept="image/*">
      <p id="my-last-seen-info" class="small-info"></p>`;
    secProfile.prepend(avaBox);

    document.getElementById('set-avatar-file').onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const dataUrl = await compressAvatar(file);
      await dbMod.update(userRef, { avatar: dataUrl });
      document.getElementById('nav-avatar').innerHTML = `<img src="${dataUrl}">`;
      alert('Фото профиля обновлено!');
    };
  }

  const secApp = document.getElementById('sec-appearance');
  if (secApp && !document.getElementById('font-family-box')) {
    const fontBox = document.createElement('div');
    fontBox.id = 'font-family-box';
    fontBox.className = 'col-gap';
    fontBox.innerHTML = `
      <label>Стиль шрифта</label>
      <select id="set-font-family">
        <option value="'Segoe UI', Roboto, sans-serif">Классический (Без засечек)</option>
        <option value="'Comic Sans MS', 'Chalkboard SE', cursive">Округлый мягкий</option>
        <option value="'Georgia', serif">Элегантный книжный</option>
        <option value="'Consolas', monospace">Печатная машинка (Моно)</option>
      </select>`;
    secApp.appendChild(fontBox);

    const fSel = document.getElementById('set-font-family');
    fSel.value = savedFamily || "'Segoe UI', Roboto, sans-serif";
    fSel.onchange = () => applyFontFamily(fSel.value);
  }

  const secSecurity = document.getElementById('sec-security');
  if (secSecurity && !document.getElementById('install-app-card')) {
    const inst = document.createElement('div');
    inst.id = 'install-app-card';
    inst.className = 'install-box';
    inst.innerHTML = `
      <b>📲 Установить Sakura Chat на телефон или ПК</b>
      <span style="font-size:12px;">Работает как отдельное приложение с иконкой сакуры на рабочем столе.</span>
      <button id="trigger-install-btn" class="btn-install">Скачать / Установить приложение</button>`;
    secSecurity.appendChild(inst);

    document.getElementById('trigger-install-btn').onclick = async () => {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt = null;
      } else {
        alert('Чтобы установить на телефон:\n• Android (Chrome): нажмите ⋮ справа вверху -> «Установить приложение».\n• iPhone (Safari): нажмите «Поделиться» (квадрат со стрелкой) -> «На экран Домой».');
      }
    };
  }

  // Обновляем статус захода при открытии настроек
  document.getElementById('open-settings')?.addEventListener('click', () => {
    const me = usersMap[user.uid];
    if (me && me.avatar) document.getElementById('nav-avatar').innerHTML = `<img src="${me.avatar}">`;
    const info = document.getElementById('my-last-seen-info');
    if (info) info.textContent = 'Ваш текущий статус: ' + formatLastSeen(me);
  });
});
