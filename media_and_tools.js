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

const SVG = {
  clip: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M16.5 6v11.5c0 2.21-1.79 4-4 4s-4-1.79-4-4V5a2.5 2.5 0 0 1 5 0v10.5c0 .55-.45 1-1 1s-1-.45-1-1V6H10v9.5a2.5 2.5 0 0 0 5 0V5c0-2.21-1.79-4-4-4S7 2.79 7 5v12.5c0 3.04 2.46 5.5 5.5 5.5s5.5-2.46 5.5-5.5V6h-1.5z"/></svg>',
  smile: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z"/></svg>',
  mic: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.91-3c-.49 0-.9.36-.98.85C16.52 14.2 14.47 16 12 16s-4.52-1.8-4.93-4.15a.998.998 0 0 0-.98-.85c-.61 0-1.09.54-1 1.14.49 3 2.89 5.35 5.91 5.78V20c0 .55.45 1 1 1s1-.45 1-1v-2.08a6.993 6.993 0 0 0 5.91-5.78c.1-.6-.39-1.14-1-1.14z"/></svg>',
  cam: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/></svg>',
  photoCam: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
  send: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>'
};

const EMOJIS = [
  '🌸','🌺','❤️','💕','✨','🔥','😂','🥹','🥰','😍','😎','🥳','😭','😱',
  '🤔','😴','🤗','🫡','🙏','👍','👎','👏','🙌','🤝','✌️','🤞','🫶','🎉',
  '🎁','🎂','🍓','🍵','🌙','⭐','🌈','🦋','🐱','🐶','🦊','🐼','🎵','💎'
];

const GIF_LIST = [
  'https://giphy.com',
  'https://giphy.com',
  'https://giphy.com',
  'https://giphy.com',
  'https://giphy.com',
  'https://giphy.com'
];

