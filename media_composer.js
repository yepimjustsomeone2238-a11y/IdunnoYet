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
link.rel = 'stylesheet'; link.href = 'media_composer.css';
document.head.appendChild(link);

const SVG = {
  clip: '<svg viewBox="0 0 24 24"><path d="M16.5 6v11.5c0 2.21-1.79 4-4 4s-4-1.79-4-4V5a2.5 2.5 0 0 1 5 0v10.5c0 .55-.45 1-1 1s-1-.45-1-1V6H10v9.5a2.5 2.5 0 0 0 5 0V5c0-2.21-1.79-4-4-4S7 2.79 7 5v12.5c0 3.04 2.46 5.5 5.5 5.5s5.5-2.46 5.5-5.5V6h-1.5z"/></svg>',
  smile: '<svg viewBox="0 0 24 24"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z"/></svg>',
  mic: '<svg viewBox="0 0 24 24"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.91-3c-.49 0-.9.36-.98.85C16.52 14.2 14.47 16 12 16s-4.52-1.8-4.93-4.15a.998.998 0 0 0-.98-.85c-.61 0-1.09.54-1 1.14.49 3 2.89 5.35 5.91 5.78V20c0 .55.45 1 1 1s1-.45 1-1v-2.08a6.993 6.993 0 0 0 5.91-5.78c.1-.6-.39-1.14-1-1.14z"/></svg>',
  send: '<svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>'
};

const EMOJIS = [
  '🌸','🌺','❤️','💕','✨','🔥','😂','🥹','🥰','😍','😎','🥳','😭','😱',
  '🤔','😴','🤗','🫡','🙏','👍','👎','👏','🙌','🤝','✌️','🤞','🫶','🎉',
  '🎁','🎂','🍓','🍵','🌙','⭐','🌈','🦋','🐱','🐶','🦊','🐼','🎵','💎'
];

const GIFS = [
  'https://giphy.com',
  'https://giphy.com',
  'https://giphy.com',
  'https://giphy.com',
  'https://giphy.com',
  'https://giphy.com',
  'https://giphy.com',
  'https://giphy.com'
];

