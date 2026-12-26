import { WALLPAPERS, applyWallpaper } from './wallpapers.js';
import { setupGroups } from './groups.js';
import { askSakuraAI, pushSystemBotMessage } from './ai_bot.js';

const base = "https://" + ["www", "gstatic", "com"].join(".") + "/firebasejs/10.12.2/";
const { initializeApp } = await import(base + "firebase-app.js");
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

const app = initializeApp(firebaseConfig);
const auth = authMod.getAuth(app);
const db = dbMod.getDatabase(app);

function notify(title, text, type = 'info') {
  const box = document.getElementById('toast-container');
  if (!box) return;
  const card = document.createElement('div');
  card.className = 'toast-card ' + type;
  card.innerHTML = `<div class="toast-title">${title}</div><div class="toast-body">${text}</div>`;
  box.appendChild(card);
  setTimeout(() => { card.style.opacity = '0'; setTimeout(() => card.remove(), 300); }, 4200);
}

const savedWp = localStorage.getItem('chat-wp') || 'sakura-live';
applyWallpaper(savedWp);
const quickSelect = document.getElementById('quick-wp-select');
if (quickSelect) {
  WALLPAPERS.forEach(w => { const o = document.createElement('option'); o.value = w.id; o.textContent = w.name; quickSelect.appendChild(o); });
  quickSelect.value = savedWp;
  quickSelect.onchange = () => applyWallpaper(quickSelect.value);
}

function normalizeUsername(raw) { return raw.trim().replace(/^@+/, '').toLowerCase(); }
function isValidUsername(u) { return /^[a-z0-9_]{3,20}$/.test(u); }

async function isUsernameTaken(cleanUser, currentUid = null) {
  const snap = await dbMod.get(dbMod.ref(db, 'usernames/' + cleanUser));
  if (snap.exists() && snap.val() !== currentUid) return true;
  const usersSnap = await dbMod.get(dbMod.ref(db, 'users'));
  if (!usersSnap.exists()) return false;
  return Object.values(usersSnap.val()).some(u => u.uid !== currentUid && (u.username || '').toLowerCase() === cleanUser);
}

const isChatPage = window.location.pathname.includes('p1.html');

if (!isChatPage && authMod.isSignInWithEmailLink(auth, window.location.href)) {
  let savedEmail = localStorage.getItem('pendingEmail') || window.prompt('Подтвердите вашу почту для завершения входа:');
  if (savedEmail) {
    authMod.signInWithEmailLink(auth, savedEmail, window.location.href).then(async (res) => {
      const pendingReg = JSON.parse(localStorage.getItem('pendingReg') || 'null');
      if (pendingReg && pendingReg.username) {
        await dbMod.set(dbMod.ref(db, 'usernames/' + pendingReg.username), res.user.uid);
        await dbMod.set(dbMod.ref(db, 'users/' + res.user.uid), {
          uid: res.user.uid, name: pendingReg.name, username: pendingReg.username,
          phone: '', bio: '', privPhone: 'nobody', privDm: 'all', role: 'user', isPremium: false
        });
      }
      localStorage.removeItem('pendingEmail');
      localStorage.removeItem('pendingReg');
      window.location.href = 'p1.html';
    }).catch(e => notify('Ошибка ссылки', e.message, 'error'));
  }
}

