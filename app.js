import { WALLPAPERS, applyWallpaper } from './wallpapers.js';
import { setupGroups } from './groups.js';
import { askSakuraAI, pushSystemBotMessage } from './ai_bot.js';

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

function notify(title, text, type = 'info') {
  const box = document.getElementById('toast-container');
  if (!box) return;
  const card = document.createElement('div');
  card.className = 'toast-card ' + type;
  card.innerHTML = '<div class="toast-title">' + title + '</div><div class="toast-body">' + text + '</div>';
  box.appendChild(card);
  setTimeout(() => { card.style.opacity = '0'; setTimeout(() => card.remove(), 300); }, 4000);
}

const savedWp = localStorage.getItem('chat-wp') || 'sakura-live';
applyWallpaper(savedWp);

const isChatPage = window.location.pathname.includes('p1.html');

authMod.onAuthStateChanged(auth, (user) => {
  if (user && !isChatPage) {
    localStorage.setItem('sk_logged_in', '1');
    window.location.replace('p1.html');
  } else if (!user && isChatPage) {
    localStorage.removeItem('sk_logged_in');
    window.location.replace('index.html');
  } else if (user && isChatPage) {
    initMessenger(user);
  }
});
async function initMessenger(user) {
  let currentChatId = 'global';
  let activePeerUid = null;
  let allUsers = {};
  let unsubMessages = null;
  let unsubPin = null;
  let replyContext = null;
  let editMsgKey = null;

  const userRef = dbMod.ref(db, 'users/' + user.uid);
  const snap = await dbMod.get(userRef);
  let myProfile = snap.exists() ? snap.val() : {
    uid: user.uid, name: user.displayName || 'Участник', username: '',
    phone: user.phoneNumber || '', bio: '', privPhone: 'nobody', privDm: 'all', role: 'user', isPremium: false
  };
  if (!snap.exists()) {
    await dbMod.set(userRef, myProfile);
    await pushSystemBotMessage(db, dbMod, user.uid, '🌸 Добро пожаловать в Sakura Chat! Здесь вы будете получать коды безопасности и ответы службы поддержки.');
  }
  if (!sessionStorage.getItem('login_notified')) {
    sessionStorage.setItem('login_notified', '1');
    const code = Math.floor(100000 + Math.random() * 900000);
    await pushSystemBotMessage(db, dbMod, user.uid, '🔐 Новый вход в аккаунт @' + (myProfile.username || 'user') + '. Код подтверждения сессии: ' + code + '.');
  }

  const onlineRef = dbMod.ref(db, 'users/' + user.uid + '/online');
  dbMod.set(onlineRef, true);
  dbMod.onDisconnect(onlineRef).set(Date.now());

  document.documentElement.style.setProperty('--msg-font', localStorage.getItem('chat-font') || '15px');
  document.body.classList.toggle('compact-chats', localStorage.getItem('prem-compact') === 'true');

  const userModal = document.getElementById('user-modal');
  document.getElementById('close-user-modal').onclick = () => { userModal.style.display = 'none'; };

  function openUserCard(uid) {
    if (!uid || uid === 'sakura_system' || uid === 'sakura_ai') return;
    const u = allUsers[uid];
    if (!u) return;
    document.getElementById('view-avatar').textContent = (u.name || 'U')[0].toUpperCase();
    document.getElementById('view-name').textContent = u.name + (u.isPremium ? ' ⭐' : '');
    const uEl = document.getElementById('view-username');
    uEl.textContent = u.username ? '@' + u.username : 'Без @username';
    uEl.onclick = () => { if (u.username) { navigator.clipboard.writeText('@' + u.username); notify('Скопировано', '@' + u.username, 'success'); } };
    document.getElementById('view-role').textContent = (u.role === 'admin' ? '👑 Администратор' : '👤 Участник') + (u.isPremium ? ' • ⭐ Sakura Premium' : '');
    document.getElementById('view-bio').textContent = u.bio || 'Нет информации о себе.';
    const phoneBlock = document.getElementById('view-phone-block');
    if (u.privPhone === 'all' && u.phone) { phoneBlock.style.display = 'block'; document.getElementById('view-phone').textContent = u.phone; }
    else phoneBlock.style.display = 'none';

    const writeBtn = document.getElementById('write-user-btn');
    writeBtn.style.display = (uid === user.uid || u.privDm === 'nobody') ? 'none' : 'block';
    writeBtn.onclick = () => {
      userModal.style.display = 'none';
      const roomId = [user.uid, uid].sort().join('_');
      switchChat(roomId, u.name + (u.isPremium ? ' ⭐' : ''), u.username ? '@' + u.username : 'Личный чат', document.querySelector('[data-chat="' + roomId + '"]'), uid);
    };
    userModal.style.display = 'flex';
  }

  const groupsApi = setupGroups({ db, dbMod, user, notify, openUserCard, switchChat, getAllUsers: () => allUsers, getCurrentChatId: () => currentChatId });
  const chatList = document.getElementById('chat-list');

  document.querySelectorAll('.folder-btn').forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll('.folder-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.folder;
      chatList.querySelectorAll('.chat-item').forEach(item => { item.style.display = (f === 'all' || item.dataset.type === f) ? 'flex' : 'none'; });
    };
  });

  document.getElementById('search-users').oninput = (e) => {
    const q = e.target.value.trim().toLowerCase();
    chatList.querySelectorAll('.search-extra').forEach(el => el.remove());
    chatList.querySelectorAll('.chat-item').forEach(el => { el.style.display = (!q || el.textContent.toLowerCase().includes(q)) ? 'flex' : 'none'; });
    if (!q) return;

    Object.values(groupsApi.getAllGroups()).forEach(g => {
      if (!g.isPublic || (g.members && g.members[user.uid])) return;
      if (g.title.toLowerCase().includes(q)) {
        const div = document.createElement('div');
        div.className = 'chat-item search-extra';
        div.innerHTML = '<div class="avatar">🌍</div><div class="chat-info"><div class="chat-name">' + g.title + '</div><div class="chat-sub">Публичное сообщество</div></div>';
        div.onclick = () => switchChat('grp_' + g.id, (g.type === 'channel' ? '📢 ' : '👥 ') + g.title, 'Публичное сообщество', null, null);
        chatList.appendChild(div);
      }
    });
  };
  dbMod.onValue(dbMod.ref(db, 'users'), (snap) => {
    allUsers = snap.val() || {};
    if (allUsers[user.uid]) myProfile = allUsers[user.uid];
    chatList.querySelectorAll('.user-contact').forEach(el => el.remove());

    Object.values(allUsers).forEach(u => {
      if (!u.uid || u.uid === user.uid) return;
      const roomId = [user.uid, u.uid].sort().join('_');
      const star = u.isPremium ? ' ⭐' : '';
      const dot = (u.online === true && !u.hideOnline) ? ' 🟢' : '';
      const div = document.createElement('div');
      div.className = 'chat-item user-contact' + (currentChatId === roomId ? ' active' : '');
      div.dataset.chat = roomId; div.dataset.type = 'private';
      div.innerHTML = '<div class="avatar">' + (u.name || 'U')[0].toUpperCase() + '</div><div class="chat-info"><div class="chat-name">' + u.name + star + dot + '</div><div class="chat-sub">' + (u.username ? '@' + u.username : 'Участник') + '</div></div>';
      div.onclick = () => switchChat(roomId, u.name + star, u.username ? '@' + u.username : 'Личный чат', div, u.uid);
      chatList.appendChild(div);
    });
  });

  chatList.querySelector('[data-chat="saved"]').onclick = (e) => switchChat('saved', '🔖 Избранное', 'личные заметки и сохранённые сообщения', e.currentTarget, null);
  chatList.querySelector('[data-chat="sakura_bot"]').onclick = (e) => switchChat('sakura_bot', '🌸 Sakura ✔', 'официальные уведомления и поддержка', e.currentTarget, null);
  chatList.querySelector('[data-chat="sakura_ai"]').onclick = (e) => switchChat('sakura_ai', '✨ Sakura AI', 'умный помощник по приложению', e.currentTarget, null);
  chatList.querySelector('[data-chat="global"]').onclick = (e) => switchChat('global', '🌺 Общий чат Sakura', 'все участники пространства', e.currentTarget, null);

  document.getElementById('chat-header-info').onclick = () => {
    if (activePeerUid) openUserCard(activePeerUid);
    else if (currentChatId.startsWith('grp_')) groupsApi.openGroupInfo(currentChatId.replace('grp_', ''));
  };

  function getPaths(chatId) {
    if (chatId === 'saved') return { msgs: 'saved_messages/' + user.uid, pin: 'pinned/saved_' + user.uid };
    if (chatId === 'sakura_bot') return { msgs: 'system_bot/' + user.uid, pin: 'pinned/bot_' + user.uid };
    if (chatId === 'sakura_ai') return { msgs: 'ai_chats/' + user.uid, pin: 'pinned/ai_' + user.uid };
    if (chatId === 'global') return { msgs: 'messages', pin: 'pinned/global' };
    if (chatId.startsWith('grp_')) { const gid = chatId.replace('grp_', ''); return { msgs: 'group_messages/' + gid, pin: 'groups/' + gid + '/pinned' }; }
    return { msgs: 'private_chats/' + chatId, pin: 'pinned/' + chatId };
  }

  function switchChat(chatId, title, sub, activeEl, peerUid) {
    currentChatId = chatId; activePeerUid = peerUid; cancelReplyEdit();
    document.getElementById('current-chat-title').textContent = title;
    document.getElementById('current-chat-sub').textContent = sub;
    chatList.querySelectorAll('.chat-item').forEach(i => i.classList.remove('active'));
    if (activeEl) activeEl.classList.add('active');

    const inputBar = document.getElementById('input-bar');
    const roBar = document.getElementById('channel-readonly-bar');
    if (chatId.startsWith('grp_')) {
      const g = groupsApi.getAllGroups()[chatId.replace('grp_', '')];
      const role = g && g.members && g.members[user.uid];
      if (!role && g && g.isPublic) { inputBar.style.display = 'none'; roBar.style.display = 'block'; roBar.textContent = '🌍 Нажмите на название сверху, чтобы вступить'; }
      else if (g && g.type === 'channel' && role !== 'owner' && role !== 'admin') { inputBar.style.display = 'none'; roBar.style.display = 'block'; roBar.textContent = '📢 Публиковать в канале могут только администраторы'; }
      else { inputBar.style.display = 'flex'; roBar.style.display = 'none'; }
    } else { inputBar.style.display = 'flex'; roBar.style.display = 'none'; }
    loadMessages(chatId);
  }
  const messagesDiv = document.getElementById('messages');
  const replyBar = document.getElementById('reply-bar');
  function cancelReplyEdit() { replyContext = null; editMsgKey = null; replyBar.style.display = 'none'; }
  document.getElementById('cancel-reply').onclick = cancelReplyEdit;

  function formatTelegramText(raw) {
    if (!raw) return '';
    if (/^<(img|video|audio|div)\b/i.test(raw) || raw.startsWith('🎤 Голосовое') || raw.startsWith('📄 Файл:')) {
      return raw.replace(/⚡/g, '⚛️');
    }
    let s = raw
      .replace(/⚡/g, '⚛️')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/```([\s\S]*?)```/g, '<pre class="tg-pre-code">$1</pre>')
      .replace(/`([^`]+)`/g, '<code style="background:rgba(0,0,0,0.18);padding:1px 5px;border-radius:5px;font-family:monospace;font-size:0.9em;">$1</code>')
      .replace(/^&gt;\s?(.*)$/gm, '<div class="tg-quote-block">$1</div>')
      .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
      .replace(/\*([^*]+)\*/g, '<i>$1</i>')
      .replace(/__([^_]+)__/g, '<u>$1</u>')
      .replace(/~~([^~]+)~~/g, '<s>$1</s>')
      .replace(/\|\|([^|]+)\|\|/g, '<span class="tg-spoiler" onclick="this.classList.toggle(\'open\')" title="Показать" style="background:rgba(148,163,184,0.45);color:transparent;border-radius:5px;padding:0 5px;cursor:pointer;transition:0.2s;">$1</span>')
      .replace(/(^|\s)(@[a-zA-Z0-9_]{3,20})/g, '$1<span class="tg-mention">$2</span>')
      .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline;">$1</a>');
    return s.replace(/\n/g, '<br>');
  }

  document.getElementById('msg-input').addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && !e.target.value.trim()) {
      const myMsgs = Array.from(messagesDiv.querySelectorAll('.msg.mine[data-key]'));
      const last = myMsgs[myMsgs.length - 1];
      if (last) { e.preventDefault(); last.querySelector('.act-edit')?.click(); }
    }
  });

  function loadMessages(chatId) {
    if (unsubMessages) unsubMessages();
    if (unsubPin) unsubPin();
    const { msgs: path, pin: pinPath } = getPaths(chatId);

    const pinBar = document.getElementById('pinned-bar');
    unsubPin = dbMod.onValue(dbMod.ref(db, pinPath), (s) => {
      if (s.exists()) { pinBar.style.display = 'flex'; document.getElementById('pinned-text').textContent = s.val().sender + ': ' + s.val().text; }
      else pinBar.style.display = 'none';
    });
    document.getElementById('unpin-btn').onclick = () => dbMod.remove(dbMod.ref(db, pinPath));

    unsubMessages = dbMod.onValue(dbMod.ref(db, path), (snap) => {
      messagesDiv.innerHTML = '';
      const data = snap.val() || {};
      const entries = Object.entries(data);

      if (entries.length === 0) {
        const emptyBox = document.createElement('div');
        emptyBox.className = 'tg-empty-chat';
        emptyBox.innerHTML = '<b>Здесь пока нет сообщений...</b>Отправьте первое сообщение или нажмите сюда, чтобы поздороваться 👋';
        emptyBox.onclick = () => {
          const inp = document.getElementById('msg-input');
          inp.value = 'Привет! 👋';
          inp.dispatchEvent(new Event('input'));
          document.getElementById('send-btn')?.click();
        };
        messagesDiv.appendChild(emptyBox);
        return;
      }

      const showSec = myProfile.isPremium && localStorage.getItem('prem-seconds') === 'true';
      let lastDateLabel = '';

      entries.forEach(([key, m]) => {
        const dateLabel = m.dateLabel || 'Сегодня';
        if (dateLabel !== lastDateLabel) {
          lastDateLabel = dateLabel;
          const dPill = document.createElement('div');
          dPill.className = 'tg-date-pill';
          dPill.textContent = dateLabel;
          messagesDiv.appendChild(dPill);
        }

        const isMine = m.uid === user.uid;
        const uInfo = allUsers[m.uid] || {};
        const senderName = m.uid === 'sakura_system' ? '🌸 Sakura ✔' : (m.uid === 'sakura_ai' ? '✨ Sakura AI' : ((uInfo.name || m.sender || 'Участник') + (uInfo.isPremium ? ' ⭐' : '')));
        const nameCol = uInfo.nameColor || 'var(--sk-accent, #38bdf8)';

        const div = document.createElement('div');
        div.className = 'msg' + (isMine ? ' mine' : '');
        div.dataset.key = key;

        const quoteHtml = m.replyTo ? '<div class="reply-quote"><b>' + m.replyTo.sender + ':</b> ' + formatTelegramText(m.replyTo.text) + '</div>' : '';
        const actsHtml = '<span class="msg-actions"><span class="msg-act act-pin" title="Закрепить"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg></span><span class="msg-act act-reply" title="Ответить"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 17 4 12 9 7"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/></svg></span>' + (isMine ? '<span class="msg-act act-edit" title="Изменить"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></span>' : '') + ((isMine || myProfile.role === 'admin') ? '<span class="msg-act act-del" title="Удалить"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg></span>' : '') + '</span>';

        const reacts = m.reactions || {};
        const emojis = ['🌸', '❤️', '👍', '😂', '🔥', '😮'];
        const hoverPickerHtml = '<div class="reactions-row">' + emojis.map(em => '<button class="react-pill" data-em="' + em + '">' + em + '</button>').join('') + '</div>';
        const activeReacts = emojis.filter(em => reacts[em] && Object.keys(reacts[em]).length > 0);
        const chosenHtml = activeReacts.length
          ? '<div class="msg-chosen-reacts">' + activeReacts.map(em => {
              const uMap = reacts[em] || {};
              const cnt = Object.keys(uMap).length;
              return '<button class="react-pill' + (uMap[user.uid] ? ' active' : '') + '" data-em="' + em + '">' + em + ' ' + cnt + '</button>';
            }).join('') + '</div>'
          : '';

        const readers = Object.keys(m.readBy || {}).filter(id => id !== user.uid);
        const isRead = readers.length > 0 || chatId === 'saved' || chatId === 'sakura_ai' || chatId === 'sakura_bot';
        const checksHtml = isMine ? '<span style="color:' + (isRead ? '#38bdf8' : 'inherit') + ';font-weight:700;margin-left:3px;">' + (isRead ? '✓✓' : '✓') + '</span>' : '';
        const timeStr = (m.edited ? 'изм. ' : '') + (showSec && m.timeFull ? m.timeFull : (m.time || '')) + checksHtml;

        div.innerHTML = hoverPickerHtml + actsHtml + '<div class="msg-sender-row"><b class="sender-link" style="color:' + nameCol + ';">' + senderName + '</b></div>' + quoteHtml + '<div class="msg-body-wrap">' + formatTelegramText(m.text) + '<span class="msg-meta-bottom">' + timeStr + '</span></div>' + chosenHtml;

        div.querySelector('.sender-link')?.addEventListener('click', () => openUserCard(m.uid));
        div.querySelector('.act-pin').onclick = () => dbMod.set(dbMod.ref(db, pinPath), { sender: senderName, text: m.text });
        div.querySelector('.act-reply').onclick = () => { editMsgKey = null; replyContext = { sender: senderName, text: m.text }; document.getElementById('reply-bar-title').textContent = 'Ответ ' + senderName; document.getElementById('reply-bar-text').textContent = m.text; replyBar.style.display = 'flex'; };
        if (isMine) div.querySelector('.act-edit').onclick = () => { replyContext = null; editMsgKey = key; document.getElementById('reply-bar-title').textContent = 'Редактирование'; document.getElementById('reply-bar-text').textContent = m.text; document.getElementById('msg-input').value = m.text; replyBar.style.display = 'flex'; };
        const delBtn = div.querySelector('.act-del');
        if (delBtn) delBtn.onclick = () => dbMod.remove(dbMod.ref(db, path + '/' + key));

        div.querySelectorAll('.react-pill').forEach(btn => {
          btn.onclick = () => {
            const em = btn.dataset.em;
            const rRef = dbMod.ref(db, path + '/' + key + '/reactions/' + em + '/' + user.uid);
            if (reacts[em] && reacts[em][user.uid]) dbMod.remove(rRef);
            else dbMod.set(rRef, true);
          };
        });
        messagesDiv.appendChild(div);
      });

      const isGhost = myProfile.isPremium && localStorage.getItem('prem-ghost') === 'true';
      if (!isGhost) {
        entries.forEach(([key, m]) => {
          if (m.uid && m.uid !== user.uid && (!m.readBy || !m.readBy[user.uid])) {
            dbMod.set(dbMod.ref(db, path + '/' + key + '/readBy/' + user.uid), true);
          }
        });
      }

      messagesDiv.scrollTop = messagesDiv.scrollHeight;
    });
  }
  loadMessages('global');

  const sendMessage = async () => {
    const input = document.getElementById('msg-input');
    const text = input.value.trim();
    if (!text) return;
    const { msgs: path } = getPaths(currentChatId);
    const now = new Date();
    const dateLabel = now.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
    const timeObj = { time: now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }), timeFull: now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) };

    if (editMsgKey) {
      await dbMod.update(dbMod.ref(db, path + '/' + editMsgKey), { text, edited: true });
    } else {
      await dbMod.push(dbMod.ref(db, path), {
        sender: myProfile.name,
        uid: user.uid,
        text,
        replyTo: replyContext,
        dateLabel,
        readBy: { [user.uid]: true },
        ...timeObj
      });
      if (currentChatId === 'sakura_ai') {
        const reply = askSakuraAI(text);
        setTimeout(() => dbMod.push(dbMod.ref(db, path), {
          sender: '✨ Sakura AI',
          uid: 'sakura_ai',
          text: reply,
          dateLabel,
          ...timeObj
        }), 400);
      } else if (currentChatId === 'sakura_bot') {
        setTimeout(() => pushSystemBotMessage(db, dbMod, user.uid, '📨 Ваше обращение принято службой поддержки Sakura! Оператор рассмотрит его в ближайшее время.'), 500);
      }
    }
    input.value = '';
    cancelReplyEdit();
  };

  document.getElementById('send-btn').onclick = sendMessage;
  document.getElementById('msg-input').onkeypress = (e) => {
    if (e.key === 'Enter') sendMessage();
  };
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js');