function getActivePath(uid) {
  const act = document.querySelector('.chat-item.active');
  const id = act ? act.dataset.chat : 'global';
  if (id === 'saved') return 'saved_messages/' + uid;
  if (id === 'sakura_bot') return 'system_bot/' + uid;
  if (id === 'sakura_ai') return 'ai_chats/' + uid;
  if (id === 'global') return 'messages';
  if (id.startsWith('grp_')) return 'group_messages/' + id.replace('grp_', '');
  return 'private_chats/' + id;
}
authMod.onAuthStateChanged(auth, (user) => {
  if (!user || !window.location.pathname.includes('p1.html')) return;

  let myName = user.displayName || 'Участник';
  dbMod.onValue(dbMod.ref(db, 'users/' + user.uid + '/name'), (s) => { if (s.exists()) myName = s.val(); });

  const inputBar = document.getElementById('input-bar');
  const msgInput = document.getElementById('msg-input');
  const oldSend = document.getElementById('send-btn');
  if (!inputBar || !msgInput || !oldSend) return;

  // Удаляем старые кнопки, если они оставались от прошлых скриптов
  document.getElementById('btn-attach-media')?.remove();
  document.getElementById('btn-emoji-picker')?.remove();

  const sendBtn = oldSend.cloneNode(true);
  oldSend.parentNode.replaceChild(sendBtn, oldSend);
  sendBtn.innerHTML = SVG.mic;
  sendBtn.dataset.mode = 'mic';

  const clipBtn = document.createElement('button');
  clipBtn.type = 'button'; clipBtn.className = 'mc-icon-btn';
  clipBtn.title = 'Прикрепить фото или файл'; clipBtn.innerHTML = SVG.clip;

  const smileBtn = document.createElement('button');
  smileBtn.type = 'button'; smileBtn.className = 'mc-icon-btn';
  smileBtn.title = 'Эмодзи и GIF'; smileBtn.innerHTML = SVG.smile;

  inputBar.insertBefore(clipBtn, msgInput);
  inputBar.insertBefore(smileBtn, sendBtn);

  const syncSendBtn = () => {
    const hasText = msgInput.value.trim().length > 0;
    sendBtn.innerHTML = hasText ? SVG.send : SVG.mic;
    sendBtn.dataset.mode = hasText ? 'send' : 'mic';
  };
  msgInput.addEventListener('input', syncSendBtn);

  // Отправка текстового сообщения
  const sendText = async () => {
    const text = msgInput.value.trim();
    if (!text) return;
    const now = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    await dbMod.push(dbMod.ref(db, getActivePath(user.uid)), { sender: myName, uid: user.uid, text, time: now });
    msgInput.value = '';
    syncSendBtn();
  };
  msgInput.onkeypress = (e) => { if (e.key === 'Enter') sendText(); };

  // Отправка фото или файла по клику на скрепку
  const fileInp = document.createElement('input');
  fileInp.type = 'file'; fileInp.style.display = 'none';
  document.body.appendChild(fileInp);
  clipBtn.onclick = () => fileInp.click();

  fileInp.onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const now = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

    if (file.type.startsWith('image/')) {
      const r = new FileReader();
      r.onload = (ev) => {
        const img = new Image();
        img.onload = async () => {
          const scale = Math.min(1, 640 / img.width);
          const c = document.createElement('canvas');
          c.width = img.width * scale; c.height = img.height * scale;
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          const html = `<img src="${c.toDataURL('image/jpeg', 0.8)}" class="chat-sent-img" style="max-width:240px;border-radius:12px;cursor:zoom-in;display:block;margin-top:4px;">`;
          await dbMod.push(dbMod.ref(db, getActivePath(user.uid)), { sender: myName, uid: user.uid, text: html, time: now });
        };
        img.src = ev.target.result;
      };
      r.readAsDataURL(file);
    } else {
      const sizeKb = Math.max(1, Math.round(file.size / 1024));
      dbMod.push(dbMod.ref(db, getActivePath(user.uid)), {
        sender: myName, uid: user.uid, text: `📄 Файл: <b>${file.name}</b> (${sizeKb} КБ)`, time: now
      });
    }
    fileInp.value = '';
  };
  // Всплывающая панель Эмодзи и GIF
  const picker = document.createElement('div');
  picker.className = 'mc-picker';
  picker.innerHTML = `<div class="mc-tabs"><button class="mc-tab active" data-t="em">😊 Эмодзи</button><button class="mc-tab" data-t="gif">🎬 GIF</button></div>`;
  const emGrid = document.createElement('div'); emGrid.className = 'mc-grid-emoji';
  const gifGrid = document.createElement('div'); gifGrid.className = 'mc-grid-gif'; gifGrid.style.display = 'none';

  EMOJIS.forEach(em => {
    const cell = document.createElement('div');
    cell.className = 'mc-emoji-cell'; cell.textContent = em;
    cell.onclick = () => { msgInput.value += em; syncSendBtn(); msgInput.focus(); };
    emGrid.appendChild(cell);
  });

  GIFS.forEach(url => {
    const img = document.createElement('img');
    img.className = 'mc-gif-item'; img.src = url;
    img.onclick = async () => {
      picker.style.display = 'none';
      const now = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
      const html = `<img src="${url}" style="max-width:210px;border-radius:12px;display:block;margin-top:4px;">`;
      await dbMod.push(dbMod.ref(db, getActivePath(user.uid)), { sender: myName, uid: user.uid, text: html, time: now });
    };
    gifGrid.appendChild(img);
  });

  picker.append(emGrid, gifGrid);
  document.body.appendChild(picker);

  picker.querySelectorAll('.mc-tab').forEach(tab => {
    tab.onclick = () => {
      picker.querySelectorAll('.mc-tab').forEach(x => x.classList.remove('active'));
      tab.classList.add('active');
      emGrid.style.display = tab.dataset.t === 'em' ? 'grid' : 'none';
      gifGrid.style.display = tab.dataset.t === 'gif' ? 'grid' : 'none';
    };
  });

  smileBtn.onclick = (e) => {
    e.stopPropagation();
    picker.style.display = picker.style.display === 'flex' ? 'none' : 'flex';
  };
  document.addEventListener('click', (e) => { if (!picker.contains(e.target) && e.target !== smileBtn) picker.style.display = 'none'; });

  // Реальная запись голосовых сообщений с микрофона
  let recorder = null, audioChunks = [], recTimer = null, recSec = 0;
  const recBar = document.createElement('div');
  recBar.className = 'mc-rec-bar';
  recBar.innerHTML = `<div style="display:flex;align-items:center;gap:8px;"><span class="mc-rec-dot"></span><span id="mc-rec-time">0:00</span></div><button type="button" id="mc-rec-cancel" class="btn-link" style="color:#ef4444;">Отмена</button>`;
  inputBar.insertBefore(recBar, sendBtn);

  const stopRecording = (shouldSend) => {
    clearInterval(recTimer);
    recBar.style.display = 'none';
    clipBtn.style.display = 'flex';
    msgInput.style.display = 'block';
    smileBtn.style.display = 'flex';
    syncSendBtn();

    if (recorder && recorder.state !== 'inactive') {
      recorder.onstop = async () => {
        recorder.stream.getTracks().forEach(t => t.stop());
        if (!shouldSend || !audioChunks.length) return;
        const blob = new Blob(audioChunks, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = async () => {
          const now = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
          const html = `🎤 Голосовое (${recSec} сек)<br><audio controls src="${reader.result}" class="sk-voice-audio"></audio>`;
          await dbMod.push(dbMod.ref(db, getActivePath(user.uid)), { sender: myName, uid: user.uid, text: html, time: now });
        };
        reader.readAsDataURL(blob);
      };
      recorder.stop();
    }
  };

  recBar.querySelector('#mc-rec-cancel').onclick = () => stopRecording(false);

  sendBtn.onclick = async () => {
    if (recBar.style.display === 'flex') return stopRecording(true);
    if (sendBtn.dataset.mode === 'send') return sendText();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunks = []; recSec = 0;
      recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (ev) => { if (ev.data.size > 0) audioChunks.push(ev.data); };
      recorder.start();

      clipBtn.style.display = 'none'; msgInput.style.display = 'none'; smileBtn.style.display = 'none';
      recBar.style.display = 'flex';
      sendBtn.innerHTML = SVG.send;
      recBar.querySelector('#mc-rec-time').textContent = '0:00';

      recTimer = setInterval(() => {
        recSec++;
        const s = recSec < 10 ? '0' + recSec : recSec;
        recBar.querySelector('#mc-rec-time').textContent = `0:${s}`;
        if (recSec >= 60) stopRecording(true);
      }, 1000);
    } catch {
      alert('Нет доступа к микрофону. Разрешите микрофон в браузере.');
    }
  };
});
// Мобильное переключение между списком чатов и перепиской
const chatHdr = document.querySelector('.chat-header');
if (chatHdr && !document.getElementById('mobile-back-chats')) {
  const backBtn = document.createElement('button');
  backBtn.id = 'mobile-back-chats';
  backBtn.className = 'icon-btn';
  backBtn.textContent = '←';
  backBtn.onclick = () => document.body.classList.remove('mobile-chat-open');
  chatHdr.prepend(backBtn);

  document.getElementById('chat-list')?.addEventListener('click', (e) => {
    if (e.target.closest('.chat-item')) document.body.classList.add('mobile-chat-open');
  });
}