authMod.onAuthStateChanged(auth, (user) => {
  if (user && !isChatPage) window.location.href = 'p1.html';
  else if (!user && isChatPage) window.location.href = 'index.html';
  else if (user && isChatPage) initMessenger(user);
});
if (!isChatPage) {
  let authChannel = 'email';
  let isRegMode = false;
  let confirmationResult = null;

  const modeEmail = document.getElementById('mode-email');
  const modePhone = document.getElementById('mode-phone');
  const emailBlock = document.getElementById('email-block');
  const phoneBlock = document.getElementById('phone-block');
  const tabLogin = document.getElementById('tab-login');
  const tabReg = document.getElementById('tab-reg');
  const regFields = document.getElementById('reg-fields');

  modeEmail.onclick = () => { authChannel = 'email'; modeEmail.classList.add('active'); modePhone.classList.remove('active'); emailBlock.style.display = 'flex'; phoneBlock.style.display = 'none'; };
  modePhone.onclick = () => { authChannel = 'phone'; modePhone.classList.add('active'); modeEmail.classList.remove('active'); phoneBlock.style.display = 'flex'; emailBlock.style.display = 'none'; };
  tabLogin.onclick = () => { isRegMode = false; tabLogin.classList.add('active'); tabReg.classList.remove('active'); regFields.style.display = 'none'; };
  tabReg.onclick = () => { isRegMode = true; tabReg.classList.add('active'); tabLogin.classList.remove('active'); regFields.style.display = 'flex'; };

  document.getElementById('submit-auth').onclick = async () => {
    let regData = null;
    if (isRegMode) {
      const nick = document.getElementById('reg-nick').value.trim();
      const cleanUser = normalizeUsername(document.getElementById('reg-username').value);
      if (!nick) return notify('Укажите имя', 'Введите отображаемое имя.', 'error');
      if (!isValidUsername(cleanUser)) return notify('Неверный @username', 'Латинские буквы, цифры и _ (3–20 символов).', 'error');
      if (await isUsernameTaken(cleanUser)) return notify('Имя занято', `Юзернейм @${cleanUser} уже занят.`, 'error');
      regData = { name: nick, username: cleanUser };
    }

    try {
      if (authChannel === 'email') {
        const email = document.getElementById('auth-email').value.trim();
        if (!email) return notify('Введите почту', 'Укажите ваш email.', 'error');
        const actionSettings = { url: window.location.origin + window.location.pathname, handleCodeInApp: true };
        await authMod.sendSignInLinkToEmail(auth, email, actionSettings);
        localStorage.setItem('pendingEmail', email);
        if (regData) localStorage.setItem('pendingReg', JSON.stringify(regData));
        notify('Письмо отправлено!', `Перейдите по ссылке из письма на ${email} (проверьте Спам), чтобы войти без пароля.`, 'success');
      } else {
        const phone = document.getElementById('auth-phone').value.trim();
        if (!phone) return notify('Введите номер', 'Укажите телефон в формате +380...', 'error');
        if (!window.recaptchaVerifier) {
          window.recaptchaVerifier = new authMod.RecaptchaVerifier(auth, 'recaptcha-container', { size: 'invisible' });
        }
        confirmationResult = await authMod.signInWithPhoneNumber(auth, phone, window.recaptchaVerifier);
        if (regData) localStorage.setItem('pendingReg', JSON.stringify(regData));
        document.getElementById('sms-code-block').style.display = 'flex';
        notify('SMS отправлено', `Введите код подтверждения, отправленный на ${phone}.`, 'success');
      }
    } catch (e) { notify('Ошибка', e.message, 'error'); }
  };

  document.getElementById('verify-sms-btn').onclick = async () => {
    const code = document.getElementById('sms-code').value.trim();
    if (!code || !confirmationResult) return;
    try {
      const res = await confirmationResult.confirm(code);
      const pendingReg = JSON.parse(localStorage.getItem('pendingReg') || 'null');
      if (pendingReg && pendingReg.username) {
        await dbMod.set(dbMod.ref(db, 'usernames/' + pendingReg.username), res.user.uid);
        await dbMod.set(dbMod.ref(db, 'users/' + res.user.uid), {
          uid: res.user.uid, name: pendingReg.name, username: pendingReg.username,
          phone: res.user.phoneNumber || '', bio: '', privPhone: 'nobody', privDm: 'all', role: 'user', isPremium: false
        });
      }
      localStorage.removeItem('pendingReg');
      window.location.href = 'p1.html';
    } catch (e) { notify('Неверный код', e.message, 'error'); }
  };
}