const STICKER_LIST = ['🌸', '🦊', '🐱', '🐼', '🦋', '💖', '✨', '🍓', '🍵', '🎉', '👑', '🔥'];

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
  dbMod.onValue(dbMod.ref(db, 'users/' + user.uid + '/name'), (s) => {
    if (s.exists()) myName = s.val();
  });

  const inputBar = document.getElementById('input-bar');
  const msgInput = document.getElementById('msg-input');
  const oldSend = document.getElementById('send-btn');
  if (!inputBar || !msgInput || !oldSend) return;

  ['btn-attach-media', 'btn-emoji-picker', 'btn-video-note', 'btn-snap-cam'].forEach(id => document.getElementById(id)?.remove());
  inputBar.querySelectorAll('.mc-icon-btn').forEach(b => b.remove());

  const sendBtn = oldSend.cloneNode(true);
  oldSend.parentNode.replaceChild(sendBtn, oldSend);
  sendBtn.innerHTML = SVG.mic;
  sendBtn.dataset.mode = 'mic';

  const clipBtn = document.createElement('button');
  clipBtn.id = 'btn-attach-media'; clipBtn.type = 'button'; clipBtn.className = 'mc-icon-btn';
  clipBtn.title = 'Прикрепить фото или файл'; clipBtn.innerHTML = SVG.clip;

  const snapCamBtn = document.createElement('button');
  snapCamBtn.id = 'btn-snap-cam'; snapCamBtn.type = 'button'; snapCamBtn.className = 'mc-icon-btn';
  snapCamBtn.title = 'Сделать фото с камеры'; snapCamBtn.innerHTML = SVG.photoCam;

  const smileBtn = document.createElement('button');
  smileBtn.id = 'btn-emoji-picker'; smileBtn.type = 'button'; smileBtn.className = 'mc-icon-btn';
  smileBtn.title = 'Эмодзи, GIF и Стикеры'; smileBtn.innerHTML = SVG.smile;

  const videoNoteBtn = document.createElement('button');
  videoNoteBtn.id = 'btn-video-note'; videoNoteBtn.type = 'button'; videoNoteBtn.className = 'mc-icon-btn';
  videoNoteBtn.title = 'Записать видеокружочек'; videoNoteBtn.innerHTML = SVG.cam;

  inputBar.insertBefore(clipBtn, msgInput);
  inputBar.insertBefore(snapCamBtn, msgInput);
  inputBar.insertBefore(smileBtn, sendBtn);
  inputBar.insertBefore(videoNoteBtn, sendBtn);
  const syncSendBtn = () => {
    const hasText = msgInput.value.trim().length > 0;
    sendBtn.innerHTML = hasText ? SVG.send : SVG.mic;
    sendBtn.dataset.mode = hasText ? 'send' : 'mic';
    videoNoteBtn.style.display = hasText ? 'none' : 'flex';
  };
  msgInput.addEventListener('input', syncSendBtn);

  const sendText = async () => {
    const text = msgInput.value.trim();
    if (!text) return;
    const now = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    const dateLabel = new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
    await dbMod.push(dbMod.ref(db, getActivePath(user.uid)), {
      sender: myName, uid: user.uid, text, time: now, dateLabel, readBy: { [user.uid]: true }
    });
    window.TG_SOUND?.play('send');
    msgInput.value = '';
    syncSendBtn();
  };

  msgInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && localStorage.getItem('sk-enter-send') !== 'false') {
      e.preventDefault();
      sendText();
    }
    if ((e.ctrlKey || e.metaKey) && document.activeElement === msgInput) {
      const k = e.key.toLowerCase();
      if (k === 'b' || k === 'i' || k === 'u') {
        e.preventDefault();
        const wrap = k === 'b' ? '**' : (k === 'i' ? '*' : '__');
        const s = msgInput.selectionStart, end = msgInput.selectionEnd;
        const sel = msgInput.value.slice(s, end);
        if (sel) {
          msgInput.value = msgInput.value.slice(0, s) + wrap + sel + wrap + msgInput.value.slice(end);
          syncSendBtn();
        }
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      document.getElementById('search-users')?.focus();
    }
    if (e.key === 'Escape') {
      picker.style.display = 'none';
      const sb = document.getElementById('inline-chat-search');
      if (sb) { sb.remove(); document.querySelectorAll('#messages .msg').forEach(m => m.style.display = ''); }
    }
  });

  function openImagePreviewModal(dataUrl) {
    const ov = document.createElement('div');
    ov.className = 'modal'; ov.style.display = 'flex';
    ov.innerHTML = '<div class="modal-card" style="max-width:380px;"><div class="modal-header"><h3>Отправить фото</h3><button type="button" id="mc-img-cls" class="icon-btn">✕</button></div><img src="' + dataUrl + '" style="width:100%;max-height:260px;object-fit:contain;border-radius:12px;background:#0e1621;"><input type="text" id="mc-img-caption" placeholder="Добавить подпись..."><button type="button" id="mc-img-send" class="btn-primary">Отправить</button></div>';
    document.body.appendChild(ov);
    const capInp = ov.querySelector('#mc-img-caption');
    capInp.focus();
    ov.querySelector('#mc-img-cls').onclick = () => ov.remove();
    const doSend = async () => {
      const cap = capInp.value.trim();
      const now = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
      const dateLabel = new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
      const html = '<img src="' + dataUrl + '" class="chat-sent-img" style="max-width:250px;border-radius:12px;cursor:zoom-in;display:block;margin-bottom:' + (cap ? '6px' : '0') + ';">' + (cap ? '<div>' + cap + '</div>' : '');
      await dbMod.push(dbMod.ref(db, getActivePath(user.uid)), {
        sender: myName, uid: user.uid, text: html, time: now, dateLabel, readBy: { [user.uid]: true }
      });
      window.TG_SOUND?.play('send');
      ov.remove();
    };
    ov.querySelector('#mc-img-send').onclick = doSend;
    capInp.onkeydown = (e) => { if (e.key === 'Enter') doSend(); };
  }

  function processImageFile(file) {
    const r = new FileReader();
    r.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 720 / img.width);
        const c = document.createElement('canvas');
        c.width = img.width * scale; c.height = img.height * scale;
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        openImagePreviewModal(c.toDataURL('image/jpeg', 0.82));
      };
      img.src = ev.target.result;
    };
    r.readAsDataURL(file);
  }

  // Живой фотоснимок с веб-камеры / камеры телефона
  snapCamBtn.onclick = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 720, height: 540 }, audio: false });
      const ov = document.createElement('div');
      ov.className = 'modal'; ov.style.display = 'flex';
      ov.innerHTML = '<div class="modal-card" style="max-width:400px;"><div class="modal-header"><h3>Камера</h3><button type="button" id="cam-snap-cls" class="icon-btn">✕</button></div><video id="cam-snap-vid" autoplay playsinline style="width:100%;border-radius:12px;background:#000;"></video><button type="button" id="cam-snap-take" class="btn-primary">Сделать снимок</button></div>';
      document.body.appendChild(ov);
      const vid = ov.querySelector('#cam-snap-vid');
      vid.srcObject = stream;
      const stopCam = () => { stream.getTracks().forEach(t => t.stop()); ov.remove(); };
      ov.querySelector('#cam-snap-cls').onclick = stopCam;
      ov.querySelector('#cam-snap-take').onclick = () => {
        const c = document.createElement('canvas');
        c.width = vid.videoWidth || 640; c.height = vid.videoHeight || 480;
        c.getContext('2d').drawImage(vid, 0, 0, c.width, c.height);
        const dataUrl = c.toDataURL('image/jpeg', 0.85);
        stopCam();
        openImagePreviewModal(dataUrl);
      };
    } catch {
      alert('Нет доступа к камере');
    }
  };
  // Вставка картинок Ctrl+V и перетаскивание файлов мышкой (Drag & Drop)
  const handleAnyFile = (file) => {
    if (!file) return;
    if (file.type.startsWith('image/')) {
      processImageFile(file);
    } else {
      const now = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
      const kb = Math.max(1, Math.round(file.size / 1024));
      dbMod.push(dbMod.ref(db, getActivePath(user.uid)), {
        sender: myName, uid: user.uid, text: 'Файл: <b>' + file.name + '</b> (' + kb + ' КБ)', time: now, readBy: { [user.uid]: true }
      });
      window.TG_SOUND?.play('send');
    }
  };

  msgInput.addEventListener('paste', (e) => {
    const items = e.clipboardData?.items || [];
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        e.preventDefault();
        handleAnyFile(item.getAsFile());
        break;
      }
    }
  });

  const chatMainEl = document.querySelector('.chat-main');
  chatMainEl?.addEventListener('dragover', (e) => { e.preventDefault(); chatMainEl.style.outline = '2px dashed var(--sk-accent, #38bdf8)'; });
  chatMainEl?.addEventListener('dragleave', () => { chatMainEl.style.outline = ''; });
  chatMainEl?.addEventListener('drop', (e) => {
    e.preventDefault();
    chatMainEl.style.outline = '';
    const file = e.dataTransfer?.files?.[0];
    if (file) handleAnyFile(file);
  });

  const fileInp = document.createElement('input');
  fileInp.type = 'file'; fileInp.style.display = 'none';
  document.body.appendChild(fileInp);
  clipBtn.onclick = () => fileInp.click();
  fileInp.onchange = (e) => { handleAnyFile(e.target.files[0]); fileInp.value = ''; };

  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('chat-sent-img')) {
      const box = document.createElement('div');
      box.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.9);display:flex;justify-content:center;align-items:center;z-index:200000;cursor:zoom-out;';
      const fullImg = document.createElement('img');
      fullImg.src = e.target.src;
      fullImg.style.cssText = 'max-width:92vw;max-height:88vh;border-radius:14px;';
      box.appendChild(fullImg);
      box.onclick = () => box.remove();
      document.body.appendChild(box);
    }
  });

  // Пикер Эмодзи, GIF и Стикеров
  const picker = document.createElement('div');
  picker.className = 'mc-picker';
  picker.innerHTML = '<div class="mc-tabs"><button type="button" class="mc-tab active" data-t="em">Эмодзи</button><button type="button" class="mc-tab" data-t="gif">GIF</button><button type="button" class="mc-tab" data-t="stk">Стикеры</button></div>';

  const emGrid = document.createElement('div'); emGrid.className = 'mc-grid-emoji';
  const gifGrid = document.createElement('div'); gifGrid.className = 'mc-grid-gif'; gifGrid.style.display = 'none';
  const stkGrid = document.createElement('div'); stkGrid.className = 'mc-grid-emoji'; stkGrid.style.display = 'none';

  EMOJIS.forEach(em => {
    const cell = document.createElement('div');
    cell.className = 'mc-emoji-cell'; cell.textContent = em;
    cell.onclick = () => { msgInput.value += em; syncSendBtn(); msgInput.focus(); };
    emGrid.appendChild(cell);
  });

  GIF_LIST.forEach(url => {
    const img = document.createElement('img');
    img.className = 'mc-gif-item'; img.src = url;
    img.onclick = async () => {
      picker.style.display = 'none';
      const now = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
      const html = '<img src="' + url + '" class="chat-sent-img" style="max-width:210px;border-radius:12px;display:block;margin-top:4px;">';
      await dbMod.push(dbMod.ref(db, getActivePath(user.uid)), {
        sender: myName, uid: user.uid, text: html, time: now, readBy: { [user.uid]: true }
      });
      window.TG_SOUND?.play('send');
    };
    gifGrid.appendChild(img);
  });

  STICKER_LIST.forEach(st => {
    const cell = document.createElement('div');
    cell.className = 'mc-emoji-cell'; cell.style.fontSize = '32px'; cell.textContent = st;
    cell.onclick = async () => {
      picker.style.display = 'none';
      const now = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
      const html = '<div style="font-size:64px;line-height:1.1;padding:4px 0;">' + st + '</div>';
      await dbMod.push(dbMod.ref(db, getActivePath(user.uid)), {
        sender: myName, uid: user.uid, text: html, time: now, readBy: { [user.uid]: true }
      });
      window.TG_SOUND?.play('send');
    };
    stkGrid.appendChild(cell);
  });

  picker.append(emGrid, gifGrid, stkGrid);
  document.body.appendChild(picker);

  picker.querySelectorAll('.mc-tab').forEach(tab => {
    tab.onclick = (ev) => {
      ev.stopPropagation();
      picker.querySelectorAll('.mc-tab').forEach(x => x.classList.remove('active'));
      tab.classList.add('active');
      emGrid.style.display = tab.dataset.t === 'em' ? 'grid' : 'none';
      gifGrid.style.display = tab.dataset.t === 'gif' ? 'grid' : 'none';
      stkGrid.style.display = tab.dataset.t === 'stk' ? 'grid' : 'none';
    };
  });

  smileBtn.onclick = (e) => {
    e.stopPropagation();
    picker.style.display = picker.style.display === 'flex' ? 'none' : 'flex';
  };
  document.addEventListener('click', (e) => { if (!picker.contains(e.target) && e.target !== smileBtn) picker.style.display = 'none'; });

  // Голосовые сообщения, видеокружочки и WebRTC-звонки
  let recorder = null, mediaChunks = [], recTimer = null, recSec = 0, recMode = 'audio';
  const recBar = document.createElement('div');
  recBar.className = 'mc-rec-bar';
  recBar.innerHTML = '<div style="display:flex;align-items:center;gap:8px;"><span class="mc-rec-dot"></span><span id="mc-rec-time">0:00</span></div><button type="button" id="mc-rec-cancel" class="btn-link" style="color:#ef4444;">Отмена</button>';
  inputBar.insertBefore(recBar, sendBtn);

  const stopRecording = (shouldSend) => {
    clearInterval(recTimer);
    recBar.style.display = 'none';
    document.getElementById('sk-vnote-preview')?.remove();
    clipBtn.style.display = 'flex';
    snapCamBtn.style.display = 'flex';
    msgInput.style.display = 'block';
    smileBtn.style.display = 'flex';
    syncSendBtn();

    if (recorder && recorder.state !== 'inactive') {
      recorder.onstop = async () => {
        recorder.stream.getTracks().forEach(t => t.stop());
        if (!shouldSend || !mediaChunks.length) return;
        const blob = new Blob(mediaChunks, { type: recMode === 'video' ? 'video/webm' : 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = async () => {
          const now = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
          const html = recMode === 'video'
            ? '<video src="' + reader.result + '" controls playsinline style="width:190px;height:190px;border-radius:50%;object-fit:cover;border:3px solid var(--sk-accent,#e75480);display:block;margin-top:4px;"></video>'
            : 'Голосовое (' + recSec + ' сек)<br><audio controls src="' + reader.result + '" class="sk-voice-audio"></audio>';
          await dbMod.push(dbMod.ref(db, getActivePath(user.uid)), {
            sender: myName, uid: user.uid, text: html, time: now, readBy: { [user.uid]: true }
          });
          window.TG_SOUND?.play('send');
        };
        reader.readAsDataURL(blob);
      };
      recorder.stop();
    }
  };

  recBar.querySelector('#mc-rec-cancel').onclick = () => stopRecording(false);

  async function startMediaRecord(mode) {
    try {
      recMode = mode;
      const stream = await navigator.mediaDevices.getUserMedia(mode === 'video' ? { audio: true, video: { width: 320, height: 320 } } : { audio: true });
      mediaChunks = []; recSec = 0;
      recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (ev) => { if (ev.data.size > 0) mediaChunks.push(ev.data); };
      recorder.start();

      if (mode === 'video') {
        const prev = document.createElement('video');
        prev.id = 'sk-vnote-preview';
        prev.srcObject = stream; prev.muted = true; prev.autoplay = true; prev.playsInline = true;
        prev.style.cssText = 'position:fixed;bottom:85px;left:50%;transform:translateX(-50%);width:180px;height:180px;border-radius:50%;object-fit:cover;border:3px solid #e75480;box-shadow:0 12px 30px rgba(0,0,0,0.5);z-index:160000;';
        document.body.appendChild(prev);
      }

      clipBtn.style.display = 'none'; snapCamBtn.style.display = 'none'; msgInput.style.display = 'none'; smileBtn.style.display = 'none'; videoNoteBtn.style.display = 'none';
      recBar.style.display = 'flex';
      sendBtn.innerHTML = SVG.send;
      recBar.querySelector('#mc-rec-time').textContent = '0:00';

      recTimer = setInterval(() => {
        recSec++;
        recBar.querySelector('#mc-rec-time').textContent = '0:' + (recSec < 10 ? '0' + recSec : recSec);
        if (recSec >= 30) stopRecording(true);
      }, 1000);
    } catch {
      alert(mode === 'video' ? 'Нет доступа к камере и микрофону' : 'Нет доступа к микрофону');
    }
  }

  videoNoteBtn.onclick = () => startMediaRecord('video');
  sendBtn.onclick = async () => {
    if (recBar.style.display === 'flex') return stopRecording(true);
    if (sendBtn.dataset.mode === 'send') return sendText();
    startMediaRecord('audio');
  };

  document.addEventListener('click', (e) => {
    if (e.target.closest('#hdr-msg-search')) {
      const existing = document.getElementById('inline-chat-search');
      if (existing) { existing.remove(); document.querySelectorAll('#messages .msg').forEach(m => m.style.display = ''); return; }
      const bar = document.createElement('div');
      bar.id = 'inline-chat-search';
      bar.style.cssText = 'display:flex;align-items:center;gap:8px;padding:8px 16px;background:rgba(23,33,43,0.95);color:#fff;border-bottom:1px solid rgba(255,255,255,0.1);';
      bar.innerHTML = '<input id="inline-search-inp" type="text" placeholder="Поиск в этом чате..." style="flex:1;padding:7px 12px;border-radius:10px;"><button id="inline-search-cls" class="icon-btn" style="color:#fff;">✕</button>';
      document.querySelector('.chat-header')?.after(bar);
      const inp = bar.querySelector('#inline-search-inp');
      inp.focus();
      inp.oninput = () => {
        const q = inp.value.toLowerCase().trim();
        document.querySelectorAll('#messages .msg').forEach(m => {
          m.style.display = (!q || m.textContent.toLowerCase().includes(q)) ? '' : 'none';
        });
      };
      bar.querySelector('#inline-search-cls').onclick = () => { bar.remove(); document.querySelectorAll('#messages .msg').forEach(m => m.style.display = ''); };
    }
    if (e.target.closest('#hdr-voice-call')) openCallModal(document.getElementById('current-chat-title')?.textContent || 'Собеседник');
  });

  let ringInterval = null;
  function startRingtone() {
    stopRingtone();
    window.TG_SOUND?.play('ring');
    ringInterval = setInterval(() => window.TG_SOUND?.play('ring'), 1600);
  }
  function stopRingtone() {
    if (ringInterval) { clearInterval(ringInterval); ringInterval = null; }
  }

  dbMod.onValue(dbMod.ref(db, 'calls/' + user.uid), (snap) => {
    const call = snap.val();
    const existingIncoming = document.getElementById('sk-incoming-call');
    if (!call || call.status !== 'ringing') {
      if (existingIncoming) { stopRingtone(); existingIncoming.remove(); }
      return;
    }
    if (existingIncoming || document.getElementById('sk-call-modal')) return;

    startRingtone();
    const box = document.createElement('div');
    box.id = 'sk-incoming-call';
    box.style.cssText = 'position:fixed;top:18px;left:50%;transform:translateX(-50%);width:min(360px,92vw);background:#17212b;color:#fff;padding:16px 20px;border-radius:18px;box-shadow:0 16px 40px rgba(0,0,0,0.55);border:1px solid rgba(56,189,248,0.35);z-index:260000;display:flex;align-items:center;justify-content:space-between;gap:12px;';
    box.innerHTML = '<div><div style="font-size:12px;color:#38bdf8;font-weight:700;">Входящий звонок Sakura</div><div style="font-size:16px;font-weight:700;margin-top:2px;">' + (call.fromName || 'Собеседник') + '</div></div><div style="display:flex;gap:10px;"><button id="inc-accept" style="width:44px;height:44px;border-radius:50%;border:none;background:#22c55e;color:#fff;font-size:15px;font-weight:700;cursor:pointer;">Да</button><button id="inc-decline" style="width:44px;height:44px;border-radius:50%;border:none;background:#ef4444;color:#fff;font-size:15px;font-weight:700;cursor:pointer;">Нет</button></div>';
    document.body.appendChild(box);

    box.querySelector('#inc-decline').onclick = async () => { stopRingtone(); box.remove(); await dbMod.remove(dbMod.ref(db, 'calls/' + user.uid)); };
    box.querySelector('#inc-accept').onclick = async () => { stopRingtone(); box.remove(); await startWebRTCCall(call.fromUid, call.fromName || 'Собеседник', false, call.offer); };
  });

  async function openCallModal(peerTitle) {
    const act = document.querySelector('.chat-item.active');
    const chatId = act ? act.dataset.chat : 'global';
    if (!chatId.includes('_') || chatId.startsWith('grp_') || chatId === 'sakura_bot' || chatId === 'sakura_ai') {
      return alert('Звонки доступны в личных переписках с пользователями');
    }
    const parts = chatId.split('_');
    const peerUid = parts[0] === user.uid ? parts[1] : parts[0];
    if (!peerUid) return;
    await startWebRTCCall(peerUid, peerTitle, true, null);
  }

  async function startWebRTCCall(peerUid, peerTitle, isCaller, incomingOffer) {
    if (document.getElementById('sk-call-modal')) return;
    let localStream = null;
    try { localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false }); } catch {}

    const stunHost = ['stun', 'l', 'google', 'com'].join('.');
    const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:' + stunHost + ':19302' }] });

    localStream?.getTracks().forEach(t => pc.addTrack(t, localStream));

    const remoteAudio = document.createElement('audio'); remoteAudio.autoplay = true;
    const remoteVideo = document.createElement('video');
    remoteVideo.id = 'sk-call-video'; remoteVideo.autoplay = true; remoteVideo.playsInline = true;
    remoteVideo.style.cssText = 'display:none;width:260px;height:260px;border-radius:50%;object-fit:cover;border:3px solid #38bdf8;';

    pc.ontrack = (ev) => {
      if (ev.track.kind === 'video') { remoteVideo.srcObject = ev.streams[0]; remoteVideo.style.display = 'block'; }
      else { remoteAudio.srcObject = ev.streams[0]; }
    };

    const callPath = isCaller ? 'calls/' + peerUid : 'calls/' + user.uid;
    const candPath = callPath + (isCaller ? '/callerCandidates' : '/calleeCandidates');
    const otherCandPath = callPath + (isCaller ? '/calleeCandidates' : '/callerCandidates');

    pc.onicecandidate = (ev) => { if (ev.candidate) dbMod.push(dbMod.ref(db, candPath), ev.candidate.toJSON()); };

    const modal = document.createElement('div');
    modal.id = 'sk-call-modal';
    modal.style.cssText = 'position:fixed;inset:0;background:linear-gradient(135deg,#0f2027,#203a43,#2c5364);color:#fff;z-index:250000;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:48px 20px;';
    modal.innerHTML = [
      '<div style="text-align:center;">',
      '<div style="font-size:13px;opacity:0.75;">Сквозное шифрование Sakura Call</div>',
      '<h2 style="margin-top:8px;">' + peerTitle + '</h2>',
      '<div id="sk-call-timer" style="margin-top:6px;color:#38bdf8;">' + (isCaller ? 'Вызов...' : 'Подключение...') + '</div>',
      '</div>',
      '<div id="sk-call-media-box"></div>',
      '<div style="display:flex;gap:14px;">',
      '<button id="call-toggle-mic" style="padding:12px 18px;border-radius:24px;border:none;background:rgba(255,255,255,0.18);color:#fff;font-weight:600;cursor:pointer;">Микрофон</button>',
      '<button id="call-toggle-cam" style="padding:12px 18px;border-radius:24px;border:none;background:rgba(255,255,255,0.18);color:#fff;font-weight:600;cursor:pointer;">Камера</button>',
      '<button id="call-end-btn" style="padding:12px 20px;border-radius:24px;border:none;background:#e53935;color:#fff;font-weight:700;cursor:pointer;">Завершить</button>',
      '</div>'
    ].join('');

    modal.querySelector('#sk-call-media-box').append(remoteVideo, remoteAudio);
    document.body.appendChild(modal);

    let sec = 0, timer = null, micMuted = false, camOn = false;
    const startTalkTimer = () => {
      if (timer) return;
      timer = setInterval(() => {
        sec++;
        const m = String(Math.floor(sec / 60)).padStart(2, '0');
        const s = String(sec % 60).padStart(2, '0');
        const tEl = document.getElementById('sk-call-timer');
        if (tEl) tEl.textContent = 'В разговоре • ' + m + ':' + s;
      }, 1000);
    };

    const cleanupCall = async () => {
      clearInterval(timer);
      localStream?.getTracks().forEach(t => t.stop());
      remoteVideo.srcObject?.getTracks().forEach(t => t.stop());
      pc.close();
      modal.remove();
      await dbMod.remove(dbMod.ref(db, callPath));
    };

    if (isCaller) {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      await dbMod.set(dbMod.ref(db, callPath), {
        fromUid: user.uid, fromName: myName, status: 'ringing',
        offer: { type: offer.type, sdp: offer.sdp }
      });
    } else if (incomingOffer) {
      await pc.setRemoteDescription(new RTCSessionDescription(incomingOffer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      await dbMod.update(dbMod.ref(db, callPath), {
        status: 'connected', answer: { type: answer.type, sdp: answer.sdp }
      });
      startTalkTimer();
    }

    const unsubCall = dbMod.onValue(dbMod.ref(db, callPath), async (s) => {
      const val = s.val();
      if (!val) { unsubCall(); cleanupCall(); return; }
      if (isCaller && val.answer && !pc.currentRemoteDescription) {
        await pc.setRemoteDescription(new RTCSessionDescription(val.answer));
        startTalkTimer();
      }
    });

    dbMod.onChildAdded(dbMod.ref(db, otherCandPath), (s) => {
      if (s.exists()) pc.addIceCandidate(new RTCIceCandidate(s.val())).catch(() => {});
    });

    modal.querySelector('#call-toggle-mic').onclick = (ev) => {
      micMuted = !micMuted;
      localStream?.getAudioTracks().forEach(t => t.enabled = !micMuted);
      ev.target.style.background = micMuted ? '#f59e0b' : 'rgba(255,255,255,0.18)';
    };

    modal.querySelector('#call-toggle-cam').onclick = async (ev) => {
      if (!camOn) {
        try {
          const vStream = await navigator.mediaDevices.getUserMedia({ video: true });
          const vTrack = vStream.getVideoTracks()[0];
          pc.addTrack(vTrack, vStream);
          remoteVideo.srcObject = vStream; remoteVideo.muted = true; remoteVideo.style.display = 'block';
          camOn = true; ev.target.style.background = '#38bdf8';
        } catch { alert('Камера недоступна'); }
      } else {
        remoteVideo.style.display = 'none'; camOn = false;
        ev.target.style.background = 'rgba(255,255,255,0.18)';
      }
    };

    modal.querySelector('#call-end-btn').onclick = () => { unsubCall(); cleanupCall(); };
  }
});
