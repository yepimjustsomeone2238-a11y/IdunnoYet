import { getLangCode } from './i18n.js';

// 1. Жестко фиксируем размер круглых аватарок в настройках и чатах, чтобы фото не вылезало за края
const fixCss = document.createElement('style');
fixCss.textContent = `
  .sm-prof .large-avatar, .sm-prof .large-avatar img {
    width: 60px !important;
    height: 60px !important;
    min-width: 60px !important;
    max-width: 60px !important;
    border-radius: 50% !important;
    object-fit: cover !important;
    overflow: hidden !important;
    display: block !important;
  }
  .sk-toast-pop {
    position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%);
    background: #17212b; color: #fff; padding: 12px 20px; border-radius: 14px;
    font-size: 14px; font-weight: 600; box-shadow: 0 10px 30px rgba(0,0,0,0.45);
    z-index: 200000; border: 1px solid rgba(255,255,255,0.12);
    animation: fadeUp 0.2s ease-out;
  }
  @keyframes fadeUp { from { opacity: 0; transform: translate(-50%, 10px); } to { opacity: 1; transform: translate(-50%, 0); } }
`;
document.head.appendChild(fixCss);

// 2. Словарь перевода для всех системных уведомлений и действий
const MSG_TRANSLATIONS = {
  'Аватарка обновлена!': { uk: 'Аватарку оновлено!', en: 'Profile photo updated!', pl: 'Zdjęcie profilowe zaktualizowane!', de: 'Profilbild aktualisiert!' },
  'Сохранено!': { uk: 'Збережено!', en: 'Saved!', pl: 'Zapisano!', de: 'Gespeichert!' },
  'Укажите имя': { uk: 'Вкажіть ім’я', en: 'Please enter a name', pl: 'Podaj imię', de: 'Bitte Namen eingeben' },
  'Неверный @username': { uk: 'Невірний @username', en: 'Invalid @username', pl: 'Nieprawidłowy @username', de: 'Ungültiger @username' },
  'Неверный облачный пароль!': { uk: 'Невірний хмарний пароль!', en: 'Incorrect cloud password!', pl: 'Nieprawidłowe hasło w chmurze!', de: 'Falsches Cloud-Passwort!' },
  'Облачный пароль сброшен!': { uk: 'Хмарний пароль скинуто!', en: 'Cloud password reset!', pl: 'Hasło w chmurze zresetowane!', de: 'Cloud-Passwort zurückgesetzt!' }
};

function translateText(raw) {
  const clean = String(raw).replace(/^[✅❌🔔📁⚙️🎙️🔋🌟🏪🎁]\s*/, '').trim();
  const code = getLangCode();
  if (code === 'ru') return raw;
  for (const [ruKey, map] of Object.entries(MSG_TRANSLATIONS)) {
    if (clean.includes(ruKey)) {
      return map[code] || map.en || raw;
    }
  }
  return raw;
}

// 3. Перехватываем системные окна Windows (window.alert) и показываем красивые плашки Sakura Chat
window.alert = (msg) => {
  const text = translateText(msg);
  const pop = document.createElement('div');
  pop.className = 'sk-toast-pop';
  pop.textContent = text;
  document.body.appendChild(pop);
  setTimeout(() => {
    pop.style.opacity = '0';
    pop.style.transition = 'opacity 0.25s';
    setTimeout(() => pop.remove(), 260);
  }, 3000);
};
