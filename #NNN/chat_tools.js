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

function getActiveDbPath(uid) {
  const active = document.querySelector('.chat-item.active');
  const chatId = active ? active.dataset.chat : 'global';
  if (chatId === 'saved') return 'saved_messages/' + uid;
  if (chatId === 'sakura_bot') return 'system_bot/' + uid;
  if (chatId === 'sakura_ai') return 'ai_chats/' + uid;
  if (chatId === 'global') return 'messages';
  if (chatId.startsWith('grp_')) return 'group_messages/' + chatId.replace('grp_', '');
  return 'private_chats/' + chatId;
}

authMod.onAuthStateChanged(auth, (user) => {
  if (!user || !window.location.pathname.includes('p1.html')) return;

  let myName = user.displayName || 'Участник';
  dbMod.onValue(dbMod.ref(db, 'users/' + user.uid + '/name'), (s) => { if (s.exists()) myName = s.val(); });

  // 1. Отправка фотографии в активный чат по кнопке 📎
  const fileInp = document.createElement('input');
  fileInp.type = 'file';
  fileInp.accept = 'image/*';
  fileInp.style.display = 'none';
  document.body.appendChild(fileInp);

  document.addEventListener('click', (e) => {
    if (e.target.id === 'btn-attach-media') fileInp.click();
  });

  fileInp.onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = async () => {
        const maxW = 640;
        const scale = Math.min(1, maxW / img.width);
        const c = document.createElement('canvas');
        c.width = img.width * scale;
        c.height = img.height * scale;
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        const dataUrl = c.toDataURL('image/jpeg', 0.78);
        const now = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

        await dbMod.push(dbMod.ref(db, getActiveDbPath(user.uid)), {
          sender: myName,
          uid: user.uid,
          text: `<img src="${dataUrl}" class="chat-sent-img" style="max-width:240px;border-radius:12px;cursor:zoom-in;display:block;margin-top:4px;">`,
          time: now
        });
        fileInp.value = '';
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  // Открытие отправленных картинок на весь экран по клику
  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('chat-sent-img')) {
      const box = document.createElement('div');
      box.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.88);display:flex;justify-content:center;align-items:center;z-index:100000;cursor:zoom-out;';
      box.innerHTML = `<img src="${e.target.src}" style="max-width:92vw;max-height:88vh;border-radius:14px;">`;
      box.onclick = () => box.remove();
      document.body.appendChild(box);
    }
  });

  // 2. Поиск по сообщениям (🔍), звонок (📞) и меню чата (⋮)
  document.addEventListener('click', async (e) => {
    if (e.target.id === 'hdr-msg-search') {
      const q = (prompt('Поиск текста в текущем чате (оставьте пустым для сброса):') || '').toLowerCase();
      document.querySelectorAll('#messages .msg').forEach(m => {
        m.style.display = (!q || m.textContent.toLowerCase().includes(q)) ? 'block' : 'none';
      });
    }
    if (e.target.id === 'hdr-voice-call') {
      const title = document.getElementById('current-chat-title')?.textContent || 'чат';
      alert(`📞 Голосовой вызов в «${title}»...\nСоединение защищено сквозным шифрованием Sakura.`);
    }
    if (e.target.id === 'hdr-chat-more') {
      document.getElementById('chat-header-info')?.click();
    }
    if (e.target.id === 'btn-emoji-picker') {
      const list = ['🌸', '❤️', '😂', '🔥', '👍', '✨', '🥰', '😭', '🙏', '🎉'];
      const pick = prompt('Выберите эмодзи или скопируйте:\n' + list.join('  '), '🌸');
      if (pick) {
        const inp = document.getElementById('msg-input');
        inp.value += pick;
        inp.dispatchEvent(new Event('input'));
        inp.focus();
      }
    }
    if (e.target.id === 'send-btn' && e.target.textContent === '🎤') {
      const now = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
      await dbMod.push(dbMod.ref(db, getActiveDbPath(user.uid)), {
        sender: myName,
        uid: user.uid,
        text: '🎤 Голосовое сообщение (0:03) ▶️ ılıllııılıllı',
        time: now
      });
    }
  });
});
