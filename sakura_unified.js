import { getLangCode } from './i18n.js';

export const TG_SVG = {
  back: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
  atom: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="2" fill="currentColor"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(30 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(150 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(90 12 12)"/></svg>',
  search: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  phone: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
  dots: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>',
  menu: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
  plus: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>'
};

// Автоматическая замена любой молнии ⚡ на Атом ⚛️ в тексте на экране
function replaceAllLightning() {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    if (node.nodeValue && node.nodeValue.includes('⚡')) {
      node.nodeValue = node.nodeValue.replace(/⚡/g, '⚛️');
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  replaceAllLightning();
  new MutationObserver(replaceAllLightning).observe(document.body, { childList: true, subtree: true, characterData: true });

  const openSet = document.getElementById('open-settings');
  if (openSet) openSet.innerHTML = TG_SVG.menu;
  const openGrp = document.getElementById('open-create-group');
  if (openGrp) openGrp.innerHTML = TG_SVG.plus;

  const header = document.querySelector('.chat-header');
  if (header) {
    // Удаляем все старые кнопки назад и ставим одну рабочую
    header.querySelectorAll('#mob-back-btn, #mobile-back-chats, .mobile-back-btn').forEach(el => el.remove());
    const backBtn = document.createElement('button');
    backBtn.id = 'mob-back-btn';
    backBtn.type = 'button';
    backBtn.className = 'icon-btn tg-svg-btn';
    backBtn.innerHTML = TG_SVG.back;
    backBtn.title = 'Назад к списку чатов';
    backBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      document.body.classList.remove('mob-in-chat', 'mobile-chat-open');
    });
    header.insertBefore(backBtn, header.firstChild);

    document.getElementById('hdr-tools')?.remove();
    const tools = document.createElement('div');
    tools.id = 'hdr-tools';
    tools.style.cssText = 'display:flex;align-items:center;gap:2px;flex-shrink:0;';

    const mkBtn = (id, svg, title) => {
      const b = document.createElement('button');
      b.id = id; b.type = 'button'; b.className = 'icon-btn tg-svg-btn'; b.innerHTML = svg; b.title = title;
      return b;
    };

    const btnAtom = mkBtn('hdr-atom-hub', TG_SVG.atom, 'Sakura Atom: смена темы');
    btnAtom.onclick = () => {
      const isDark = document.body.classList.toggle('sk-dark');
      localStorage.setItem('sk-theme-mode', isDark ? 'night' : 'day');
    };

    const btnMore = mkBtn('hdr-chat-more', TG_SVG.dots, 'Меню чата');
    btnMore.onclick = (e) => {
      e.stopPropagation();
      const old = document.getElementById('sk-chat-dd');
      if (old) { old.remove(); return; }
      const dd = document.createElement('div');
      dd.id = 'sk-chat-dd';
      dd.className = 'sk-dropdown-menu';
      dd.innerHTML = `
        <button class="sk-dd-item" data-act="info">ℹ️ Информация о чате</button>
        <button class="sk-dd-item" data-act="search">🔍 Поиск сообщений</button>
        <button class="sk-dd-item" data-act="call">📞 Аудио / Видеозвонок</button>
        <button class="sk-dd-item" data-act="mute">🔕 Без звука</button>
      `;
      dd.onclick = (ev) => {
        const act = ev.target.closest('[data-act]')?.dataset.act;
        dd.remove();
        if (act === 'info') document.getElementById('chat-header-info')?.click();
        if (act === 'search') document.getElementById('hdr-msg-search')?.click();
        if (act === 'call') document.getElementById('hdr-voice-call')?.click();
        if (act === 'mute') alert('🔕 Уведомления для этого чата отключены');
      };
      document.body.appendChild(dd);
    };

    tools.append(
      btnAtom,
      mkBtn('hdr-msg-search', TG_SVG.search, 'Поиск по сообщениям'),
      mkBtn('hdr-voice-call', TG_SVG.phone, 'Звонок'),
      btnMore
    );
    header.appendChild(tools);
  }

  document.addEventListener('click', () => document.getElementById('sk-chat-dd')?.remove());

  document.getElementById('chat-list')?.addEventListener('click', (e) => {
    if (e.target.closest('.chat-item') && window.innerWidth <= 820) {
      document.body.classList.add('mob-in-chat');
    }
  });
});