function maskEmail(email) {
  if (!email) return 'Не привязана';
  const [name, domain] = email.split('@');
  return name.slice(0, 2) + '••••@' + domain;
}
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
    await pushSystemBotMessage(db, dbMod, user.uid, `🔐 Новый вход в аккаунт @${myProfile.username || 'user'}. Код подтверждения сессии: ${code}.`);
  }

  const onlineRef = dbMod.ref(db, 'users/' + user.uid + '/online');
  dbMod.set(onlineRef, true);
  dbMod.onDisconnect(onlineRef).set(Date.now());

  function applyPrefs() {
    document.documentElement.style.setProperty('--msg-font', localStorage.getItem('chat-font') || '15px');
    document.body.classList.toggle('compact-chats', localStorage.getItem('prem-compact') === 'true');
  }
  applyPrefs();

  const userModal = document.getElementById('user-modal');
  document.getElementById('close-user-modal').onclick = () => userModal.style.display = 'none';
  function openUserCard(uid) {
    if (uid === 'sakura_system' || uid === 'sakura_ai') return;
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
      switchChat(roomId, u.name + (u.isPremium ? ' ⭐' : ''), u.username ? '@' + u.username : 'Личный чат', document.querySelector(`[data-chat="${roomId}"]`), uid);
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
        div.innerHTML = `<div class="avatar">🌍</div><div class="chat-info"><div class="chat-name">${g.title}</div><div class="chat-sub">Публичное сообщество</div></div>`;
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
      if (u.uid === user.uid) return;
      const roomId = [user.uid, u.uid].sort().join('_');
      const star = u.isPremium ? ' ⭐' : '';
      const dot = (u.online === true && !u.hideOnline) ? ' 🟢' : '';
      const div = document.createElement('div');
      div.className = 'chat-item user-contact' + (currentChatId === roomId ? ' active' : '');
      div.dataset.chat = roomId; div.dataset.type = 'private';
      div.innerHTML = `<div class="avatar">${(u.name || 'U')[0].toUpperCase()}</div><div class="chat-info"><div class="chat-name">${u.name}${star}${dot}</div><div class="chat-sub">${u.username ? '@' + u.username : 'Участник'}</div></div>`;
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
      return raw;
    }
    let s = raw
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/`([^`]+)`/g, '<code style="background:rgba(0,0,0,0.14);padding:2px 6px;border-radius:6px;font-family:monospace;font-size:0.9em;">$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
      .replace(/\*([^*]+)\*/g, '<i>$1</i>')
      .replace(/~~([^~]+)~~/g, '<s>$1</s>')
      .replace(/\|\|([^|]+)\|\|/g, '<span class="tg-spoiler" onclick="this.classList.toggle(\'open\')" title="Показать" style="background:rgba(128,128,128,0.45);color:transparent;border-radius:6px;padding:0 5px;cursor:pointer;transition:0.2s;">$1</span>')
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
      if (s.exists()) { pinBar.style.display = 'flex'; document.getElementById('pinned-text').textContent = `${s.val().sender}: ${s.val().text}`; }
      else pinBar.style.display = 'none';
    });
    document.getElementById('unpin-btn').onclick = () => dbMod.remove(dbMod.ref(db, pinPath));

    unsubMessages = dbMod.onValue(dbMod.ref(db, path), (snap) => {
      messagesDiv.innerHTML = '';
      const data = snap.val() || {};
      const showSec = myProfile.isPremium && localStorage.getItem('prem-seconds') === 'true';

      Object.entries(data).forEach(([key, m]) => {
        const isMine = m.uid === user.uid;
        const uInfo = allUsers[m.uid] || {};
        const senderName = m.uid === 'sakura_system' ? '🌸 Sakura ✔' : (m.uid === 'sakura_ai' ? '✨ Sakura AI' : ((uInfo.name || m.sender || 'Участник') + (uInfo.isPremium ? ' ⭐' : '')));
        const div = document.createElement('div');
        div.className = 'msg' + (isMine ? ' mine' : '');
        div.dataset.key = key;
        div.style.fontSize = 'var(--msg-font, 15px)';

        const quoteHtml = m.replyTo ? `<div class="reply-quote"><b>${m.replyTo.sender}:</b> ${formatTelegramText(m.replyTo.text)}</div>` : '';
        const actsHtml = `<span class="msg-actions"><span class="msg-act act-pin" title="Закрепить"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg></span><span class="msg-act act-reply" title="Ответить"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 17 4 12 9 7"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/></svg></span>${isMine ? '<span class="msg-act act-edit" title="Изменить"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></span>' : ''}${(isMine || myProfile.role === 'admin') ? '<span class="msg-act act-del" title="Удалить"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg></span>' : ''}</span>`;

        const reacts = m.reactions || {};
        const emojis = ['🌸', '❤️', '👍', '😂', '🔥', '😮'];
        const hoverPickerHtml = `<div class="reactions-row">${emojis.map(em => `<button class="react-pill" data-em="${em}">${em}</button>`).join('')}</div>`;
        const activeReacts = emojis.filter(em => reacts[em] && Object.keys(reacts[em]).length > 0);
        const chosenHtml = activeReacts.length
          ? `<div class="msg-chosen-reacts">${activeReacts.map(em => {
              const uMap = reacts[em] || {};
              const cnt = Object.keys(uMap).length;
              return `<button class="react-pill${uMap[user.uid] ? ' active' : ''}" data-em="${em}">${em} ${cnt}</button>`;
            }).join('')}</div>`
          : '';

        div.innerHTML = `${hoverPickerHtml}<div class="msg-top"><b class="sender-link">${senderName}</b><span>${m.edited ? 'изм. ' : ''}${showSec && m.timeFull ? m.timeFull : (m.time || '')}${actsHtml}</span></div>${quoteHtml}<div>${formatTelegramText(m.text)}</div>${chosenHtml}`;

        div.querySelector('.sender-link').onclick = () => openUserCard(m.uid);
        div.querySelector('.act-pin').onclick = () => dbMod.set(dbMod.ref(db, pinPath), { sender: senderName, text: m.text });
        div.querySelector('.act-reply').onclick = () => { editMsgKey = null; replyContext = { sender: senderName, text: m.text }; document.getElementById('reply-bar-title').textContent = 'Ответ ' + senderName; document.getElementById('reply-bar-text').textContent = m.text; replyBar.style.display = 'flex'; };
        if (isMine) div.querySelector('.act-edit').onclick = () => { replyContext = null; editMsgKey = key; document.getElementById('reply-bar-title').textContent = 'Редактирование'; document.getElementById('reply-bar-text').textContent = m.text; document.getElementById('msg-input').value = m.text; replyBar.style.display = 'flex'; };
        const delBtn = div.querySelector('.act-del');
        if (delBtn) delBtn.onclick = () => dbMod.remove(dbMod.ref(db, path + '/' + key));

        div.querySelectorAll('.react-pill').forEach(btn => {
          btn.onclick = () => {
            const em = btn.dataset.em;
            const rRef = dbMod.ref(db, `${path}/${key}/reactions/${em}/${user.uid}`);
            if (reacts[em] && reacts[em][user.uid]) dbMod.remove(rRef);
            else dbMod.set(rRef, true);
          };
        });
        messagesDiv.appendChild(div);
      });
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
    const timeObj = { time: now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }), timeFull: now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) };

    if (editMsgKey) {
      await dbMod.update(dbMod.ref(db, path + '/' + editMsgKey), { text, edited: true });
    } else {
      await dbMod.push(dbMod.ref(db, path), { sender: myProfile.name, uid: user.uid, text, replyTo: replyContext, ...timeObj });
      if (currentChatId === 'sakura_ai') {
        const reply = askSakuraAI(text);
        setTimeout(() => dbMod.push(dbMod.ref(db, path), { sender: '✨ Sakura AI', uid: 'sakura_ai', text: reply, ...timeObj }), 400);
      } else if (currentChatId === 'sakura_bot') {
        setTimeout(() => pushSystemBotMessage(db, dbMod, user.uid, '📨 Ваше обращение принято службой поддержки Sakura! Оператор рассмотрит его в ближайшее время.'), 500);
      }
    }
    input.value = ''; cancelReplyEdit();
  };
  document.getElementById('send-btn').onclick = sendMessage;
  document.getElementById('msg-input').onkeypress = (e) => { if (e.key === 'Enter') sendMessage(); };

  const settingsModal = document.getElementById('settings-modal');
  let emailVisible = false;
  const wpGrid = document.getElementById('wp-grid');
  WALLPAPERS.forEach(w => {
    const tile = document.createElement('div');
    tile.className = 'wp-tile' + (w.id === savedWp ? ' active' : '');
    tile.style.background = w.bg; tile.textContent = w.name;
    tile.onclick = () => { wpGrid.querySelectorAll('.wp-tile').forEach(t => t.classList.remove('active')); tile.classList.add('active'); applyWallpaper(w.id); if (quickSelect) quickSelect.value = w.id; };
    wpGrid.appendChild(tile);
  });

  document.querySelectorAll('.nav-item[data-sec]').forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.sec-panel').forEach(p => p.style.display = 'none');
      btn.classList.add('active');
      document.getElementById(btn.dataset.sec).style.display = 'flex';
      document.getElementById('settings-section-title').textContent = btn.textContent.replace(/^[^\s]+\s/, '');
    };
  });

  document.getElementById('open-settings').onclick = () => {
    document.getElementById('nav-avatar').textContent = (myProfile.name || 'U')[0].toUpperCase();
    document.getElementById('nav-name').textContent = myProfile.name + (myProfile.isPremium ? ' ⭐' : '');
    document.getElementById('nav-username').textContent = myProfile.username ? '@' + myProfile.username : 'Задайте @username';
    document.getElementById('set-nick').value = myProfile.name || '';
    document.getElementById('set-username').value = myProfile.username || '';
    document.getElementById('set-bio').value = myProfile.bio || '';
    document.getElementById('set-phone').value = myProfile.phone || '';
    document.getElementById('priv-phone').value = myProfile.privPhone || 'nobody';
    document.getElementById('priv-dm').value = myProfile.privDm || 'all';
    document.getElementById('priv-hide-online').checked = !!myProfile.hideOnline;
    document.getElementById('profile-role').textContent = (myProfile.role === 'admin' ? '👑 Администратор' : '👤 Участник') + (myProfile.isPremium ? ' • ⭐ Sakura Premium' : '');
    emailVisible = false;
    document.getElementById('masked-email').value = maskEmail(user.email);
    document.getElementById('sec-verify-badge').textContent = user.email ? (user.emailVerified ? '✅ Почта подтверждена' : '⚠️ Почта привязана') : 'ℹ️ Почта не привязана';

    const buyBtn = document.getElementById('buy-premium-btn');
    const premBox = document.getElementById('premium-features');
    if (myProfile.isPremium) {
      buyBtn.textContent = '✅ Sakura Premium активен'; premBox.style.display = 'flex';
      document.getElementById('prem-ghost').checked = localStorage.getItem('prem-ghost') === 'true';
      document.getElementById('prem-seconds').checked = localStorage.getItem('prem-seconds') === 'true';
      document.getElementById('prem-compact').checked = localStorage.getItem('prem-compact') === 'true';
    } else { buyBtn.textContent = 'Активировать за 0$'; premBox.style.display = 'none'; }
    settingsModal.style.display = 'flex';
  };
  document.getElementById('close-settings').onclick = () => settingsModal.style.display = 'none';

  document.getElementById('buy-premium-btn').onclick = async () => {
    if (myProfile.isPremium) return notify('Уже активно', 'У вас уже подключён Sakura Premium ⭐', 'info');
    await dbMod.update(userRef, { isPremium: true }); myProfile.isPremium = true;
    document.getElementById('buy-premium-btn').textContent = '✅ Sakura Premium активен';
    document.getElementById('premium-features').style.display = 'flex';
    notify('⭐ Sakura Premium активирован!', 'Подписка за 0$ успешно подключена.', 'success');
  };

  document.getElementById('toggle-email-btn').onclick = () => {
    if (!user.email) return;
    emailVisible = !emailVisible;
    document.getElementById('masked-email').value = emailVisible ? user.email : maskEmail(user.email);
  };

  document.getElementById('save-profile-btn').onclick = async () => {
    const name = document.getElementById('set-nick').value.trim();
    const cleanUser = normalizeUsername(document.getElementById('set-username').value);
    if (!name) return notify('Ошибка', 'Имя не может быть пустым.', 'error');
    if (cleanUser) {
      if (!isValidUsername(cleanUser)) return notify('Неверный @username', 'Латиница, цифры и _ (3–20 символов).', 'error');
      if (await isUsernameTaken(cleanUser, user.uid)) return notify('Имя занято', `Юзернейм @${cleanUser} уже занят.`, 'error');
    }
    if (myProfile.username && myProfile.username !== cleanUser) await dbMod.remove(dbMod.ref(db, 'usernames/' + myProfile.username));
    if (cleanUser) await dbMod.set(dbMod.ref(db, 'usernames/' + cleanUser), user.uid);

    const updates = { name, username: cleanUser, bio: document.getElementById('set-bio').value.trim(), phone: document.getElementById('set-phone').value.trim(), privPhone: document.getElementById('priv-phone').value, privDm: document.getElementById('priv-dm').value, hideOnline: document.getElementById('priv-hide-online').checked };
    await dbMod.update(userRef, updates);
    await authMod.updateProfile(user, { displayName: name });
    myProfile = { ...myProfile, ...updates };
    localStorage.setItem('chat-font', document.getElementById('set-font-size').value);
    localStorage.setItem('prem-ghost', document.getElementById('prem-ghost').checked);
    localStorage.setItem('prem-seconds', document.getElementById('prem-seconds').checked);
    localStorage.setItem('prem-compact', document.getElementById('prem-compact').checked);
    applyPrefs();
    notify('Сохранено', 'Настройки профиля применены.', 'success');
  };

  document.getElementById('bind-email-btn').onclick = async () => {
    const newEmail = document.getElementById('set-new-email').value.trim();
    if (!newEmail) return notify('Введите почту', 'Укажите новый email.', 'error');
    try { await authMod.verifyBeforeUpdateEmail(user, newEmail); notify('Отправлено', `Подтвердите почту по ссылке в письме на ${newEmail}.`, 'success'); }
    catch (e) { notify('Ошибка', e.message, 'error'); }
  };

  document.getElementById('logout-btn').onclick = () => authMod.signOut(auth);
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js');
