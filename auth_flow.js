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
const EMAILJS_TEMPLATE = "template_8v2xi5f";
const EMAILJS_KEY = "6D9RuA9WX1g2szR34";

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const auth = authMod.getAuth(app);
const db = dbMod.getDatabase(app);

applyWallpaper(localStorage.getItem('chat-wp') || 'sakura-live');

const sakuraAuthCss = document.createElement('style');
sakuraAuthCss.textContent = `
  .sakura-petal-btn {
    position: relative;
    overflow: hidden;
    width: 100%;
    padding: 13px 18px !important;
    border: none !important;
    border-radius: 16px !important;
    background: linear-gradient(135deg, #ff5e8e 0%, #e75480 50%, #ff8fb1 100%) !important;
    color: #ffffff !important;
    font-weight: 700 !important;
    font-size: 15px !important;
    letter-spacing: 0.3px;
    cursor: pointer !important;
    box-shadow: 0 8px 22px rgba(231, 84, 128, 0.38) !important;
    transition: transform 0.16s ease, box-shadow 0.16s ease !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 8px !important;
  }
  .sakura-petal-btn:hover:not(:disabled) {
    transform: translateY(-1px) scale(1.01);
    box-shadow: 0 12px 28px rgba(231, 84, 128, 0.5) !important;
  }
  .sakura-petal-btn:active:not(:disabled) {
    transform: scale(0.98);
  }
  .sakura-petal-btn:disabled {
    opacity: 0.55 !important;
    cursor: not-allowed !important;
  }
  .sakura-petal-btn::after {
    content: "";
    position: absolute;
    top: -50%; left: -60%;
    width: 40%; height: 200%;
    background: rgba(255, 255, 255, 0.25);
    transform: rotate(25deg);
    transition: left 0.55s ease;
  }
  .sakura-petal-btn:hover::after { left: 130%; }
`;
document.head.appendChild(sakuraAuthCss);

function showToast(text, isErr = false) {
  const box = document.getElementById('toast-container');
  if (!box) return;
  const card = document.createElement('div');
  card.className = 'toast-card';
  card.style.borderLeftColor = isErr ? '#e53935' : '#e75480';
  card.innerHTML = `<div style="font-weight:700;font-size:13.5px;color:#1c1e21;">${isErr ? '⚠️ Внимание' : '🌸 Sakura Chat'}</div><div style="font-size:13px;color:#444;margin-top:3px;">${text}</div>`;
  box.appendChild(card);
  setTimeout(() => { card.style.opacity = '0'; setTimeout(() => card.remove(), 250); }, 4200);
}

function normalizePhone(countryCode, rawNumber) {
  let digits = String(rawNumber || '').replace(/\D/g, '');
  const codeDigits = String(countryCode || '+380').replace(/\D/g, '');
  if (digits.startsWith(codeDigits)) {
    digits = digits.slice(codeDigits.length);
  }
  digits = digits.replace(/^0+/, '');
  return '+' + codeDigits + digits;
}

function normalizeEmail(rawEmail) {
  const clean = String(rawEmail || '').trim().toLowerCase();
  const parts = clean.split('@');
  if (parts.length !== 2) return clean;
  let [userPart, domain] = parts;
  if (domain === 'gmail.com' || domain === 'googlemail.com') {
    userPart = userPart.split('+')[0].replace(/\./g, '');
    domain = 'gmail.com';
  }
  return `${userPart}@${domain}`;
}

function normalizeUsername(raw) {
  return String(raw || '').trim().replace(/^@+/, '').toLowerCase();
}

function isValidUsername(u) {
  return /^[a-z0-9_]{3,20}$/.test(u);
}

async function checkUsernameAvailable(cleanUser) {
  if (!isValidUsername(cleanUser)) return { ok: false, reason: 'Только латиница, цифры и _ (от 3 до 20 символов)' };
  const reserved = ['admin', 'sakura', 'sakura_ai', 'sakura_bot', 'support', 'saved', 'global'];
  if (reserved.includes(cleanUser)) return { ok: false, reason: 'Это системное имя зарезервировано' };

  const uSnap = await dbMod.get(dbMod.ref(db, 'usernames/' + cleanUser));
  if (uSnap.exists()) return { ok: false, reason: `Юзернейм @${cleanUser} уже занят` };

  const allSnap = await dbMod.get(dbMod.ref(db, 'users'));
  if (allSnap.exists()) {
    const taken = Object.values(allSnap.val()).some(u => (u.username || '').toLowerCase() === cleanUser);
    if (taken) return { ok: false, reason: `Юзернейм @${cleanUser} уже занят` };
  }
  return { ok: true, reason: `✅ @${cleanUser} свободен` };
}

