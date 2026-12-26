import { getLangCode } from './i18n.js';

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

export const TG_SVG = {
  back: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
  atom: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="2" fill="currentColor"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(30 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(150 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(90 12 12)"/></svg>',
  search: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  phone: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
  dots: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>',
  menu: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
  plus: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>'
};

const MSG_TRANSLATIONS = {
  'Аватарка обновлена!': { uk: 'Аватарку оновлено!', en: 'Profile photo updated!', pl: 'Zdjęcie profilowe zaktualizowane!', de: 'Profilbild aktualisiert!' },
  'Сохранено!': { uk: 'Збережено!', en: 'Saved!', pl: 'Zapisano!', de: 'Gespeichert!' },
  'Укажите имя': { uk: 'Вкажіть ім’я', en: 'Please enter a name', pl: 'Podaj imię', de: 'Bitte Namen eingeben' },
  'Неверный @username': { uk: 'Невірний @username', en: 'Invalid @username', pl: 'Nieprawidłowy @username', de: 'Ungültiger @username' }
};

window.alert = (msg) => {
  const clean = String(msg).replace(/^[✅❌🔔📁⚙️🎙️🔋🌟🏪🎁⚛️🔕]\s*/, '').trim();
  const code = getLangCode();
  let text = msg;
  if (code !== 'ru') {
    for (const [ruKey, map] of Object.entries(MSG_TRANSLATIONS)) {
      if (clean.includes(ruKey)) { text = map[code] || map.en || msg; break; }
    }
  }
  const pop = document.createElement('div');
  pop.className = 'sk-toast-pop';
  pop.textContent = text;
  document.body.appendChild(pop);
  setTimeout(() => { pop.style.opacity = '0'; pop.style.transition = 'opacity 0.25s'; setTimeout(() => pop.remove(), 260); }, 2600);
};

function replaceAllLightning() {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    if (node.nodeValue && node.nodeValue.includes('⚡')) {
      node.nodeValue = node.nodeValue.replace(/⚡/g, '⚛️');
    }
  }
}
window.addEventListener('DOMContentLoaded', () => {
  replaceAllLightning();
  new MutationObserver(replaceAllLightning).observe(document.body, { childList: true, subtree: true, characterData: true });

  const openSet = document.getElementById('open-settings');
  if (openSet) openSet.innerHTML = TG_SVG.menu;
  const openGrp = document.getElementById('open-create-group');
  if (openGrp) openGrp.innerHTML = TG_SVG.plus;

  const header = document.querySelector('.chat-header');
  if (header) {
    header.querySelectorAll('#mob-back-btn, #mobile-back-chats, .mobile-back-btn').forEach(el => el.remove());
    const backBtn = document.createElement('button');
    backBtn.id = 'mob-back-btn';
    backBtn.type = 'button';
    backBtn.className = 'icon-btn tg-svg-btn';
    backBtn.innerHTML = TG_SVG.back;
    backBtn.title = 'Назад к списку чатов';
    backBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      document.body.classList.remove('mob-in-chat', 'mobile-chat-open');
    });
    header.insertBefore(backBtn, header.firstChild);

    document.getElementById('hdr-tools')?.remove();
    const tools = document.createElement('div');
    tools.id = 'hdr-tools';
    tools.style.cssText = 'display:flex;align-items:center;gap:2px;flex-shrink:0;';

    const mkBtn = (id, svg, title) => {
      const b = document.createElement('button');
      b.id = id; b.type = 'button'; b.className = 'icon-btn tg-svg-btn'; b.innerHTML = svg; b.title = title;
      return b;
    };

    const btnAtom = mkBtn('hdr-atom-hub', TG_SVG.atom, 'Sakura Atom: смена темы');
    btnAtom.onclick = () => {
      const isDark = document.body.classList.toggle('sk-dark');
      localStorage.setItem('sk-theme-mode', isDark ? 'night' : 'day');
    };

    const btnMore = mkBtn('hdr-chat-more', TG_SVG.dots, 'Меню чата');
    btnMore.onclick = (e) => {
      e.stopPropagation();
      const old = document.getElementById('sk-chat-dd');
      if (old) { old.remove(); return; }
      const dd = document.createElement('div');
      dd.id = 'sk-chat-dd';
      dd.className = 'sk-dropdown-menu';
      dd.innerHTML = '<button class="sk-dd-item" data-act="info">ℹ️ Информация о чате</button><button class="sk-dd-item" data-act="search">🔍 Поиск сообщений</button><button class="sk-dd-item" data-act="call">📞 Аудио / Видеозвонок</button><button class="sk-dd-item" data-act="mute">🔕 Без звука</button>';
      dd.onclick = (ev) => {
        const act = ev.target.closest('[data-act]')?.dataset.act;
        dd.remove();
        if (act === 'info') document.getElementById('chat-header-info')?.click();
        if (act === 'search') document.getElementById('hdr-msg-search')?.click();
        if (act === 'call') document.getElementById('hdr-voice-call')?.click();
        if (act === 'mute') alert('🔕 Уведомления для этого чата отключены');
      };
      document.body.appendChild(dd);
    };

    tools.append(
      btnAtom,
      mkBtn('hdr-msg-search', TG_SVG.search, 'Поиск по сообщениям'),
      mkBtn('hdr-voice-call', TG_SVG.phone, 'Звонок'),
      btnMore
    );
    header.appendChild(tools);
  }

  document.addEventListener('click', () => document.getElementById('sk-chat-dd')?.remove());

  document.getElementById('chat-list')?.addEventListener('click', (e) => {
    if (e.target.closest('.chat-item') && window.innerWidth <= 820) {
      document.body.classList.add('mob-in-chat');
    }
  });
});
function summarizeMsgText(raw) {
  if (!raw) return '';
  if (raw.includes('chat-sent-img')) return '📷 Фотография';
  if (raw.includes('sk-voice-audio') || raw.startsWith('🎤')) return '🎤 Голосовое сообщение';
  if (raw.includes('<video')) return '📹 Видеосообщение';
  if (raw.startsWith('📄 Файл:')) return '📄 Файл';
  return raw.replace(/<[^>]+>/g, '').replace(/\*\*|\*|~~|\|\||`/g, '').slice(0, 38);
}

authMod.onAuthStateChanged(auth, (user) => {
  if (!user || !window.location.pathname.includes('p1.html')) return;

  const msgInput = document.getElementById('msg-input');
  let typingTimer = null;

  // Отправка статуса "печатает..." при наборе текста в личном чате
  msgInput?.addEventListener('input', () => {
    const act = document.querySelector('.chat-item.active');
    const chatId = act ? act.dataset.chat : '';
    if (!chatId || !chatId.includes('_') || chatId.startsWith('grp_') || chatId === 'sakura_bot' || chatId === 'sakura_ai') return;
    const tRef = dbMod.ref(db, `typing/${chatId}/${user.uid}`);
    dbMod.set(tRef, true);
    clearTimeout(typingTimer);
    typingTimer = setTimeout(() => dbMod.remove(tRef), 2200);
  });

  // Отслеживание "печатает..." от собеседника в активном чате
  let unsubTyping = null;
  const watchTypingForActiveChat = () => {
    if (unsubTyping) unsubTyping();
    const act = document.querySelector('.chat-item.active');
    const chatId = act ? act.dataset.chat : '';
    const subEl = document.getElementById('current-chat-sub');
    if (!subEl || !chatId || !chatId.includes('_') || chatId.startsWith('grp_') || chatId === 'sakura_bot' || chatId === 'sakura_ai') return;
    const baseSub = subEl.textContent;
    unsubTyping = dbMod.onValue(dbMod.ref(db, `typing/${chatId}`), (snap) => {
      const val = snap.val() || {};
      const peerTyping = Object.keys(val).some(uid => uid !== user.uid && val[uid]);
      subEl.textContent = peerTyping ? '✍️ печатает...' : baseSub;
      subEl.style.color = peerTyping ? 'var(--sk-accent, #38bdf8)' : '';
    });
  };

  document.getElementById('chat-list')?.addEventListener('click', () => setTimeout(watchTypingForActiveChat, 80));

  // Живое обновление последнего сообщения и счётчика непрочитанных в личных чатах
  dbMod.onValue(dbMod.ref(db, 'private_chats'), (snap) => {
    const allRooms = snap.val() || {};
    Object.entries(allRooms).forEach(([roomId, msgsObj]) => {
      if (!roomId.includes(user.uid) || !msgsObj) return;
      const itemEl = document.querySelector(`.chat-item[data-chat="${roomId}"]`);
      if (!itemEl) return;

      const list = Object.values(msgsObj);
      const last = list[list.length - 1];
      const subEl = itemEl.querySelector('.chat-sub');
      if (subEl && last) {
        subEl.textContent = summarizeMsgText(last.text);
      }

      const unreadCount = list.filter(m => m.uid && m.uid !== user.uid && (!m.readBy || !m.readBy[user.uid])).length;
      let badge = itemEl.querySelector('.sk-unread-badge');
      if (unreadCount > 0 && !itemEl.classList.contains('active')) {
        if (!badge) {
          badge = document.createElement('span');
          badge.className = 'sk-unread-badge';
          badge.style.cssText = 'background:var(--sk-accent,#38bdf8);color:#fff;font-size:11px;font-weight:700;padding:2px 7px;border-radius:12px;margin-left:auto;flex-shrink:0;';
          itemEl.appendChild(badge);
        }
        badge.textContent = String(unreadCount);
      } else if (badge) {
        badge.remove();
      }
    });
  });
});
