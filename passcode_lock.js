import { getLangCode } from './i18n.js';

const L = {
  ru: { lockTip: 'Заблокировать экран', title: 'Введите код-пароль', sub: 'Приложение заблокировано', wrong: 'Неверный код-пароль', unlock: 'Разблокировать', logout: 'Выйти из аккаунта' },
  uk: { lockTip: 'Заблокувати екран', title: 'Введіть код-пароль', sub: 'Додаток заблоковано', wrong: 'Невірний код-пароль', unlock: 'Розблокувати', logout: 'Вийти з акаунта' },
  en: { lockTip: 'Lock screen', title: 'Enter Passcode', sub: 'App is locked', wrong: 'Incorrect passcode', unlock: 'Unlock', logout: 'Log Out' }
};
const tr = (k) => (L[getLangCode()] || L.ru)[k] || L.ru[k];

function showLockOverlay() {
  const savedPin = localStorage.getItem('sk-passcode');
  if (!savedPin || document.getElementById('sk-passcode-screen')) return;
  sessionStorage.setItem('sk-is-locked', '1');

  const box = document.createElement('div');
  box.id = 'sk-passcode-screen';
  box.style.cssText = 'position:fixed;inset:0;background:rgba(14,22,33,0.96);backdrop-filter:blur(18px);display:flex;justify-content:center;align-items:center;z-index:250000;color:#fff;';

  const card = document.createElement('div');
  card.style.cssText = 'width:90%;max-width:340px;background:#17212b;padding:28px;border-radius:22px;text-align:center;display:flex;flex-direction:column;gap:14px;box-shadow:0 24px 60px rgba(0,0,0,0.6);';
  card.innerHTML = `<div style="font-size:44px;">🔒</div><h3 style="margin:0;">${tr('title')}</h3><p style="font-size:13px;color:#7f91a4;margin:0;">${tr('sub')}</p>`;

  const inp = document.createElement('input');
  inp.type = 'password';
  inp.maxLength = 6;
  inp.placeholder = '••••';
  inp.style.cssText = 'text-align:center;font-size:26px;letter-spacing:10px;padding:12px;border-radius:14px;background:#242f3d;color:#fff;border:1px solid rgba(255,255,255,0.15);';

  const err = document.createElement('div');
  err.style.cssText = 'color:#f87171;font-size:13px;min-height:18px;';

  const check = () => {
    if (inp.value === savedPin) {
      sessionStorage.removeItem('sk-is-locked');
      box.remove();
      resetIdleTimer();
    } else {
      err.textContent = tr('wrong');
      inp.value = '';
    }
  };
  inp.oninput = () => { err.textContent = ''; if (inp.value === savedPin) check(); };
  inp.onkeypress = (e) => { if (e.key === 'Enter') check(); };

  const btn = document.createElement('button');
  btn.className = 'btn-primary';
  btn.textContent = tr('unlock');
  btn.onclick = check;

  const outBtn = document.createElement('button');
  outBtn.className = 'btn-link';
  outBtn.textContent = tr('logout');
  outBtn.onclick = () => {
    localStorage.removeItem('sk-passcode');
    sessionStorage.removeItem('sk-is-locked');
    indexedDB.deleteDatabase('firebaseLocalStorageDb');
    location.href = 'index.html';
  };

  card.append(inp, err, btn, outBtn);
  box.appendChild(card);
  document.body.appendChild(box);
  setTimeout(() => inp.focus(), 50);
}

// Автоблокировка при бездействии
let idleTimer = null;
function resetIdleTimer() {
  clearTimeout(idleTimer);
  const mins = Number(localStorage.getItem('sk-auto-lock-min') || '0');
  if (mins > 0 && localStorage.getItem('sk-passcode')) {
    idleTimer = setTimeout(showLockOverlay, mins * 60 * 1000);
  }
}
['mousemove', 'keydown', 'click', 'touchstart'].forEach(ev => window.addEventListener(ev, resetIdleTimer, { passive: true }));

// Добавляем иконку замка в шапку левой панели (рядом с кнопкой ☰)
window.addEventListener('DOMContentLoaded', () => {
  const sbHeader = document.querySelector('.sidebar-header');
  if (sbHeader && !document.getElementById('btn-lock-app')) {
    const lockBtn = document.createElement('button');
    lockBtn.id = 'btn-lock-app';
    lockBtn.className = 'icon-btn';
    lockBtn.title = tr('lockTip');
    const syncIcon = () => { lockBtn.textContent = localStorage.getItem('sk-passcode') ? '🔓' : '🔒'; };
    syncIcon();

    lockBtn.onclick = () => {
      if (localStorage.getItem('sk-passcode')) {
        showLockOverlay();
      } else {
        document.getElementById('open-settings')?.click();
        setTimeout(() => document.getElementById('r-priv')?.click(), 60);
      }
    };
    sbHeader.insertBefore(lockBtn, sbHeader.children[1]);
    window.addEventListener('storage', syncIcon);
  }

  if (sessionStorage.getItem('sk-is-locked') === '1' && localStorage.getItem('sk-passcode')) {
    showLockOverlay();
  }
  resetIdleTimer();
});

export { showLockOverlay, resetIdleTimer };
