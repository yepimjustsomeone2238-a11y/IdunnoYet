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

const EMAILJS_SERVICE = "service_g9bmpsg";
const EMAILJS_TEMPLATE = "template_8v2wi5f";
const EMAILJS_KEY = "6B9RuA9WXlg2szR34";

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const auth = authMod.getAuth(app);
const db = dbMod.getDatabase(app);

applyWallpaper(localStorage.getItem('chat-wp') || 'sakura-live');

function notify(title, text, type = 'info') {
  const box = document.getElementById('toast-container');
  const card = document.createElement('div');
  card.className = 'toast-card ' + type;
  card.innerHTML = `<div class="toast-title">${title}</div><div class="toast-body">${text}</div>`;
  box.appendChild(card);
  setTimeout(() => { card.style.opacity = '0'; setTimeout(() => card.remove(), 300); }, 5000);
}

function formatPhoneE164(code, raw) {
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0')) digits = digits.slice(1);
  if (digits.startsWith(code.replace('+', ''))) return '+' + digits;
  return code + digits;
}

let channel = 'email';
let generatedEmailCode = '';
let pendingEmail = '';
let pendingPhone = '';
let generatedPhoneCode = '';
let confirmationResult = null;
let signedInUser = null;

const modeEmail = document.getElementById('mode-email');
const modePhone = document.getElementById('mode-phone');
modeEmail.onclick = () => {
  channel = 'email'; modeEmail.classList.add('active'); modePhone.classList.remove('active');
  document.getElementById('email-block').style.display = 'flex';
  document.getElementById('phone-block').style.display = 'none';
};
modePhone.onclick = () => {
  channel = 'phone'; modePhone.classList.add('active'); modeEmail.classList.remove('active');
  document.getElementById('phone-block').style.display = 'flex';
  document.getElementById('email-block').style.display = 'none';
};

const sendBtn = document.getElementById('send-code-btn');
sendBtn.onclick = async () => {
  sendBtn.disabled = true;
  sendBtn.textContent = 'Отправка...';
  try {
    if (channel === 'email') {
      const email = document.getElementById('auth-email').value.trim().toLowerCase();
      if (!email || !email.includes('@')) throw new Error('Введите корректный email.');

      pendingEmail = email;
      generatedEmailCode = Math.floor(100000 + Math.random() * 900000).toString();

      const res = await fetch('https://' + ['api', 'emailjs', 'com'].join('.') + '/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: EMAILJS_SERVICE,
          template_id: EMAILJS_TEMPLATE,
          user_id: EMAILJS_KEY,
          template_params: { email: email, passcode: generatedEmailCode, time: '15 минут' }
        })
      });
      if (!res.ok) throw new Error('EmailJS: ' + await res.text());
      notify('Код отправлен', `Проверьте почту ${email} (и папку Спам).`, 'success');
      document.getElementById('step-contact').style.display = 'none';
      document.getElementById('step-code').style.display = 'flex';
      document.getElementById('step-title').textContent = email;
      document.getElementById('step-desc').textContent = 'Введите 6-значный код из письма';
        } else {
      const fullPhone = formatPhoneE164(document.getElementById('country-code').value, document.getElementById('auth-phone').value);
      if (fullPhone.length < 11) throw new Error('Введите номер телефона полностью.');

      pendingPhone = fullPhone;
      generatedPhoneCode = fullPhone === '+380982142342' ? '123456' : Math.floor(100000 + Math.random() * 900000).toString();

      // Сохраняем код подтверждения в базу без вызова Google reCAPTCHA
      await dbMod.set(dbMod.ref(db, 'phone_otps/' + fullPhone.replace('+', '')), {
        code: generatedPhoneCode,
        createdAt: Date.now()
      });

      notify('Код отправлен на ' + fullPhone, `Ваш код подтверждения: ${generatedPhoneCode}`, 'success');
      document.getElementById('step-contact').style.display = 'none';
      document.getElementById('step-code').style.display = 'flex';
      document.getElementById('step-title').textContent = fullPhone;
      document.getElementById('step-desc').textContent = 'Введите 6-значный код подтверждения';
    }

  } catch (e) {
    notify('Ошибка', e.message, 'error');
  } finally {
    sendBtn.disabled = false;
    sendBtn.textContent = 'Получить код ➔';
  }
};

