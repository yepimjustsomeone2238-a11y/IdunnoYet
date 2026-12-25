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
css.rel = 'stylesheet'; css.href = 'mobile_app.css';
document.head.appendChild(css);

authMod.onAuthStateChanged(auth, (user) => {
  if (!user || !window.location.pathname.includes('p1.html')) return;

  let myData = {};
  dbMod.onValue(dbMod.ref(db, 'users/' + user.uid), (s) => { myData = s.val() || {}; });

  // 1. Кнопка "Назад" в шапке чата и открытие переписки на весь экран на телефоне
  const chatHdr = document.querySelector('.chat-header');
  if (chatHdr && !document.getElementById('mob-chat-back')) {
    const back = document.createElement('button');
    back.id = 'mob-chat-back';
    back.className = 'icon-btn';
    back.textContent = '←';
    back.onclick = () => document.body.classList.remove('mob-in-chat');
    chatHdr.prepend(back);
  }

  document.getElementById('chat-list')?.addEventListener('click', (e) => {
    if (e.target.closest('.chat-item')) {
      document.body.classList.add('mob-in-chat');
    }
  });

  // 2. Нижняя плавающая панель навигации (Чаты / Контакты / Настройки / Профиль)
  if (!document.getElementById('mob-nav-bar')) {
    const nav = document.createElement('div');
    nav.id = 'mob-nav-bar';
    nav.className = 'mob-nav-bar';

    const tabs = [
      { id: 'chats', ico: '💬', label: 'Чаты', act: () => {
        document.getElementById('settings-modal').style.display = 'none';
        document.body.classList.remove('mob-in-chat');
        document.querySelector('[data-folder="all"]')?.click();
      }},
      { id: 'contacts', ico: '👤', label: 'Контакты', act: () => {
        document.getElementById('settings-modal').style.display = 'none';
        document.body.classList.remove('mob-in-chat');
        document.querySelector('[data-folder="private"]')?.click();
      }},
      { id: 'settings', ico: '⚙️', label: 'Настройки', act: () => {
        document.getElementById('open-settings')?.click();
      }},
      { id: 'profile', ico: '🌸', label: 'Профиль', act: () => {
        document.getElementById('open-settings')?.click();
        setTimeout(() => document.getElementById('r-acc')?.click(), 60);
      }}
    ];

    tabs.forEach((t, idx) => {
      const btn = document.createElement('button');
      btn.className = 'mob-tab' + (idx === 0 ? ' active' : '');
      btn.innerHTML = `<span>${t.ico}</span><span>${t.label}</span>`;
      btn.onclick = () => {
        nav.querySelectorAll('.mob-tab').forEach(x => x.classList.remove('active'));
        btn.classList.add('active');
        t.act();
      };
      nav.appendChild(btn);
    });
    document.body.appendChild(nav);
  }
  // 3. Полоса Историй (Stories) над поиском в списке чатов
  const sbHeader = document.querySelector('.sidebar-header');
  if (sbHeader && !document.getElementById('stories-strip')) {
    const strip = document.createElement('div');
    strip.id = 'stories-strip';
    strip.className = 'stories-strip';
    sbHeader.after(strip);

    dbMod.onValue(dbMod.ref(db, 'stories'), (snap) => {
      strip.innerHTML = '';
      // Кнопка "Моя история" (+)
      const myNode = document.createElement('div');
      myNode.className = 'story-node';
      myNode.innerHTML = `<div class="story-ring"><div class="story-inner">+</div></div><div class="story-lbl">Моя история</div>`;
      myNode.onclick = async () => {
        const txt = prompt('Опубликовать текстовую историю (24 часа):');
        if (!txt) return;
        await dbMod.push(dbMod.ref(db, 'stories'), {
          uid: user.uid, name: myData.name || 'Участник', avatar: myData.avatar || '',
          text: txt, time: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
        });
      };
      strip.appendChild(myNode);

      const all = snap.val() || {};
      Object.values(all).reverse().forEach(st => {
        const node = document.createElement('div');
        node.className = 'story-node';
        const inner = st.avatar ? `<img src="${st.avatar}">` : (st.name || 'S')[0].toUpperCase();
        node.innerHTML = `<div class="story-ring"><div class="story-inner">${inner}</div></div><div class="story-lbl">${st.name}</div>`;
        node.onclick = () => {
          const ov = document.createElement('div');
          ov.style.cssText = 'position:fixed;inset:0;background:rgba(15,20,30,0.95);color:#fff;display:flex;flex-direction:column;justify-content:center;align-items:center;z-index:300000;padding:24px;text-align:center;';
          ov.innerHTML = `<div style="font-size:14px;color:#ff8fa3;margin-bottom:12px;">🌸 ${st.name} • ${st.time}</div><div style="font-size:22px;font-weight:700;max-width:340px;">${st.text}</div><p style="margin-top:30px;font-size:12px;opacity:0.6;">Нажмите, чтобы закрыть</p>`;
          ov.onclick = () => ov.remove();
          document.body.appendChild(ov);
        };
        strip.appendChild(node);
      });
    });
  }

  // 4. Жесты: свайп влево по сообщению на телефоне вызывает быстрый ответ (Reply)
  let touchStartX = 0;
  document.addEventListener('touchstart', (e) => {
    if (e.target.closest('.msg')) touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  document.addEventListener('touchend', (e) => {
    const msg = e.target.closest('.msg');
    if (!msg || !touchStartX) return;
    const diff = touchStartX - e.changedTouches[0].screenX;
    if (diff > 55) {
      msg.querySelector('.act-reply')?.click();
      document.getElementById('msg-input')?.focus();
    }
    touchStartX = 0;
  }, { passive: true });

  // 5. Экран Sakura Customization (как на 6-м скриншоте) при нажатии на "Sakura Premium Preferences"
  document.addEventListener('click', (e) => {
    const row = e.target.closest('#r-pref');
    if (!row) return;
    e.stopImmediatePropagation();

    const panel = document.querySelector('.sm-panel');
    panel.innerHTML = '';
    const hdr = document.createElement('div'); hdr.className = 'sm-header';
    const b = document.createElement('button'); b.className = 'sm-hbtn'; b.textContent = '←';
    b.onclick = () => document.getElementById('open-settings')?.click();
    const t = document.createElement('span'); t.style.flex = '1'; t.textContent = 'Sakura Customization';
    hdr.append(b, t);

    const sc = document.createElement('div'); sc.className = 'sm-scroll';
    const pad = document.createElement('div'); pad.className = 'sm-pad';

    // Превью пузыря как на 6-м скриншоте
    const delMark = localStorage.getItem('sk-del-mark') || '🗑';
    const preview = document.createElement('div');
    preview.style.cssText = 'background:linear-gradient(135deg,#b8df9e,#8ec47e);padding:16px;border-radius:16px;';
    preview.innerHTML = `<div style="background:#effdde;color:#1c1e21;padding:10px 14px;border-radius:14px;max-width:260px;box-shadow:0 2px 6px rgba(0,0,0,0.1);">
      <b style="color:#e75480;font-size:13px;">${myData.name || 'Noctis'}</b>
      <div style="font-size:14px;margin:4px 0;">Привет! Это предпросмотр стиля Sakura Chat 🌸</div>
      <div style="text-align:right;font-size:11px;color:#558b2f;">${delMark} 22:34</div>
    </div>`;
    pad.appendChild(preview);

    // Выбор значка удалённых сообщений (Deleted Mark)
    const marksRow = document.createElement('div');
    marksRow.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:8px 0;';
    marksRow.innerHTML = '<span>Значок удалённых</span>';
    const marksBox = document.createElement('div'); marksBox.style.cssText = 'display:flex;gap:8px;';
    ['🗑', '👻', '✂️', '🌸', '❌'].forEach(m => {
      const mb = document.createElement('button'); mb.className = 'icon-btn'; mb.textContent = m;
      mb.onclick = () => { localStorage.setItem('sk-del-mark', m); row.click(); };
      marksBox.appendChild(mb);
    });
    marksRow.appendChild(marksBox);
    pad.appendChild(marksRow);

    const addChk = (label, key, def = true) => {
      const r = document.createElement('div'); r.className = 'sm-row';
      const c = document.createElement('input'); c.type = 'checkbox'; c.className = 'sm-chk';
      c.checked = localStorage.getItem(key) === null ? def : localStorage.getItem(key) === 'true';
      c.onchange = () => localStorage.setItem(key, c.checked);
      r.innerHTML = `<span>${label}</span>`; r.appendChild(c); sc.appendChild(r);
    };

    sc.appendChild(pad);
    addChk('👻 Режим призрака (не читать при входе)', 'prem-ghost', false);
    addChk('⏱️ Показывать секунды во времени', 'prem-seconds', false);
    addChk('👆 Свайп по сообщению для ответа', 'sk-swipe-reply', true);
    addChk('⭐ Локальный Sakura Premium (0$)', 'sk-local-prem', true);

    panel.append(hdr, sc);
  }, true);
});
