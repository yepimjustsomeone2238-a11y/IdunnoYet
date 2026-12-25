const base = "https://gstatic.com" + "/firebasejs/10.12.2/";
const { initializeApp } = await import(base + "firebase-app.js");
const { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut } = await import(base + "firebase-auth.js");
const { getDatabase, ref, push, onChildAdded } = await import(base + "firebase-database.js");

// ЗАМЕНИ НА СВОИ ДАННЫЕ ИЗ FIREBASE:
const firebaseConfig = {
  apiKey: "ВСТАВЬ_СВОЙ_API_KEY",
  authDomain: "ВСТАВЬ_СВОЙ_AUTH_DOMAIN",
  databaseURL: "ВСТАВЬ_СВОЙ_DATABASE_URL",
  projectId: "ВСТАВЬ_СВОЙ_PROJECT_ID",
  storageBucket: "ВСТАВЬ_СВОЙ_STORAGE_BUCKET",
  messagingSenderId: "ВСТАВЬ_СВОЙ_SENDER_ID",
  appId: "ВСТАВЬ_СВОЙ_APP_ID"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

const authBox = document.getElementById('auth-box');
const chatBox = document.getElementById('chat-box');
const logoutBtn = document.getElementById('logout-btn');
const errorText = document.getElementById('auth-error');
const messagesDiv = document.getElementById('messages');

// Регистрация
document.getElementById('reg-btn').onclick = () => {
  const email = document.getElementById('email').value;
  const pass = document.getElementById('password').value;
  createUserWithEmailAndPassword(auth, email, pass)
    .catch(err => errorText.textContent = err.message);
};

// Вход
document.getElementById('login-btn').onclick = () => {
  const email = document.getElementById('email').value;
  const pass = document.getElementById('password').value;
  signInWithEmailAndPassword(auth, email, pass)
    .catch(err => errorText.textContent = err.message);
};

// Выход
logoutBtn.onclick = () => signOut(auth);

// Проверка статуса входа
onAuthStateChanged(auth, (user) => {
  if (user) {
    authBox.style.display = 'none';
    chatBox.style.display = 'flex';
    logoutBtn.style.display = 'block';
    errorText.textContent = '';
  } else {
    authBox.style.display = 'flex';
    chatBox.style.display = 'none';
    logoutBtn.style.display = 'none';
  }
});

// Отправка сообщения
const sendMessage = () => {
  const input = document.getElementById('msg-input');
  const text = input.value.trim();
  if (!text || !auth.currentUser) return;

  push(ref(db, 'messages'), {
    sender: auth.currentUser.email.split('@')[0],
    uid: auth.currentUser.uid,
    text: text,
    time: Date.now()
  });
  input.value = '';
};

document.getElementById('send-btn').onclick = sendMessage;
document.getElementById('msg-input').onkeypress = (e) => {
  if (e.key === 'Enter') sendMessage();
};

// Получение сообщений в реальном времени
onChildAdded(ref(db, 'messages'), (snapshot) => {
  const data = snapshot.val();
  const div = document.createElement('div');
  const isMine = auth.currentUser && data.uid === auth.currentUser.uid;
  
  div.className = 'msg' + (isMine ? ' mine' : '');
  div.innerHTML = `<small>${data.sender}</small>${data.text}`;
  messagesDiv.appendChild(div);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
});

// Подключение Service Worker
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js');
}
