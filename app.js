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

// Обои
const themeSelect = document.getElementById('theme-select');
const savedTheme = localStorage.getItem('chat-theme') || 'theme-gradient';
document.body.className = savedTheme;
if (themeSelect) {
  themeSelect.value = savedTheme;
  themeSelect.onchange = () => {
    document.body.className = themeSelect.value;
    localStorage.setItem('chat-theme', themeSelect.value);
  };
}

const isChatPage = window.location.pathname.includes('p1.html');

authMod.onAuthStateChanged(auth, async (user) => {
  if (user && !isChatPage) window.location.href = 'p1.html';
  else if (!user && isChatPage) window.location.href = 'index.html';
  else if (user && isChatPage) initMessenger(user);
});

// Экран входа и регистрации (index.html)
if (!isChatPage) {
  let isRegMode = false;
  const tabLogin = document.getElementById('tab-login');
  const tabReg = document.getElementById('tab-reg');
  const regFields = document.getElementById('reg-fields');
  const submitBtn = document.getElementById('submit-auth');
  const statusEl = document.getElementById('auth-status');

  tabLogin.onclick = () => {
    isRegMode = false; tabLogin.classList.add('active'); tabReg.classList.remove('active');
    regFields.style.display = 'none'; submitBtn.textContent = 'Войти';
  };
  tabReg.onclick = () => {
    isRegMode = true; tabReg.classList.add('active'); tabLogin.classList.remove('active');
    regFields.style.display = 'flex'; submitBtn.textContent = 'Создать аккаунт';
  };

  submitBtn.onclick = async () => {
    const email = document.getElementById('auth-email').value.trim();
    const pass = document.getElementById('auth-pass').value;
    statusEl.textContent = '';

    try {
      if (isRegMode) {
        const nick = document.getElementById('reg-nick').value.trim();
        const username = document.getElementById('reg-username').value.trim().replace('@', '');
        const phone = document.getElementById('reg-phone').value.trim();
        if (!nick) return statusEl.textContent = 'Введите никнейм (он будет виден вместо почты)';

        const cred = await authMod.createUserWithEmailAndPassword(auth, email, pass);
        await authMod.updateProfile(cred.user, { displayName: nick });
        await dbMod.set(dbMod.ref(db, 'users/' + cred.user.uid), {
          uid: cred.user.uid,
          name: nick,
          username: username || ('user_' + Date.now().toString().slice(-4)),
          phone: phone,
          bio: '',
          privPhone: 'nobody',
          privDm: 'all',
          role: 'user'
        });
        await authMod.sendEmailVerification(cred.user);
      } else {
        await authMod.signInWithEmailAndPassword(auth, email, pass);
      }
    } catch (e) { statusEl.textContent = e.message; }
  };

  document.getElementById('reset-pass').onclick = async () => {
    const email = document.getElementById('auth-email').value.trim();
    if (!email) return statusEl.textContent = 'Введите почту для сброса пароля';
    await authMod.sendPasswordResetEmail(auth, email);
    statusEl.style.color = 'green';
    statusEl.textContent = 'Письмо отправлено на ' + email;
  };
}
function maskEmail(email) {
  if (!email) return '***';
  const [name, domain] = email.split('@');
  return name.slice(0, 2) + '****@' + domain;
}