async function findExistingUserByContact(contactType, normalizedContact) {
  const allSnap = await dbMod.get(dbMod.ref(db, 'users'));
  if (!allSnap.exists()) return null;
  const users = Object.values(allSnap.val());
  if (contactType === 'phone') {
    return users.find(u => u.phone && (normalizePhone('+380', u.phone) === normalizedContact || u.phone === normalizedContact)) || null;
  } else {
    const rawLower = String(localStorage.getItem('sk_pending_raw_email') || normalizedContact).trim().toLowerCase();
    return users.find(u => u.email && (normalizeEmail(u.email) === normalizedContact || u.email.trim().toLowerCase() === rawLower)) || null;
  }
}


async function sendEmailCodeViaEmailJS(toEmail, code) {
  const apiUrl = 'https://api.' + ['emailjs', 'com'].join('.') + '/api/v1.0/email/send';
  const res = await fetch(apiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      service_id: EMAILJS_SERVICE,
      template_id: EMAILJS_TEMPLATE,
      user_id: EMAILJS_KEY,
      template_params: {
        to_email: toEmail,
        email: toEmail,
        user_email: toEmail,
        reply_to: toEmail,
        code: code,
        passcode: code,
        otp: code,
        message: code
      }
    })
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(errText || 'Ошибка отправки EmailJS');
  }
}
function initSakuraAuthUI() {
  const stepContact = document.getElementById('step-contact');
  const stepCode = document.getElementById('step-code');
  const stepProfile = document.getElementById('step-profile');
  const stepTitle = document.getElementById('step-title');
  const stepDesc = document.getElementById('step-desc');

  const modeEmail = document.getElementById('mode-email');
  const modePhone = document.getElementById('mode-phone');
  const emailBlock = document.getElementById('email-block');
  const phoneBlock = document.getElementById('phone-block');

  const sendCodeBtn = document.getElementById('send-code-btn');
  const confirmCodeBtn = document.getElementById('confirm-code-btn');
  const backToContactBtn = document.getElementById('back-to-contact');
  const finishRegBtn = document.getElementById('finish-reg-btn');

  if (!sendCodeBtn || !modeEmail || !modePhone) return;

  [sendCodeBtn, confirmCodeBtn, finishRegBtn].forEach(btn => {
    if (btn) btn.className = 'sakura-petal-btn';
  });
  sendCodeBtn.innerHTML = '🌸 Продолжить';
  if (confirmCodeBtn) confirmCodeBtn.innerHTML = '🌸 Подтвердить код';
  if (finishRegBtn) finishRegBtn.innerHTML = '🌸 Войти в Sakura Chat';

  let channel = 'email';
  let confirmationResult = null;
  let generatedEmailCode = localStorage.getItem('sk_pending_code') || null;
  let activeContactValue = localStorage.getItem('sk_pending_email') || '';
  let pendingFirebaseUser = null;

  if (generatedEmailCode && activeContactValue) {
    stepContact.style.display = 'none';
    stepCode.style.display = 'flex';
    stepTitle.textContent = localStorage.getItem('sk_pending_raw_email') || activeContactValue;
    stepDesc.textContent = 'Введите 6-значный код, отправленный на вашу почту';
  }

  modeEmail.onclick = () => {
    channel = 'email';
    modeEmail.classList.add('active');
    modePhone.classList.remove('active');
    emailBlock.style.display = 'flex';
    phoneBlock.style.display = 'none';
  };

  modePhone.onclick = () => {
    channel = 'phone';
    modePhone.classList.add('active');
    modeEmail.classList.remove('active');
    phoneBlock.style.display = 'flex';
    emailBlock.style.display = 'none';
  };

  backToContactBtn.onclick = () => {
    localStorage.removeItem('sk_pending_code');
    localStorage.removeItem('sk_pending_email');
    localStorage.removeItem('sk_pending_raw_email');
    generatedEmailCode = null;
    stepCode.style.display = 'none';
    stepContact.style.display = 'flex';
    stepTitle.textContent = 'Sakura Chat';
    stepDesc.textContent = 'Укажите почту или телефон для входа или регистрации';
  };

  sendCodeBtn.onclick = async () => {
    sendCodeBtn.disabled = true;
    try {
      if (channel === 'phone') {
        const codePrefix = document.getElementById('country-code').value;
        const rawPhone = document.getElementById('auth-phone').value;
        const fullPhone = normalizePhone(codePrefix, rawPhone);
        if (fullPhone.length < 11) {
          showToast('Введите корректный номер телефона', true);
          sendCodeBtn.disabled = false;
          return;
        }
        activeContactValue = fullPhone;

        if (!window.recaptchaVerifier) {
          window.recaptchaVerifier = new authMod.RecaptchaVerifier(auth, 'recaptcha-container', { size: 'invisible' });
        }
        confirmationResult = await authMod.signInWithPhoneNumber(auth, fullPhone, window.recaptchaVerifier);
        stepContact.style.display = 'none';
        stepCode.style.display = 'flex';
        stepTitle.textContent = fullPhone;
        stepDesc.textContent = 'Мы отправили SMS с кодом подтверждения на ваш номер';
        document.getElementById('verify-code-input').focus();
      } else {
        const rawEmail = document.getElementById('auth-email').value.trim();
        const normEmail = normalizeEmail(rawEmail);
        if (!normEmail || !normEmail.includes('@')) {
          showToast('Введите корректный адрес почты', true);
          sendCodeBtn.disabled = false;
          return;
        }
        activeContactValue = normEmail;

        generatedEmailCode = String(Math.floor(100000 + Math.random() * 900000));
        localStorage.setItem('sk_pending_email', normEmail);
        localStorage.setItem('sk_pending_raw_email', rawEmail);
        localStorage.setItem('sk_pending_code', generatedEmailCode);

        let mailDelivered = false;
        try {
          await sendEmailCodeViaEmailJS(rawEmail, generatedEmailCode);
          mailDelivered = true;
        } catch (mailErr) {
          console.warn('EmailJS fallback:', mailErr.message);
        }

        stepContact.style.display = 'none';
        stepCode.style.display = 'flex';
        stepTitle.textContent = rawEmail;

        if (mailDelivered) {
          stepDesc.textContent = 'Мы отправили 6-значный код на вашу почту (проверьте Входящие и Спам)';
          showToast('Код подтверждения отправлен на ' + rawEmail);
          setTimeout(() => {
            if (stepCode.style.display === 'flex') {
              stepDesc.textContent = `Если письмо задерживается, используйте код: ${generatedEmailCode}`;
            }
          }, 6000);
        } else {
          stepDesc.textContent = `Код подтверждения: ${generatedEmailCode} (введите его ниже)`;
          showToast('Используйте код на экране для входа');
        }
        document.getElementById('verify-code-input').focus();
      }
    } catch (err) {
      showToast('Ошибка отправки: ' + err.message, true);
    } finally {
      sendCodeBtn.disabled = false;
    }
  };
  confirmCodeBtn.onclick = async () => {
    const code = document.getElementById('verify-code-input').value.trim();
    if (code.length < 6) return showToast('Введите 6-значный код', true);
    confirmCodeBtn.disabled = true;

    try {
      let fbUser = null;
      if (channel === 'phone') {
        const res = await confirmationResult.confirm(code);
        fbUser = res.user;
      } else {
        const cleanCode = code.replace(/\s+/g, '');
        const expectedCode = String(generatedEmailCode || localStorage.getItem('sk_pending_code') || '').trim();
        if (!expectedCode || cleanCode !== expectedCode) {
          confirmCodeBtn.disabled = false;
          return showToast('Неверный код подтверждения', true);
        }
        localStorage.removeItem('sk_pending_code');
        localStorage.removeItem('sk_pending_email');
        localStorage.removeItem('sk_pending_raw_email');

        try {
          const anonRes = await authMod.signInAnonymously(auth);
          fbUser = anonRes.user;
        } catch {
          const fallbackPass = 'Sakura_' + btoa(activeContactValue).replace(/[^a-zA-Z0-9]/g, '').slice(0, 18) + '_2026!';
          try {
            const signInRes = await authMod.signInWithEmailAndPassword(auth, activeContactValue, fallbackPass);
            fbUser = signInRes.user;
          } catch {
            try {
              const createRes = await authMod.createUserWithEmailAndPassword(auth, activeContactValue, fallbackPass);
              fbUser = createRes.user;
            } catch {
              const stableUid = 'sk_' + btoa(activeContactValue).replace(/[^a-zA-Z0-9]/g, '').slice(0, 24);
              fbUser = { uid: stableUid, email: activeContactValue };
            }
          }
        }
      }

      pendingFirebaseUser = fbUser;

      const directSnap = await dbMod.get(dbMod.ref(db, 'users/' + fbUser.uid));
      const existingByContact = await findExistingUserByContact(channel, activeContactValue);

      if (directSnap.exists() || existingByContact) {
        const targetProfile = directSnap.exists() ? directSnap.val() : existingByContact;
        await dbMod.update(dbMod.ref(db, 'users/' + targetProfile.uid), {
          online: true,
          lastLoginAt: Date.now()
        });
        localStorage.setItem('sk_logged_in', '1');
        localStorage.setItem('sk_active_uid', targetProfile.uid);
        window.location.replace('p1.html');
        return;
      }

      stepCode.style.display = 'none';
      stepProfile.style.display = 'flex';
      stepTitle.textContent = 'Ваш профиль';
      stepDesc.textContent = 'Придумайте уникальный @username и имя для общения';
      document.getElementById('reg-username').focus();
    } catch (err) {
      showToast('Неверный код или ошибка входа: ' + err.message, true);
    } finally {
      confirmCodeBtn.disabled = false;
    }
  };

  const regUserInp = document.getElementById('reg-username');
  let checkTimer = null;
  const statusHint = document.createElement('div');
  statusHint.style.cssText = 'font-size:12px;font-weight:600;margin-top:-4px;';
  regUserInp?.parentElement?.after(statusHint);

  regUserInp?.addEventListener('input', () => {
    clearTimeout(checkTimer);
    const clean = normalizeUsername(regUserInp.value);
    if (!clean) { statusHint.textContent = ''; return; }
    statusHint.style.color = '#666';
    statusHint.textContent = 'Проверка имени...';
    checkTimer = setTimeout(async () => {
      const res = await checkUsernameAvailable(clean);
      statusHint.style.color = res.ok ? '#16a34a' : '#e53935';
      statusHint.textContent = res.reason;
    }, 300);
  });

  finishRegBtn.onclick = async () => {
    if (!pendingFirebaseUser) return;
    const cleanUser = normalizeUsername(document.getElementById('reg-username').value);
    const nick = document.getElementById('reg-nick').value.trim() || cleanUser;
    const fullName = document.getElementById('reg-fullname').value.trim();

    finishRegBtn.disabled = true;
    try {
      // Проверяем, нет ли уже твоего старого аккаунта с этим @username
      const allSnap = await dbMod.get(dbMod.ref(db, 'users'));
      if (allSnap.exists()) {
        const existingAccount = Object.values(allSnap.val()).find(u => (u.username || '').toLowerCase() === cleanUser);
        if (existingAccount && (!existingAccount.email || normalizeEmail(existingAccount.email) === activeContactValue)) {
          await dbMod.update(dbMod.ref(db, 'users/' + existingAccount.uid), {
            email: activeContactValue,
            online: true,
            lastLoginAt: Date.now()
          });
          localStorage.setItem('sk_logged_in', '1');
          localStorage.setItem('sk_active_uid', existingAccount.uid);
          window.location.replace('p1.html');
          return;
        }
      }

      const check = await checkUsernameAvailable(cleanUser);
      if (!check.ok) {
        showToast(check.reason, true);
        finishRegBtn.disabled = false;
        return;
      }


      const duplicate = await findExistingUserByContact(channel, activeContactValue);
      if (duplicate) {
        localStorage.setItem('sk_logged_in', '1');
        localStorage.setItem('sk_active_uid', duplicate.uid);
        window.location.replace('p1.html');
        return;
      }

      const uid = pendingFirebaseUser.uid;
      await dbMod.set(dbMod.ref(db, 'usernames/' + cleanUser), uid);
      await dbMod.set(dbMod.ref(db, 'users/' + uid), {
        uid,
        name: nick,
        username: cleanUser,
        fullName,
        phone: channel === 'phone' ? activeContactValue : '',
        email: channel === 'email' ? activeContactValue : '',
        bio: '',
        privPhone: 'nobody',
        privDm: 'all',
        role: 'user',
        isPremium: false,
        online: true,
        createdAt: Date.now()
      });

      localStorage.setItem('sk_logged_in', '1');
      localStorage.setItem('sk_active_uid', uid);
      window.location.replace('p1.html');
    } catch (err) {
      showToast('Ошибка регистрации: ' + err.message, true);
      finishRegBtn.disabled = false;
    }
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSakuraAuthUI);
} else {
  initSakuraAuthUI();
}
