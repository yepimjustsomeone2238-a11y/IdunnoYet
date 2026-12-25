const base = "https://gstatic.com" + "/firebasejs/10.12.2/";
const { initializeApp } = await import(base + "firebase-app.js");
const { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut, updateProfile, sendEmailVerification } = await import(base + "firebase-auth.js");
const { getDatabase, ref, push, onChildAdded, set } = await import(base + "firebase-database.js");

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
const auth = getAuth(app);
const db = getDatabase(app);

// Переключение обоев и сохранение выбора
const themeSelect = document.getElementById('theme-select');
const savedTheme = localStorage.getItem('chat-theme') || 'theme-gradient';
document.body.className = savedTheme;
themeSelect.value = savedTheme;
themeSelect.onchange = () => {
  document.body.className = themeSelect.value;
  localStorage.setItem('chat-theme', themeSelect.value);
};

const authMsg = document.getElementById('auth-msg');

// Регистрация + сохранение никнейма + письмо для подтверждения почты
document.getElementById('reg-btn').onclick = async () => {
  const nick = document.getElementById('nickname').value.trim();
  const email = document.getElementById('email').value.trim();
  const pass = document.getElementById('password').value;
  if (!nick) return authMsg.textContent = "Введите никнейм для регистрации!";

  try {
    const cred = await createUserWithEmailAndPassword(auth, email, pass);
    await updateProfile(cred.user, { displayName: nick });
    await set(ref(db, 'users/' + cred.user.uid), { name: nick, email: email });
    await sendEmailVerification(cred.user);
    alert("Аккаунт создан! Мы отправили письмо для подтверждения на " + email);
  } catch (err) {
    authMsg.textContent = err.message;
  }
};
// Вход и выход
document.getElementById('login-btn').onclick = () => {
  const email = document.getElementById('email').value.trim();
  const pass = document.getElementById('password').value;
  signInWithEmailAndPassword(auth, email, pass).catch(err => authMsg.textContent = err.message);
};
document.getElementById('logout-btn').onclick = () => signOut(auth);

// Повторная отправка письма подтверждения
document.getElementById('resend-verify').onclick = async () => {
  if (auth.currentUser) {
    await sendEmailVerification(auth.currentUser);
    alert("Письмо отправлено повторно! Проверьте папку Спам.");
  }
};

// Следим за статусом пользователя
onAuthStateChanged(auth, (user) => {
  document.getElementById('auth-box').style.display = user ? 'none' : 'flex';
  document.getElementById('chat-box').style.display = user ? 'flex' : 'none';
  document.getElementById('logout-btn').style.display = user ? 'block' : 'none';
  document.getElementById('verify-banner').style.display = (user && !user.emailVerified) ? 'flex' : 'none';
});

// Отправка сообщения
const sendMessage = () => {
  const input = document.getElementById('msg-input');
  const text = input.value.trim();
  if (!text || !auth.currentUser) return;

  push(ref(db, 'messages'), {
    sender: auth.currentUser.displayName || auth.currentUser.email.split('@')[0],
    uid: auth.currentUser.uid,
    text: text,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  });
  input.value = '';
};

document.getElementById('send-btn').onclick = sendMessage;
document.getElementById('msg-input').onkeypress = (e) => { if (e.key === 'Enter') sendMessage(); };

// Отображение сообщений
const messagesDiv = document.getElementById('messages');
onChildAdded(ref(db, 'messages'), (snapshot) => {
  const data = snapshot.val();
  const isMine = auth.currentUser && data.uid === auth.currentUser.uid;
  const div = document.createElement('div');
  div.className = 'msg' + (isMine ? ' mine' : '');
  div.innerHTML = `<div class="msg-header"><b>${data.sender}</b><span>${data.time || ''}</span></div><div>${data.text}</div>`;
  messagesDiv.appendChild(div);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
});

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js');
