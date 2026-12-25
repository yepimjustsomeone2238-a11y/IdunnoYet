const base = "https://gstatic.com" + "/firebasejs/10.12.2/";
const { initializeApp } = await import(base + "firebase-app.js");
const { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut } = await import(base + "firebase-auth.js");
const { getDatabase, ref, push, onChildAdded } = await import(base + "firebase-database.js");

const firebaseConfig = {
  apiKey: "AIzaSyAUcj4vPmN3goxYuYQ4dSy0rGUgLA9GTo4",
  authDomain: "idunnoyett-57244.firebaseapp.com",
  databaseURL: "https://idunnoyett-57244-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "idunnoyett-57244",
  storageBucket: "idunnoyett-57244.firebasestorage.app",
  messagingSenderId: "417282682461",
  appId: "1:417282682461:web:e1a70636aa6524ef2da7b4",
  measurementId: "G-W1ZDBBJW7N"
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
