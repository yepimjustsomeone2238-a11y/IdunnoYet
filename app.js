import { initializeApp } from "https://gstatic.com";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://gstatic.com";
import { getDatabase, ref, push, onChildAdded } from "https://gstatic.com";


// ВСТАВЬ СВОИ ДАННЫЕ ИЗ FIREBASE СЮДА:
const firebaseConfig = {
  apiKey: "ТВОЙ_API_KEY",
  authDomain: "https://firebaseapp.com",
  databaseURL: "https://firebaseio.com",
  projectId: "my-messenger-54944",
  storageBucket: "https://appspot.com",
  messagingSenderId: "ТВОЙ_SENDER_ID",
  appId: "ТВОЙ_APP_ID"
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

// Подключение Service Worker для PWA
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js');
}