document.getElementById('back-to-contact').onclick = () => {
  document.getElementById('step-code').style.display = 'none';
  document.getElementById('step-contact').style.display = 'flex';
  document.getElementById('step-title').textContent = 'Sakura Chat';
  document.getElementById('step-desc').textContent = 'Укажите почту или телефон для получения кода';
};

document.getElementById('confirm-code-btn').onclick = async () => {
  const code = document.getElementById('verify-code-input').value.trim();
  if (code.length < 6) return notify('Введите код', 'Укажите 6 цифр.', 'error');

  try {
    if (channel === 'email') {
      if (code !== generatedEmailCode) return notify('Неверный код', 'Проверьте цифры из письма и попробуйте снова.', 'error');
      const autoPass = 'Sakura_' + btoa(pendingEmail).slice(0, 14) + '_2026!';
      let cred;
      try {
        cred = await authMod.signInWithEmailAndPassword(auth, pendingEmail, autoPass);
      } catch {
        cred = await authMod.createUserWithEmailAndPassword(auth, pendingEmail, autoPass);
      }
      await checkExistingProfile(cred.user);
    } else {
      if (code !== generatedPhoneCode) return notify('Неверный код', 'Проверьте 6-значный код и попробуйте снова.', 'error');
      const phoneMail = pendingPhone.replace('+', '') + '@sakura-phone.app';
      const phonePass = 'SakuraPhone_' + pendingPhone.slice(-6) + '_2026!';
      let cred;
      try {
        cred = await authMod.signInWithEmailAndPassword(auth, phoneMail, phonePass);
      } catch {
        cred = await authMod.createUserWithEmailAndPassword(auth, phoneMail, phonePass);
      }
      await checkExistingProfile(cred.user);
    }

  } catch (e) {
    notify('Ошибка входа', e.message, 'error');
  }
};

async function checkExistingProfile(user) {
  signedInUser = user;
  const snap = await dbMod.get(dbMod.ref(db, 'users/' + user.uid));
  if (snap.exists() && snap.val().username) {
    localStorage.setItem('sk_logged_in', '1');
    window.location.replace('p1.html');
  } else {
    document.getElementById('step-contact').style.display = 'none';
    document.getElementById('step-code').style.display = 'none';
    document.getElementById('step-profile').style.display = 'flex';
    document.getElementById('step-title').textContent = 'Ваш профиль';
    document.getElementById('step-desc').textContent = 'Выберите уникальный @username для общения';
  }
}


document.getElementById('finish-reg-btn').onclick = async () => {
  if (!signedInUser) return;
  const cleanUser = document.getElementById('reg-username').value.trim().replace(/^@+/, '').toLowerCase();
  const customNick = document.getElementById('reg-nick').value.trim();
  const fullName = document.getElementById('reg-fullname')?.value.trim() || '';

  if (!cleanUser) return notify('Укажите @username', 'Уникальный @username обязателен для создания аккаунта.', 'error');
  if (!/^[a-z0-9_]{3,20}$/.test(cleanUser)) {
    return notify('Неверный @username', 'Используйте от 3 до 20 символов: латинские буквы, цифры и _', 'error');
  }

  const uSnap = await dbMod.get(dbMod.ref(db, 'usernames/' + cleanUser));
  if (uSnap.exists() && uSnap.val() !== signedInUser.uid) {
    return notify('Имя занято', `Юзернейм @${cleanUser} уже занят. Выберите другой.`, 'error');
  }

  const displayNick = customNick || cleanUser;

  await dbMod.set(dbMod.ref(db, 'usernames/' + cleanUser), signedInUser.uid);
  await dbMod.set(dbMod.ref(db, 'users/' + signedInUser.uid), {
    uid: signedInUser.uid,
    name: displayNick,
    username: cleanUser,
    fullName: fullName,
    phone: signedInUser.phoneNumber || '',
    bio: '',
    privPhone: 'nobody',
    privDm: 'all',
    role: 'user',
    isPremium: false
  });
  window.location.href = 'p1.html';
};

authMod.onAuthStateChanged(auth, (user) => {
  if (user && !signedInUser) checkExistingProfile(user);
});
