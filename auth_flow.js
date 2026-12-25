import { applyWallpaper } from './wallpapers.js';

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

// Включаем живой фон сакуры на экране входа
applyWallpaper(localStorage.getItem('chat-wp') || 'sakura-live');

function notify(title, text, type = 'info') {
  const box = document.getElementById('toast-container');
  const card = document.createElement('div');
  card.className = 'toast-card ' + type;
  card.innerHTML = `<div class="toast-title">${title}</div><div class="toast-body">${text}</div>`;
  box.appendChild(card);
  setTimeout(() => { card.style.opacity = '0'; setTimeout(() => card.remove(), 300); }, 4200);
}

// Форматирование телефона в строгий формат E.164 (+38098...)
function formatPhoneE164(code, raw) {
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0')) digits = digits.slice(1);
  if (digits.startsWith(code.replace('+', ''))) return '+' + digits;
  return code + digits;
}

let channel = 'phone';
let confirmationResult = null;
let signedInUser = null;

const modePhone = document.getElementById('mode-phone');
const modeEmail = document.getElementById('mode-email');
const phoneBlock = document.getElementById('phone-block');
const emailBlock = document.getElementById('email-block');

modePhone.onclick = () => { channel = 'phone'; modePhone.classList.add('active'); modeEmail.classList.remove('active'); phoneBlock.style.display = 'flex'; emailBlock.style.display = 'none'; };
modeEmail.onclick = () => { channel = 'email'; modeEmail.classList.add('active'); modePhone.classList.remove('active'); emailBlock.style.display = 'flex'; phoneBlock.style.display = 'none'; };

// Проверка перехода по ссылке из почты
if (authMod.isSignInWithEmailLink(auth, window.location.href)) {
  const email = localStorage.getItem('pendingEmail') || window.prompt('Введите вашу почту для завершения входа:');
  if (email) {
    authMod.signInWithEmailLink(auth, email, window.location.href)
      .then(res => checkExistingProfile(res.user))
      .catch(e => notify('Ошибка ссылки', e.message, 'error'));
  }
}

// Шаг 1 -> Шаг 2 (Отправка SMS или письма)
document.getElementById('send-code-btn').onclick = async () => {
  try {
    if (channel === 'phone') {
      const code = document.getElementById('country-code').value;
      const raw = document.getElementById('auth-phone').value;
      const fullPhone = formatPhoneE164(code, raw);
      if (fullPhone.length < 11) return notify('Неверный номер', 'Введите номер телефона полностью (например, 981234567).', 'error');

      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new authMod.RecaptchaVerifier(auth, 'recaptcha-container', { size: 'invisible' });
      }
      confirmationResult = await authMod.signInWithPhoneNumber(auth, fullPhone, window.recaptchaVerifier);
      document.getElementById('step-contact').style.display = 'none';
      document.getElementById('step-code').style.display = 'flex';
      document.getElementById('step-title').textContent = fullPhone;
      document.getElementById('step-desc').textContent = 'Мы отправили SMS с кодом подтверждения';
    } else {
      const email = document.getElementById('auth-email').value.trim();
      if (!email || !email.includes('@')) return notify('Неверная почта', 'Введите корректный адрес электронной почты.', 'error');
      const actionSettings = { url: window.location.origin + window.location.pathname, handleCodeInApp: true };
      await authMod.sendSignInLinkToEmail(auth, email, actionSettings);
      localStorage.setItem('pendingEmail', email);
      notify('Проверьте почту', `Мы отправили письмо со ссылкой для входа на ${email} (проверьте папку Спам).`, 'success');
    }
  } catch (e) {
    notify('Ошибка отправки', e.message, 'error');
  }
};

document.getElementById('back-to-contact').onclick = () => {
  document.getElementById('step-code').style.display = 'none';
  document.getElementById('step-contact').style.display = 'flex';
  document.getElementById('step-title').textContent = 'Sakura Chat';
  document.getElementById('step-desc').textContent = 'Укажите номер телефона или почту для входа';
};

// Шаг 2 -> Проверка SMS-кода
document.getElementById('verify-sms-btn').onclick = async () => {
  const code = document.getElementById('sms-code').value.trim();
  if (code.length < 6 || !confirmationResult) return notify('Введите код', 'Укажите 6-значный код из SMS.', 'error');
  try {
    const res = await confirmationResult.confirm(code);
    await checkExistingProfile(res.user);
  } catch (e) {
    notify('Неверный код', 'Проверьте цифры из SMS и попробуйте снова.', 'error');
  }
};

// Проверка: если аккаунт уже есть -> сразу в чат, если новый -> Шаг 3 (Имя и @username)
async function checkExistingProfile(user) {
  signedInUser = user;
  const snap = await dbMod.get(dbMod.ref(db, 'users/' + user.uid));
  if (snap.exists() && snap.val().name) {
    window.location.href = 'p1.html';
  } else {
    document.getElementById('step-contact').style.display = 'none';
    document.getElementById('step-code').style.display = 'none';
    document.getElementById('step-profile').style.display = 'flex';
    document.getElementById('step-title').textContent = 'Ваш профиль';
    document.getElementById('step-desc').textContent = 'Укажите имя, которое увидят другие участники';
  }
}

// Шаг 3 -> Завершение регистрации
document.getElementById('finish-reg-btn').onclick = async () => {
  if (!signedInUser) return;
  const name = document.getElementById('reg-nick').value.trim();
  const cleanUser = document.getElementById('reg-username').value.trim().replace(/^@+/, '').toLowerCase();
  if (!name) return notify('Укажите имя', 'Введите ваше имя для профиля.', 'error');

  if (cleanUser) {
    if (!/^[a-z0-9_]{3,20}$/.test(cleanUser)) return notify('Неверный @username', 'Латиница, цифры и _ (3–20 символов).', 'error');
    const uSnap = await dbMod.get(dbMod.ref(db, 'usernames/' + cleanUser));
    if (uSnap.exists() && uSnap.val() !== signedInUser.uid) return notify('Имя занято', `Юзернейм @${cleanUser} уже занят.`, 'error');
    await dbMod.set(dbMod.ref(db, 'usernames/' + cleanUser), signedInUser.uid);
  }

  await dbMod.set(dbMod.ref(db, 'users/' + signedInUser.uid), {
    uid: signedInUser.uid, name, username: cleanUser,
    phone: signedInUser.phoneNumber || '', bio: '', privPhone: 'nobody', privDm: 'all', role: 'user', isPremium: false
  });
  window.location.href = 'p1.html';
};

authMod.onAuthStateChanged(auth, (user) => {
  if (user && !signedInUser) checkExistingProfile(user);
});