async function initMessenger(user) {
  let currentChatId = 'global';
  let activePeerUid = null;
  let allUsers = {};
  let unsubMessages = null;

  // Загружаем или создаём профиль в базе (чтобы старые аккаунты тоже подтянулись)
  const userRef = dbMod.ref(db, 'users/' + user.uid);
  const snap = await dbMod.get(userRef);
  let myProfile = snap.exists() ? snap.val() : {
    uid: user.uid,
    name: user.displayName || ('User_' + user.uid.slice(0, 4)),
    username: 'user_' + user.uid.slice(0, 5),
    phone: '', bio: '', privPhone: 'nobody', privDm: 'all', role: 'user'
  };
  if (!snap.exists()) await dbMod.set(userRef, myProfile);

  // Окно подтверждения почты
  const verifyModal = document.getElementById('verify-modal');
  const verifyStatus = document.getElementById('verify-status');
  function openVerifyWindow() {
    document.getElementById('verify-email-text').textContent = 'Адрес: ' + user.email;
    verifyStatus.textContent = '';
    verifyModal.style.display = 'flex';
  }
  if (!user.emailVerified) {
    document.getElementById('verify-bar').style.display = 'flex';
    openVerifyWindow();
  }
  document.getElementById('open-verify-modal').onclick = openVerifyWindow;
  document.getElementById('close-verify-modal').onclick = () => verifyModal.style.display = 'none';

  document.getElementById('resend-verify-btn').onclick = async () => {
    try {
      await authMod.sendEmailVerification(user);
      verifyStatus.style.color = 'green';
      verifyStatus.textContent = 'Новое письмо отправлено! Проверьте папку Спам.';
    } catch (e) { verifyStatus.style.color = 'red'; verifyStatus.textContent = e.message; }
  };

  document.getElementById('check-verify-btn').onclick = async () => {
    await authMod.reload(user);
    if (auth.currentUser.emailVerified) {
      document.getElementById('verify-bar').style.display = 'none';
      verifyModal.style.display = 'none';
      alert('✅ Почта успешно подтверждена!');
    } else {
      verifyStatus.style.color = 'red';
      verifyStatus.textContent = 'Почта ещё не подтверждена. Перейдите по ссылке в письме!';
    }
  };

  // Просмотр карточки любого пользователя по клику
  const userModal = document.getElementById('user-modal');
  document.getElementById('close-user-modal').onclick = () => userModal.style.display = 'none';

  function openUserCard(uid) {
    const u = allUsers[uid];
    if (!u) return;
    document.getElementById('view-avatar').textContent = (u.name || 'U')[0].toUpperCase();
    document.getElementById('view-name').textContent = u.name;
    document.getElementById('view-username').textContent = '@' + (u.username || 'user');
    document.getElementById('view-role').textContent = u.role === 'admin' ? '👑 Администратор' : '👤 Участник';
    document.getElementById('view-bio').textContent = u.bio || 'Нет информации о себе.';

    const phoneBlock = document.getElementById('view-phone-block');
    if (u.privPhone === 'all' && u.phone) {
      phoneBlock.style.display = 'block';
      document.getElementById('view-phone').textContent = u.phone;
    } else {
      phoneBlock.style.display = 'none';
    }

    const writeBtn = document.getElementById('write-user-btn');
    if (uid === user.uid || u.privDm === 'nobody') {
      writeBtn.style.display = 'none';
    } else {
      writeBtn.style.display = 'block';
      writeBtn.onclick = () => {
        userModal.style.display = 'none';
        const roomId = [user.uid, uid].sort().join('_');
        const item = document.querySelector(`[data-chat="${roomId}"]`);
        switchChat(roomId, u.name, '@' + (u.username || 'user'), item, uid);
      };
    }
    userModal.style.display = 'flex';
  }
  // Загрузка списка контактов (только никнеймы и @username, без почты!)
  const chatList = document.getElementById('chat-list');
  dbMod.onValue(dbMod.ref(db, 'users'), (snap) => {
    allUsers = snap.val() || {};
    if (allUsers[user.uid]) myProfile = allUsers[user.uid];
    chatList.querySelectorAll('.user-contact').forEach(el => el.remove());

    Object.values(allUsers).forEach(u => {
      if (u.uid === user.uid) return;
      const roomId = [user.uid, u.uid].sort().join('_');
      const div = document.createElement('div');
      div.className = 'chat-item user-contact' + (currentChatId === roomId ? ' active' : '');
      div.dataset.chat = roomId;
      div.innerHTML = `
        <div class="avatar">${(u.name || 'U')[0].toUpperCase()}</div>
        <div class="chat-info">
          <div class="chat-name">${u.name}</div>
          <div class="chat-sub">@${u.username || 'user'}</div>
        </div>`;
      div.onclick = () => switchChat(roomId, u.name, '@' + (u.username || 'user'), div, u.uid);
      chatList.appendChild(div);
    });
  });

  const globalItem = chatList.querySelector('[data-chat="global"]');
  globalItem.onclick = () => switchChat('global', '🌸 Общий чат', 'Все участники сервера', globalItem, null);

  document.getElementById('chat-header-info').onclick = () => {
    if (activePeerUid) openUserCard(activePeerUid);
  };

  function switchChat(chatId, title, sub, activeEl, peerUid) {
    currentChatId = chatId;
    activePeerUid = peerUid;
    document.getElementById('current-chat-title').textContent = title;
    document.getElementById('current-chat-sub').textContent = sub;
    chatList.querySelectorAll('.chat-item').forEach(i => i.classList.remove('active'));
    if (activeEl) activeEl.classList.add('active');
    loadMessages(chatId);
  }

  // Сообщения (показывают актуальный никнейм из профиля, клик открывает карточку юзера)
  const messagesDiv = document.getElementById('messages');
  function loadMessages(chatId) {
    if (unsubMessages) unsubMessages();
    messagesDiv.innerHTML = '';
    const path = chatId === 'global' ? 'messages' : 'private_chats/' + chatId;

    unsubMessages = dbMod.onChildAdded(dbMod.ref(db, path), (snap) => {
      const m = snap.val();
      const isMine = m.uid === user.uid;
      const senderName = (allUsers[m.uid] && allUsers[m.uid].name) || m.sender || 'Участник';
      const canDelete = isMine || myProfile.role === 'admin';

      const div = document.createElement('div');
      div.className = 'msg' + (isMine ? ' mine' : '');
      div.innerHTML = `
        <div class="msg-top">
          <b class="sender-link">${senderName}</b>
          <span>${m.time || ''}${canDelete ? ' <span class="del-msg">🗑</span>' : ''}</span>
        </div>
        <div>${m.text}</div>`;

      div.querySelector('.sender-link').onclick = () => openUserCard(m.uid);
      if (canDelete) {
        div.querySelector('.del-msg').onclick = () => {
          dbMod.remove(dbMod.ref(db, path + '/' + snap.key));
          div.remove();
        };
      }
      messagesDiv.appendChild(div);
      messagesDiv.scrollTop = messagesDiv.scrollHeight;
    });
  }
  loadMessages('global');

  const sendMessage = () => {
    const input = document.getElementById('msg-input');
    const text = input.value.trim();
    if (!text) return;
    const path = currentChatId === 'global' ? 'messages' : 'private_chats/' + currentChatId;
    dbMod.push(dbMod.ref(db, path), {
      sender: myProfile.name,
      uid: user.uid,
      text: text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    input.value = '';
  };
  document.getElementById('send-btn').onclick = sendMessage;
  document.getElementById('msg-input').onkeypress = (e) => { if (e.key === 'Enter') sendMessage(); };

  document.getElementById('search-users').oninput = (e) => {
    const q = e.target.value.toLowerCase();
    chatList.querySelectorAll('.user-contact').forEach(el => {
      el.style.display = el.textContent.toLowerCase().includes(q) ? 'flex' : 'none';
    });
  };

  // Настройки (вкладки, автозаполнение и скрытая почта)
  const settingsModal = document.getElementById('settings-modal');
  let emailVisible = false;

  document.querySelectorAll('[data-stab]').forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll('[data-stab]').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.stab-content').forEach(c => c.style.display = 'none');
      btn.classList.add('active');
      document.getElementById(btn.dataset.stab).style.display = 'flex';
    };
  });

  document.getElementById('open-settings').onclick = () => {
    document.getElementById('set-nick').value = myProfile.name || '';
    document.getElementById('set-username').value = myProfile.username || '';
    document.getElementById('set-bio').value = myProfile.bio || '';
    document.getElementById('set-phone').value = myProfile.phone || '';
    document.getElementById('priv-phone').value = myProfile.privPhone || 'nobody';
    document.getElementById('priv-dm').value = myProfile.privDm || 'all';
    document.getElementById('profile-role').textContent = myProfile.role === 'admin' ? '👑 Администратор' : '👤 Участник';

    emailVisible = false;
    document.getElementById('masked-email').value = maskEmail(user.email);
    document.getElementById('sec-verify-badge').textContent = user.emailVerified ? '✅ Почта подтверждена' : '⚠️ Почта не подтверждена';
    document.getElementById('settings-status').textContent = '';
    settingsModal.style.display = 'flex';
  };
  document.getElementById('close-settings').onclick = () => settingsModal.style.display = 'none';

  document.getElementById('toggle-email-btn').onclick = () => {
    emailVisible = !emailVisible;
    document.getElementById('masked-email').value = emailVisible ? user.email : maskEmail(user.email);
  };

  document.getElementById('save-profile-btn').onclick = async () => {
    const updates = {
      name: document.getElementById('set-nick').value.trim() || myProfile.name,
      username: document.getElementById('set-username').value.trim().replace('@', '') || myProfile.username,
      bio: document.getElementById('set-bio').value.trim(),
      phone: document.getElementById('set-phone').value.trim(),
      privPhone: document.getElementById('priv-phone').value,
      privDm: document.getElementById('priv-dm').value
    };
    await dbMod.update(userRef, updates);
    await authMod.updateProfile(user, { displayName: updates.name });
    myProfile = { ...myProfile, ...updates };
    document.getElementById('settings-status').style.color = 'green';
    document.getElementById('settings-status').textContent = '✅ Настройки сохранены!';
  };

  document.getElementById('bind-email-btn').onclick = async () => {
    const newEmail = document.getElementById('set-new-email').value.trim();
    if (!newEmail) return;
    try {
      await authMod.verifyBeforeUpdateEmail(user, newEmail);
      document.getElementById('settings-status').style.color = 'green';
      document.getElementById('settings-status').textContent = '📩 Письмо для подтверждения новой почты отправлено на ' + newEmail;
    } catch (e) {
      document.getElementById('settings-status').style.color = 'red';
      document.getElementById('settings-status').textContent = e.message;
    }
  };

  document.getElementById('sec-reset-pass').onclick = async () => {
    await authMod.sendPasswordResetEmail(auth, user.email);
    document.getElementById('settings-status').style.color = 'green';
    document.getElementById('settings-status').textContent = '📩 Письмо для смены пароля отправлено на вашу почту';
  };

  document.getElementById('logout-btn').onclick = () => authMod.signOut(auth);
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js');
