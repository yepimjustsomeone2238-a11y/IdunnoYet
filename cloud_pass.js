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

// Проверка облачного пароля при входе в аккаунт
authMod.onAuthStateChanged(auth, async (user) => {
  if (!user || !window.location.pathname.includes('p1.html')) return;
  if (sessionStorage.getItem('sk_2fa_passed_' + user.uid) === '1') return;

  const snap = await dbMod.get(dbMod.ref(db, 'users/' + user.uid));
  const data = snap.val() || {};
  if (!data.cloudPassword) return;

  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(14,22,33,0.92);backdrop-filter:blur(14px);display:flex;justify-content:center;align-items:center;z-index:100000;padding:16px;';

  const card = document.createElement('div');
  card.style.cssText = 'background:#17212b;color:#fff;width:100%;max-width:380px;padding:28px;border-radius:20px;text-align:center;display:flex;flex-direction:column;gap:12px;box-shadow:0 20px 50px rgba(0,0,0,0.5);';

  const hintHtml = data.cloudHint ? `<p style="font-size:13px;color:#7f91a4;">Подсказка: <b>${data.cloudHint}</b></p>` : '';
  card.innerHTML = `<div style="font-size:44px;">🔐</div><h3>Облачный пароль</h3><p style="font-size:13px;color:#8b9bb4;">Ваш аккаунт защищён дополнительным паролем.</p>${hintHtml}`;

  const inp = document.createElement('input');
  inp.type = 'password';
  inp.placeholder = 'Введите облачный пароль';
  inp.style.cssText = 'text-align:center;font-size:16px;padding:12px;border-radius:12px;';

  const btn = document.createElement('button');
  btn.className = 'btn-primary';
  btn.textContent = 'Разблокировать 🌸';
  btn.onclick = () => {
    if (inp.value === data.cloudPassword) {
      sessionStorage.setItem('sk_2fa_passed_' + user.uid, '1');
      overlay.remove();
    } else {
      alert('Неверный облачный пароль!');
    }
  };
  inp.onkeypress = (e) => { if (e.key === 'Enter') btn.click(); };

  const forgot = document.createElement('button');
  forgot.className = 'btn-link';
  forgot.textContent = 'Забыли пароль? Сбросить через почту';
  forgot.onclick = async () => {
    if (!user.email) return alert('Почта не привязана. Обратитесь в поддержку Sakura.');
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    await fetch('https://' + ['api', 'emailjs', 'com'].join('.') + '/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: 'service_g9bmpsg',
        template_id: 'template_8v2wi5f',
        user_id: '6B9RuA9WXlg2szR34',
        template_params: { email: user.email, passcode: resetCode, time: '15 минут' }
      })
    });
    const entered = prompt(`Мы отправили код сброса на ${user.email}. Введите его:`);
    if (entered === resetCode) {
      await dbMod.remove(dbMod.ref(db, `users/${user.uid}/cloudPassword`));
      sessionStorage.setItem('sk_2fa_passed_' + user.uid, '1');
      alert('✅ Облачный пароль сброшен!');
      overlay.remove();
    } else if (entered) {
      alert('Неверный код сброса.');
    }
  };

  card.append(inp, btn, forgot);
  overlay.appendChild(card);
  document.body.appendChild(overlay);
});
