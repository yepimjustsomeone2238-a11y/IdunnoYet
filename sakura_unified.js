import { getLangCode } from './i18n.js';

// 1. Перевод системных уведомлений и замена window.alert на аккуратные тосты
const MSG_TRANSLATIONS = {
  'Аватарка обновлена!': { uk: 'Аватарку оновлено!', en: 'Profile photo updated!', pl: 'Zdjęcie profilowe zaktualizowane!', de: 'Profilbild aktualisiert!' },
  'Сохранено!': { uk: 'Збережено!', en: 'Saved!', pl: 'Zapisano!', de: 'Gespeichert!' },
  'Укажите имя': { uk: 'Вкажіть ім’я', en: 'Please enter a name', pl: 'Podaj imię', de: 'Bitte Namen eingeben' },
  'Неверный @username': { uk: 'Невірний @username', en: 'Invalid @username', pl: 'Nieprawidłowy @username', de: 'Ungültiger @username' }
};

window.alert = (msg) => {
  const clean = String(msg).replace(/^[✅❌🔔📁⚙️🎙️🔋🌟🏪🎁⚛️]\s*/, '').trim();
  const code = getLangCode();
  let text = msg;
  if (code !== 'ru') {
    for (const [ruKey, map] of Object.entries(MSG_TRANSLATIONS)) {
      if (clean.includes(ruKey)) { text = map[code] || map.en || msg; break; }
    }
  }
  const pop = document.createElement('div');
  pop.className = 'sk-toast-pop';
  pop.textContent = text;
  document.body.appendChild(pop);
  setTimeout(() => { pop.style.opacity = '0'; pop.style.transition = 'opacity 0.25s'; setTimeout(() => pop.remove(), 260); }, 2800);
};

// 2. Замена любых иконок молнии (⚡) на Атом (⚛️) по всему интерфейсу
function replaceLightningWithAtom() {
  document.querySelectorAll('button, span, div, title').forEach(el => {
    if (el.childNodes.length === 1 && el.firstChild.nodeType === 3 && el.textContent.includes('⚡')) {
      el.textContent = el.textContent.replace(/⚡/g, '⚛️');
    }
    if (el.title && el.title.includes('⚡')) {
      el.title = el.title.replace(/⚡/g, '⚛️');
    }
  });
}

window.addEventListener('DOMContentLoaded', () => {
  replaceLightningWithAtom();
  const obs = new MutationObserver(replaceLightningWithAtom);
  obs.observe(document.body, { childList: true, subtree: true });

  // 3. Шапка чата: кнопка "Назад" для телефона + Поиск, Звонок, Атом (Быстрые функции) и Меню
  const header = document.querySelector('.chat-header');
  if (header && !document.getElementById('mob-back-btn')) {
    const backBtn = document.createElement('button');
    backBtn.id = 'mob-back-btn';
    backBtn.className = 'icon-btn';
    backBtn.textContent = '←';
    backBtn.title = 'Назад к чатам';
    backBtn.onclick = () => document.body.classList.remove('mob-in-chat');
    header.insertBefore(backBtn, header.firstChild);
  }

  if (header && !document.getElementById('hdr-tools')) {
    const tools = document.createElement('div');
    tools.id = 'hdr-tools';
    tools.style.cssText = 'display:flex;align-items:center;gap:4px;';

    const mkBtn = (id, ico, title) => {
      const b = document.createElement('button');
      b.id = id; b.className = 'icon-btn'; b.textContent = ico; b.title = title;
      b.style.fontSize = '17px';
      return b;
    };

    const btnAtom = mkBtn('hdr-atom-hub', '⚛️', 'Sakura Atom: быстрые режимы');
    btnAtom.onclick = () => {
      const isDark = document.body.classList.toggle('sk-dark');
      localStorage.setItem('sk-theme-mode', isDark ? 'night' : 'day');
      alert(isDark ? '⚛️ Включена ночная тема' : '⚛️ Включена светлая тема');
    };

    const btnSearch = mkBtn('hdr-msg-search', '🔍', 'Поиск по сообщениям');
    const btnCall = mkBtn('hdr-voice-call', '📞', 'Голосовой / Видеозвонок');
    const btnMore = mkBtn('hdr-chat-more', '⋮', 'Действия с чатом');

    tools.append(btnAtom, btnSearch, btnCall, btnMore);
    header.appendChild(tools);
  }

  // 4. Мобильный переход в чат при нажатии на любой элемент списка чатов
  document.getElementById('chat-list')?.addEventListener('click', (e) => {
    if (e.target.closest('.chat-item') && window.innerWidth <= 820) {
      document.body.classList.add('mob-in-chat');
    }
  });

  // 5. Строка ввода: [📎] [Поле] [😊] [🎤 / ➤]
  const inputBar = document.getElementById('input-bar');
  const msgInput = document.getElementById('msg-input');
  const sendBtn = document.getElementById('send-btn');

  if (inputBar && msgInput && sendBtn && !document.getElementById('btn-attach-media')) {
    const attachBtn = document.createElement('button');
    attachBtn.id = 'btn-attach-media'; attachBtn.type = 'button'; attachBtn.className = 'icon-btn';
    attachBtn.textContent = '📎'; attachBtn.title = 'Прикрепить фото или файл'; attachBtn.style.fontSize = '19px';

    const emojiBtn = document.createElement('button');
    emojiBtn.id = 'btn-emoji-picker'; emojiBtn.type = 'button'; emojiBtn.className = 'icon-btn';
    emojiBtn.textContent = '😊'; emojiBtn.title = 'Эмодзи'; emojiBtn.style.fontSize = '19px';

    inputBar.insertBefore(attachBtn, msgInput);
    inputBar.insertBefore(emojiBtn, sendBtn);

    sendBtn.textContent = '🎤';
    const syncSendIcon = () => {
      sendBtn.textContent = msgInput.value.trim().length > 0 ? '➤' : '🎤';
    };
    msgInput.addEventListener('input', syncSendIcon);
    sendBtn.addEventListener('click', () => setTimeout(syncSendIcon, 50));
  }
});
