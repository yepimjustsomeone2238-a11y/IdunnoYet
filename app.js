const base = "https://gstatic.com" + "/firebasejs/10.12.2/";
const { initializeApp } = await import(base + "firebase-app.js");
const authMod = await import(base + "firebase-auth.js");
const dbMod = await import(base + "firebase-database.js");

const firebaseConfig = {
  apiKey: "AIzaSyAUcj4vPmN3goxYuYQ4dSy0rGUgLA9GTo4",
  authDomain: "https://firebaseapp.com",
  databaseURL: "https://firebasedatabase.app",
  projectId: "idunnoyett-57244",
  storageBucket: "idunnoyett-57244.firebasestorage.app",
  messagingSenderId: "417282682461",
  appId: "1:417282682461:web:e1a70636aa6524ef2da7b4",
  measurementId: "G-W1ZDBBJW7N"
};

const app = initializeApp(firebaseConfig);
const auth = authMod.getAuth(app);
const db = dbMod.getDatabase(app);

// Управление обоями на обеих страницах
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

// Проверка авторизации и автоматический переход
authMod.onAuthStateChanged(auth, async (user) => {
  if (user && !isChatPage) {
    window.location.href = 'p1.html';
  } else if (!user && isChatPage) {
    window.location.href = 'index.html';
  } else if (user && isChatPage) {
    initMessenger(user);
  }
});

// Логика страницы входа и регистрации (index.html)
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
        if (!nick) return statusEl.textContent = 'Введите ваше имя или никнейм';

        const cred = await authMod.createUserWithEmailAndPassword(auth, email, pass);
        await authMod.updateProfile(cred.user, { displayName: nick });
        await dbMod.set(dbMod.ref(db, 'users/' + cred.user.uid), {
          uid: cred.user.uid, name: nick, username: username || ('user_' + Date.now().toString().slice(-4)),
          phone: phone, email: email, role: 'user'
        });
        await authMod.sendEmailVerification(cred.user);
      } else {
        await authMod.signInWithEmailAndPassword(auth, email, pass);
      }
    } catch (e) {
      statusEl.textContent = e.message;
    }
  };

  document.getElementById('reset-pass').onclick = async () => {
    const email = document.getElementById('auth-email').value.trim();
    if (!email) return statusEl.textContent = 'Введите почту выше для сброса пароля';
    await authMod.sendPasswordResetEmail(auth, email);
    statusEl.style.color = 'green';
    statusEl.textContent = 'Письмо для сброса пароля отправлено на ' + email;
  };
}
async function initMessenger(user) {
  let currentChatId = 'global';
  let myRole = 'user';
  let myProfile = {};
  let unsubMessages = null;

  // Загрузка профиля и прав доступа (роли)
  const userSnap = await dbMod.get(dbMod.ref(db, 'users/' + user.uid));
  if (userSnap.exists()) {
    myProfile = userSnap.val();
    myRole = myProfile.role || 'user';
  }

  // Баннер подтверждения почты
  if (!user.emailVerified) {
    document.getElementById('verify-bar').style.display = 'flex';
    document.getElementById('send-verify-btn').onclick = async () => {
      await authMod.sendEmailVerification(user);
      alert('Письмо для подтверждения отправлено на ' + user.email);
    };
  }

  // Загрузка списка всех пользователей (как контакты в Telegram)
  const chatList = document.getElementById('chat-list');
  dbMod.onValue(dbMod.ref(db, 'users'), (snap) => {
    const users = snap.val() || {};
    chatList.querySelectorAll('.user-contact').forEach(el => el.remove());

    Object.values(users).forEach(u => {
      if (u.uid === user.uid) return;
      const roomId = [user.uid, u.uid].sort().join('_');
      const div = document.createElement('div');
      div.className = 'chat-item user-contact' + (currentChatId === roomId ? ' active' : '');
      div.dataset.chat = roomId;
      div.innerHTML = `
        <div class="avatar">${u.name[0].toUpperCase()}</div>
        <div class="chat-info">
          <div class="chat-name">${u.name}</div>
          <div class="chat-sub">@${u.username || 'user'} ${u.phone ? '• ' + u.phone : ''}</div>
        </div>`;
      div.onclick = () => switchChat(roomId, u.name, '@' + (u.username || 'user'), div);
      chatList.appendChild(div);
    });
  });

  // Клик по общему чату
  const globalItem = chatList.querySelector('[data-chat="global"]');
  globalItem.onclick = () => switchChat('global', '🌸 Общий чат', 'Все участники мессенджера', globalItem);

  // Переключение между чатами
  function switchChat(chatId, title, sub, activeEl) {
    currentChatId = chatId;
    document.getElementById('current-chat-title').textContent = title;
    document.getElementById('current-chat-sub').textContent = sub;
    chatList.querySelectorAll('.chat-item').forEach(i => i.classList.remove('active'));
    if (activeEl) activeEl.classList.add('active');
    loadMessages(chatId);
  }

  // Загрузка сообщений выбранного чата
  const messagesDiv = document.getElementById('messages');
  function loadMessages(chatId) {
    if (unsubMessages) unsubMessages();
    messagesDiv.innerHTML = '';
    const path = chatId === 'global' ? 'messages' : 'private_chats/' + chatId;

    unsubMessages = dbMod.onChildAdded(dbMod.ref(db, path), (snap) => {
      const m = snap.val();
      const isMine = m.uid === user.uid;
      const canDelete = isMine || myRole === 'admin';
      const div = document.createElement('div');
      div.className = 'msg' + (isMine ? ' mine' : '');
      div.innerHTML = `
        <div class="msg-top">
          <b>${m.sender}</b>
          <span>${m.time || ''}${canDelete ? ' <span class="del-msg" title="Удалить">🗑</span>' : ''}</span>
        </div>
        <div>${m.text}</div>`;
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

  // Отправка сообщения
  const sendMessage = () => {
    const input = document.getElementById('msg-input');
    const text = input.value.trim();
    if (!text) return;
    const path = currentChatId === 'global' ? 'messages' : 'private_chats/' + currentChatId;

    dbMod.push(dbMod.ref(db, path), {
      sender: myProfile.name || user.displayName || user.email.split('@')[0],
      uid: user.uid,
      text: text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    input.value = '';
  };
  document.getElementById('send-btn').onclick = sendMessage;
  document.getElementById('msg-input').onkeypress = (e) => { if (e.key === 'Enter') sendMessage(); };

  // Поиск контактов
  document.getElementById('search-users').oninput = (e) => {
    const q = e.target.value.toLowerCase();
    chatList.querySelectorAll('.user-contact').forEach(el => {
      el.style.display = el.textContent.toLowerCase().includes(q) ? 'flex' : 'none';
    });
  };

  // Модалка настроек и привязка почты
  const modal = document.getElementById('settings-modal');
  document.getElementById('open-settings').onclick = () => {
    document.getElementById('set-nick').value = myProfile.name || '';
    document.getElementById('set-username').value = myProfile.username || '';
    document.getElementById('set-phone').value = myProfile.phone || '';
    document.getElementById('profile-role').textContent = 'Права доступа: ' + (myRole === 'admin' ? '👑 Администратор' : '👤 Участник');
    document.getElementById('profile-email-status').textContent = `Почта: ${user.email} (${user.emailVerified ? '✅ подтверждена' : '⚠️ не подтверждена'})`;
    modal.style.display = 'flex';
  };
  document.getElementById('close-settings').onclick = () => modal.style.display = 'none';

  document.getElementById('save-profile-btn').onclick = async () => {
    const name = document.getElementById('set-nick').value.trim();
    const username = document.getElementById('set-username').value.trim().replace('@', '');
    const phone = document.getElementById('set-phone').value.trim();
    await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { name, username, phone });
    await authMod.updateProfile(user, { displayName: name });
    myProfile = { ...myProfile, name, username, phone };
    document.getElementById('settings-status').style.color = 'green';
    document.getElementById('settings-status').textContent = 'Профиль обновлён!';
  };

  document.getElementById('bind-email-btn').onclick = async () => {
    const newEmail = document.getElementById('set-new-email').value.trim();
    if (!newEmail) return;
    try {
      await authMod.verifyBeforeUpdateEmail(user, newEmail);
      document.getElementById('settings-status').style.color = 'green';
      document.getElementById('settings-status').textContent = 'Письмо для привязки отправлено на ' + newEmail;
    } catch (e) {
      document.getElementById('settings-status').style.color = 'red';
      document.getElementById('settings-status').textContent = e.message;
    }
  };

  document.getElementById('logout-btn').onclick = () => authMod.signOut(auth);
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js');
