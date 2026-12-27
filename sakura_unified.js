import { getLangCode } from './i18n.js';
import { WALLPAPERS, applyWallpaper } from './wallpapers.js';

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

export const TG_SOUND = {
  play(type) {
    if (localStorage.getItem('sk-sound') === 'false') return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const now = ctx.currentTime;
      if (type === 'send') {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(520, now);
        o.frequency.exponentialRampToValueAtTime(980, now + 0.08);
        g.gain.setValueAtTime(0.08, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        o.connect(g); g.connect(ctx.destination);
        o.start(now); o.stop(now + 0.09);
      } else if (type === 'receive') {
        [660, 880].forEach((freq, idx) => {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(freq, now + idx * 0.09);
          g.gain.setValueAtTime(0.11, now + idx * 0.09);
          g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.16);
          o.connect(g); g.connect(ctx.destination);
          o.start(now + idx * 0.09); o.stop(now + idx * 0.09 + 0.16);
        });
      } else if (type === 'ring') {
        [523, 659, 784].forEach((freq, idx) => {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = 'triangle';
          o.frequency.setValueAtTime(freq, now + idx * 0.11);
          g.gain.setValueAtTime(0.12, now + idx * 0.11);
          g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.22);
          o.connect(g); g.connect(ctx.destination);
          o.start(now + idx * 0.11); o.stop(now + idx * 0.11 + 0.22);
        });
      }
    } catch {}
  }
};
window.TG_SOUND = TG_SOUND;

export const TG_SVG = {
  back: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
  atom: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="2" fill="currentColor"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(30 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(150 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(90 12 12)"/></svg>',
  search: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  phone: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
  dots: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>',
  menu: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
  plus: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  drawer: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="3"/><line x1="15" y1="3" x2="15" y2="21"/></svg>',
  poll: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
  sun: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#fbbf24" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>',
  moon: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
  user: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
  reply: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 17 4 12 9 7"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/></svg>',
  copy: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  forward: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 17 20 12 15 7"/><path d="M4 18v-2a4 4 0 0 1 4-4h12"/></svg>',
  pin: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>',
  edit: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
  trash: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
  mute: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
  checks: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>'
};
const ATOM_THEMES = [
  { id: 'classic', name: 'Классика', bg: 'linear-gradient(135deg,#b8df9e,#8ec47e)', wp: 'classic-garden', dark: false },
  { id: 'day', name: 'День', bg: 'linear-gradient(135deg,#8ec5fc,#e0c3fc)', wp: 'classic-day', dark: false },
  { id: 'sakura-night', name: 'Сакура', bg: 'linear-gradient(135deg,#2b193d,#4a154b)', wp: 'night-sakura', dark: true },
  { id: 'night', name: 'Ночь', bg: '#17212b', wp: 'classic-night', dark: true }
];
const ATOM_ACCENTS = ['#5288c1', '#38bdf8', '#4ade80', '#e75480', '#fb923c', '#a855f7', '#f87171', '#eab308'];

window.alert = (msg) => {
  const clean = String(msg).replace(/^[✅❌🔔📁⚙️🎙️🔋🌟🏪🎁⚛️🔕📋🚫]\s*/, '').trim();
  const pop = document.createElement('div');
  pop.className = 'sk-toast-pop';
  pop.textContent = clean;
  document.body.appendChild(pop);
  setTimeout(() => { pop.style.opacity = '0'; pop.style.transition = 'opacity 0.25s'; setTimeout(() => pop.remove(), 260); }, 2600);
};

function formatLastSeen(onlineVal, hideOnline) {
  if (hideOnline) return 'был(а) недавно';
  if (onlineVal === true) return 'в сети';
  if (typeof onlineVal === 'number') {
    const diffMin = Math.floor((Date.now() - onlineVal) / 60000);
    if (diffMin < 2) return 'был(а) только что';
    if (diffMin < 60) return 'был(а) ' + diffMin + ' мин. назад';
    const d = new Date(onlineVal);
    return 'был(а) в ' + d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  }
  return 'был(а) недавно';
}

const proCss = document.createElement('style');
proCss.textContent = `
  .tg-atom-pop { position: fixed; top: 56px; right: 54px; width: 290px; background: #ffffff; color: #1c1e21; border-radius: 16px; box-shadow: 0 16px 42px rgba(0,0,0,0.4); padding: 14px; z-index: 265000; display: flex; flex-direction: column; gap: 12px; }
  body.sk-dark .tg-atom-pop { background: #17212b; color: #f3f4f6; border: 1px solid rgba(255,255,255,0.12); }
  .tg-atom-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
  .tg-atom-tcard { display: flex; flex-direction: column; align-items: center; gap: 4px; cursor: pointer; font-size: 11px; }
  .tg-atom-tbox { width: 100%; height: 42px; border-radius: 8px; border: 2px solid transparent; }
  .tg-atom-tcard.active .tg-atom-tbox { border-color: var(--sk-accent, #38bdf8); }
  .tg-atom-dots { display: flex; justify-content: space-between; }
  .tg-atom-dot { width: 22px; height: 22px; border-radius: 50%; cursor: pointer; }
  .tg-atom-dot.active { box-shadow: 0 0 0 2px #17212b, 0 0 0 4px var(--sk-accent, #38bdf8); }
  .tg-right-drawer { width: 320px; min-width: 320px; height: 100%; background: rgba(255,255,255,0.97); color: #18191c; border-left: 1px solid rgba(0,0,0,0.08); display: flex; flex-direction: column; overflow-y: auto; flex-shrink: 0; }
  body.sk-dark .tg-right-drawer { background: #17212b; color: #f3f4f6; border-left-color: rgba(255,255,255,0.08); }
  @media (max-width: 1050px) { .tg-right-drawer { position: fixed; right: 0; top: 0; bottom: 0; z-index: 145000; box-shadow: -10px 0 30px rgba(0,0,0,0.45); } }
  .tg-ctx-menu { position: fixed; z-index: 260000; min-width: 205px; background: #ffffff; color: #1c1e21; border-radius: 14px; box-shadow: 0 12px 32px rgba(0,0,0,0.35); padding: 6px; display: flex; flex-direction: column; gap: 2px; }
  body.sk-dark .tg-ctx-menu { background: #1e2c3a; color: #f3f4f6; border: 1px solid rgba(255,255,255,0.1); }
  .tg-ctx-item { display: flex; align-items: center; gap: 10px; padding: 9px 12px; border: none; background: transparent; color: inherit; font-size: 13.5px; border-radius: 9px; cursor: pointer; text-align: left; }
  .tg-ctx-item:hover { background: rgba(128,128,128,0.15); }
  .tg-ctx-item.danger { color: #ef4444; }
  .tg-fmt-bar { position: fixed; z-index: 250000; background: #17212b; color: #fff; border-radius: 12px; padding: 4px 6px; display: none; gap: 4px; box-shadow: 0 8px 24px rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.12); }
  .tg-fmt-btn { background: transparent; border: none; color: #fff; font-weight: 700; padding: 5px 8px; border-radius: 7px; cursor: pointer; font-size: 13px; }
  .tg-fmt-btn:hover { background: rgba(255,255,255,0.15); }
  #tg-scroll-down { position: fixed; right: 22px; bottom: 76px; width: 40px; height: 40px; border-radius: 50%; border: none; background: #1e2c3a; color: #fff; box-shadow: 0 6px 18px rgba(0,0,0,0.35); cursor: pointer; font-size: 18px; display: none; align-items: center; justify-content: center; z-index: 90; }
  .tg-poll-box { background: rgba(56, 189, 248, 0.08); border: 1px solid rgba(56, 189, 248, 0.25); border-radius: 12px; padding: 10px 12px; margin-top: 4px; min-width: 230px; }
  .tg-poll-opt { position: relative; padding: 7px 10px; border-radius: 8px; margin-top: 6px; background: rgba(128,128,128,0.14); cursor: pointer; overflow: hidden; display: flex; justify-content: space-between; font-size: 13px; }
  .tg-poll-fill { position: absolute; left: 0; top: 0; bottom: 0; background: rgba(56, 189, 248, 0.28); pointer-events: none; transition: width 0.25s; }
`;
document.head.appendChild(proCss);

function openAtomHubPopup() {
  const existing = document.getElementById('tg-atom-pop');
  if (existing) { existing.remove(); return; }
  const curMode = localStorage.getItem('sk-theme-mode') || 'night';
  const curAccent = localStorage.getItem('sk-accent') || '#5288c1';
  const pop = document.createElement('div');
  pop.id = 'tg-atom-pop';
  pop.className = 'tg-atom-pop';
  pop.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;"><b style="font-size:14px;">Sakura Atom — Оформление</b><button type="button" id="atom-cls" class="sm-hbtn" style="width:26px;height:26px;">✕</button></div><div class="tg-atom-grid">' + ATOM_THEMES.map(th => '<div class="tg-atom-tcard' + (curMode === th.id ? ' active' : '') + '" data-tid="' + th.id + '" data-wp="' + th.wp + '" data-dark="' + th.dark + '"><div class="tg-atom-tbox" style="background:' + th.bg + ';"></div><span>' + th.name + '</span></div>').join('') + '</div><div class="tg-atom-dots">' + ATOM_ACCENTS.map(col => '<div class="tg-atom-dot' + (curAccent === col ? ' active' : '') + '" data-col="' + col + '" style="background:' + col + ';"></div>').join('') + '</div><button type="button" id="atom-open-themes" class="sm-link" style="font-size:13px;">Все 20 обоев и настройки тем</button>';
  document.body.appendChild(pop);
  pop.querySelector('#atom-cls').onclick = () => pop.remove();
  pop.querySelectorAll('[data-tid]').forEach(card => {
    card.onclick = () => {
      localStorage.setItem('sk-theme-mode', card.dataset.tid);
      localStorage.removeItem('sk-custom-wp');
      document.body.classList.toggle('sk-dark', card.dataset.dark === 'true');
      applyWallpaper(card.dataset.wp);
      pop.remove();
      openAtomHubPopup();
    };
  });
  pop.querySelectorAll('[data-col]').forEach(dot => {
    dot.onclick = () => {
      localStorage.setItem('sk-accent', dot.dataset.col);
      document.documentElement.style.setProperty('--sk-accent', dot.dataset.col);
      pop.remove();
      openAtomHubPopup();
    };
  });
  pop.querySelector('#atom-open-themes').onclick = () => { pop.remove(); document.getElementById('open-settings')?.click(); };
}
window.addEventListener('DOMContentLoaded', () => {
  const openSet = document.getElementById('open-settings');
  if (openSet) openSet.innerHTML = TG_SVG.menu;
  const openGrp = document.getElementById('open-create-group');
  if (openGrp) openGrp.innerHTML = TG_SVG.plus;

  // Убираем старый бесполезный замок и ставим видимую кнопку День/Ночь
  const sbHeader = document.querySelector('.sidebar-header');
  if (sbHeader) {
    sbHeader.querySelectorAll('#lock-now-btn, .lock-btn, [title*="Заблокировать"]').forEach(el => el.remove());
    if (!document.getElementById('visible-day-night-btn')) {
      const dnBtn = document.createElement('button');
      dnBtn.id = 'visible-day-night-btn';
      dnBtn.type = 'button';
      dnBtn.className = 'icon-btn tg-svg-btn';
      dnBtn.title = 'Переключить День / Ночь';
      const syncDnIcon = () => { dnBtn.innerHTML = document.body.classList.contains('sk-dark') ? TG_SVG.sun : TG_SVG.moon; };
      syncDnIcon();
      dnBtn.onclick = () => {
        const isDark = document.body.classList.toggle('sk-dark');
        localStorage.setItem('sk-theme-mode', isDark ? 'night' : 'day');
        localStorage.removeItem('sk-custom-wp');
        applyWallpaper(isDark ? 'classic-night' : 'classic-day');
        syncDnIcon();
      };
      sbHeader.insertBefore(dnBtn, document.getElementById('open-create-group'));
    }
  }

  // Живой разделитель окон (Resizer) как в Telegram Desktop
  const sidebar = document.querySelector('.sidebar');
  const chatMain = document.querySelector('.chat-main');
  if (sidebar && chatMain && !document.querySelector('.tg-resizer')) {
    const savedW = localStorage.getItem('tg_sidebar_w');
    if (savedW) document.documentElement.style.setProperty('--tg-sidebar-w', savedW + 'px');
    const resizer = document.createElement('div');
    resizer.className = 'tg-resizer';
    sidebar.after(resizer);
    let isDragging = false;
    resizer.addEventListener('mousedown', (e) => { isDragging = true; resizer.classList.add('dragging'); document.body.style.userSelect = 'none'; e.preventDefault(); });
    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      const newW = Math.min(480, Math.max(260, e.clientX));
      document.documentElement.style.setProperty('--tg-sidebar-w', newW + 'px');
      localStorage.setItem('tg_sidebar_w', String(newW));
    });
    window.addEventListener('mouseup', () => { if (!isDragging) return; isDragging = false; resizer.classList.remove('dragging'); document.body.style.userSelect = ''; });
  }

  // Правая шапка чата (все SVG-кнопки Telegram)
  const header = document.querySelector('.chat-header');
  if (header) {
    header.querySelectorAll('#mob-back-btn, #mobile-back-chats, .mobile-back-btn').forEach(el => el.remove());
    const backBtn = document.createElement('button');
    backBtn.id = 'mob-back-btn'; backBtn.type = 'button'; backBtn.className = 'icon-btn tg-svg-btn';
    backBtn.innerHTML = TG_SVG.back; backBtn.title = 'Назад к списку чатов';
    backBtn.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); document.body.classList.remove('mob-in-chat', 'mobile-chat-open'); });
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

    const btnAtom = mkBtn('hdr-atom-hub', TG_SVG.atom, 'Sakura Atom: темы и цвета');
    btnAtom.onclick = (e) => { e.stopPropagation(); openAtomHubPopup(); };

    const btnMore = mkBtn('hdr-chat-more', TG_SVG.dots, 'Меню чата');
    btnMore.onclick = (e) => {
      e.stopPropagation();
      const old = document.getElementById('sk-chat-dd');
      if (old) { old.remove(); return; }
      const dd = document.createElement('div');
      dd.id = 'sk-chat-dd'; dd.className = 'sk-dropdown-menu';
      dd.innerHTML = '<button class="sk-dd-item" data-act="profile">' + TG_SVG.user + '<span>Подробный профиль</span></button><button class="sk-dd-item" data-act="drawer">' + TG_SVG.drawer + '<span>Боковая панель чата</span></button><button class="sk-dd-item" data-act="search">' + TG_SVG.search + '<span>Поиск сообщений</span></button><button class="sk-dd-item" data-act="call">' + TG_SVG.phone + '<span>Аудио / Видеозвонок</span></button><button class="sk-dd-item" data-act="mute">' + TG_SVG.mute + '<span>Без звука</span></button>';
      dd.onclick = (ev) => {
        const act = ev.target.closest('[data-act]')?.dataset.act;
        dd.remove();
        if (act === 'profile') window.openDetailedPeerProfile?.();
        if (act === 'drawer') window.toggleTgRightDrawer?.();
        if (act === 'search') document.getElementById('hdr-msg-search')?.click();
        if (act === 'call') document.getElementById('hdr-voice-call')?.click();
        if (act === 'mute') alert('Уведомления для этого чата отключены');
      };
      document.body.appendChild(dd);
    };

    tools.append(btnAtom, mkBtn('hdr-msg-search', TG_SVG.search, 'Поиск по сообщениям'), mkBtn('hdr-voice-call', TG_SVG.phone, 'Звонок'), mkBtn('hdr-right-drawer', TG_SVG.drawer, 'Боковая панель информации'), btnMore);
    header.appendChild(tools);
  }
  // Бинд 2×ЛКМ (двойной клик по сообщению = быстрый ответ)
  document.getElementById('messages')?.addEventListener('dblclick', (e) => {
    const msgEl = e.target.closest('.msg');
    if (msgEl) {
      msgEl.querySelector('.act-reply')?.click();
      document.getElementById('msg-input')?.focus();
    }
  });

  // Бинд ПКМ по чатам слева
  document.getElementById('chat-list')?.addEventListener('contextmenu', (e) => {
    const item = e.target.closest('.chat-item[data-chat]');
    if (!item) return;
    e.preventDefault();
    document.getElementById('tg-active-ctx')?.remove();

    const isPinned = item.classList.contains('tg-pinned-chat');
    const menu = document.createElement('div');
    menu.id = 'tg-active-ctx'; menu.className = 'tg-ctx-menu';
    menu.innerHTML = '<button class="tg-ctx-item" data-ca="pin">' + TG_SVG.pin + '<span>' + (isPinned ? 'Открепить чат' : 'Закрепить сверху') + '</span></button><button class="tg-ctx-item" data-ca="read">' + TG_SVG.checks + '<span>Отметить прочитанным</span></button><button class="tg-ctx-item" data-ca="mute">' + TG_SVG.mute + '<span>Без звука</span></button>';
    menu.style.left = Math.min(window.innerWidth - 210, Math.max(10, e.clientX)) + 'px';
    menu.style.top = Math.min(window.innerHeight - 160, Math.max(10, e.clientY)) + 'px';
    document.body.appendChild(menu);

    menu.onclick = (ev) => {
      const ca = ev.target.closest('[data-ca]')?.dataset.ca;
      menu.remove();
      if (ca === 'pin') {
        item.classList.toggle('tg-pinned-chat');
        if (item.classList.contains('tg-pinned-chat')) item.parentElement.prepend(item);
      }
      if (ca === 'read') item.querySelector('.sk-unread-badge')?.remove();
      if (ca === 'mute') alert('Уведомления отключены');
    };
  });

  // Единый бинд Esc
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const ctx = document.getElementById('tg-active-ctx');
    if (ctx) { ctx.remove(); return; }
    const atomPop = document.getElementById('tg-atom-pop');
    if (atomPop) { atomPop.remove(); return; }
    const fpModal = document.getElementById('sk-full-profile-modal');
    if (fpModal) { fpModal.remove(); return; }
    const drawer = document.getElementById('tg-right-drawer');
    if (drawer) { drawer.remove(); return; }
    const replyBar = document.getElementById('reply-bar');
    if (replyBar && replyBar.style.display === 'flex') {
      document.getElementById('cancel-reply')?.click();
      return;
    }
    const openModal = Array.from(document.querySelectorAll('.modal')).find(m => m.style.display === 'flex');
    if (openModal) { openModal.style.display = 'none'; return; }
    document.body.classList.remove('mob-in-chat', 'mobile-chat-open');
  }, true);

  document.addEventListener('click', (e) => {
    document.getElementById('sk-chat-dd')?.remove();
    const atomPop = document.getElementById('tg-atom-pop');
    if (atomPop && !atomPop.contains(e.target) && !e.target.closest('#hdr-atom-hub')) atomPop.remove();
  });

  document.getElementById('chat-list')?.addEventListener('click', (e) => {
    if (e.target.closest('.chat-item') && window.innerWidth <= 820) {
      document.body.classList.add('mob-in-chat');
    }
  });
});

function summarizeMsgText(raw) {
  if (!raw) return '';
  if (raw.includes('chat-sent-img')) return 'Фотография';
  if (raw.includes('sk-voice-audio')) return 'Голосовое сообщение';
  if (raw.includes('<video')) return 'Видеосообщение';
  if (raw.includes('tg-poll-box')) return 'Опрос';
  return raw.replace(/<[^>]+>/g, '').replace(/\*\*|\*|~~|\|\||`/g, '').slice(0, 38);
}
authMod.onAuthStateChanged(auth, (user) => {
  if (!user || !window.location.pathname.includes('p1.html')) return;

  let allUsersMap = {};
  let myProfileData = {};
  dbMod.onValue(dbMod.ref(db, 'users'), (snap) => {
    allUsersMap = snap.val() || {};
    myProfileData = allUsersMap[user.uid] || {};
  });

  // Подробный профиль любого пользователя
  window.openDetailedUserCard = (targetUid) => {
    if (!targetUid || targetUid === 'sakura_system' || targetUid === 'sakura_ai') return;
    const u = allUsersMap[targetUid];
    if (!u) return;

    document.getElementById('sk-full-profile-modal')?.remove();
    const ov = document.createElement('div');
    ov.id = 'sk-full-profile-modal';
    ov.className = 'modal';
    ov.style.display = 'flex';

    const isBlocked = Boolean(myProfileData.blockedUsers && u.username && myProfileData.blockedUsers[u.username.toLowerCase()]);
    const statusText = formatLastSeen(u.online, u.hideOnline);
    const avHtml = u.avatar
      ? '<img src="' + u.avatar + '" style="width:76px;height:76px;border-radius:50%;object-fit:cover;">'
      : '<div class="avatar large-avatar" style="width:76px;height:76px;font-size:30px;">' + (u.name || 'U')[0].toUpperCase() + '</div>';

    ov.innerHTML = '<div class="modal-card" style="max-width:390px;"><div class="modal-header"><h3>Профиль пользователя</h3><button type="button" id="fp-close" class="icon-btn">✕</button></div><div class="profile-banner" style="padding:14px;border-radius:14px;display:flex;align-items:center;gap:14px;">' + avHtml + '<div><div style="font-weight:700;font-size:18px;">' + (u.name || 'Участник') + '</div><div style="font-size:13px;color:var(--sk-accent,#38bdf8);margin-top:2px;">' + statusText + '</div>' + (u.username ? '<div id="fp-copy-user" style="font-size:13px;opacity:0.85;cursor:pointer;margin-top:2px;">@' + u.username + '</div>' : '') + '</div></div><div class="bio-box" style="margin-top:8px;"><div class="sm-sub">О себе</div><div style="margin-top:3px;">' + (u.bio || 'Пользователь не добавил информацию о себе.') + '</div></div>' + (u.fullName ? '<div class="bio-box"><div class="sm-sub">Полное имя</div><div>' + u.fullName + '</div></div>' : '') + ((u.privPhone === 'all' && u.phone) ? '<div class="bio-box"><div class="sm-sub">Телефон</div><div>' + u.phone + '</div></div>' : '') + (targetUid !== user.uid ? '<div style="display:flex;gap:8px;margin-top:6px;"><button type="button" id="fp-msg-btn" class="btn-primary" style="flex:1;">Написать</button><button type="button" id="fp-call-btn" class="btn-secondary" style="flex:1;">Позвонить</button></div>' + (u.username ? '<button type="button" id="fp-block-btn" class="btn-danger" style="margin-top:4px;">' + (isBlocked ? 'Разблокировать @' + u.username : 'Заблокировать @' + u.username) + '</button>' : '') : '') + '</div>';

    document.body.appendChild(ov);
    ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
    ov.querySelector('#fp-close').onclick = () => ov.remove();
    ov.querySelector('#fp-copy-user')?.addEventListener('click', () => {
      navigator.clipboard.writeText('@' + u.username);
      alert('Скопировано: @' + u.username);
    });
    ov.querySelector('#fp-msg-btn')?.addEventListener('click', () => {
      ov.remove();
      const roomId = [user.uid, targetUid].sort().join('_');
      document.querySelector('.chat-item[data-chat="' + roomId + '"]')?.click();
      if (window.innerWidth <= 820) document.body.classList.add('mob-in-chat');
    });
    ov.querySelector('#fp-call-btn')?.addEventListener('click', () => {
      ov.remove();
      const roomId = [user.uid, targetUid].sort().join('_');
      document.querySelector('.chat-item[data-chat="' + roomId + '"]')?.click();
      setTimeout(() => document.getElementById('hdr-voice-call')?.click(), 120);
    });
    ov.querySelector('#fp-block-btn')?.addEventListener('click', async () => {
      const uname = u.username.toLowerCase();
      if (isBlocked) {
        await dbMod.remove(dbMod.ref(db, 'users/' + user.uid + '/blockedUsers/' + uname));
        alert('Пользователь разблокирован');
      } else {
        await dbMod.set(dbMod.ref(db, 'users/' + user.uid + '/blockedUsers/' + uname), true);
        alert('Пользователь добавлен в чёрный список');
      }
      ov.remove();
    });
  };

  window.openDetailedPeerProfile = () => {
    const act = document.querySelector('.chat-item.active');
    const chatId = act ? act.dataset.chat : '';
    if (chatId && chatId.includes('_') && !chatId.startsWith('grp_') && chatId !== 'sakura_bot' && chatId !== 'sakura_ai') {
      const parts = chatId.split('_');
      window.openDetailedUserCard(parts[0] === user.uid ? parts[1] : parts[0]);
    } else {
      document.getElementById('chat-header-info')?.click();
    }
  };

  document.getElementById('chat-header-info')?.addEventListener('click', (e) => {
    const act = document.querySelector('.chat-item.active');
    const chatId = act ? act.dataset.chat : '';
    if (chatId && chatId.includes('_') && !chatId.startsWith('grp_') && chatId !== 'sakura_bot' && chatId !== 'sakura_ai') {
      e.stopImmediatePropagation();
      const parts = chatId.split('_');
      window.openDetailedUserCard(parts[0] === user.uid ? parts[1] : parts[0]);
    }
  }, true);

  document.getElementById('messages')?.addEventListener('click', (e) => {
    const mentionEl = e.target.closest('.tg-mention');
    if (mentionEl) {
      const uname = mentionEl.textContent.replace('@', '').toLowerCase();
      const found = Object.values(allUsersMap).find(u => (u.username || '').toLowerCase() === uname);
      if (found) window.openDetailedUserCard(found.uid);
    }
  });
  // Правая панель информации о чате
  window.toggleTgRightDrawer = () => {
    const existing = document.getElementById('tg-right-drawer');
    if (existing) { existing.remove(); return; }

    const layout = document.querySelector('.tg-layout');
    const act = document.querySelector('.chat-item.active');
    const chatId = act ? act.dataset.chat : 'global';
    const title = document.getElementById('current-chat-title')?.textContent || 'Чат';
    let subStatus = document.getElementById('current-chat-sub')?.textContent || '';
    let bioText = 'Общее пространство Sakura Chat';
    let usernameText = '';
    let peerUid = null;

    if (chatId.includes('_') && !chatId.startsWith('grp_') && chatId !== 'sakura_bot' && chatId !== 'sakura_ai') {
      const parts = chatId.split('_');
      peerUid = parts[0] === user.uid ? parts[1] : parts[0];
      const p = allUsersMap[peerUid];
      if (p) {
        subStatus = formatLastSeen(p.online, p.hideOnline);
        bioText = p.bio || 'Нет информации о себе';
        usernameText = p.username ? '@' + p.username : '';
      }
    }

    const imgs = Array.from(document.querySelectorAll('#messages .chat-sent-img')).map(i => i.src);
    const links = Array.from(document.querySelectorAll('#messages a')).map(a => a.href);

    const drawer = document.createElement('aside');
    drawer.id = 'tg-right-drawer';
    drawer.className = 'tg-right-drawer';
    drawer.innerHTML = '<div class="sm-header"><span style="flex:1;">Информация</span><button type="button" id="rd-close" class="sm-hbtn">✕</button></div><div style="padding:18px 20px;text-align:center;"><div class="avatar large-avatar" style="margin:0 auto 10px;width:72px;height:72px;font-size:28px;">' + (title.replace(/[^\p{L}\p{N}]/gu, '')[0] || 'S') + '</div><div style="font-weight:700;font-size:17px;">' + title + '</div><div class="sm-sub" style="color:var(--sk-accent,#38bdf8);margin-top:3px;">' + subStatus + '</div>' + (peerUid ? '<button type="button" id="rd-open-full" class="sm-link" style="margin-top:8px;">Открыть карточку профиля</button>' : '') + '</div><div class="sm-sep"></div><div style="padding:14px 20px;display:flex;flex-direction:column;gap:10px;">' + (usernameText ? '<div><div class="sm-sub">Имя пользователя</div><div style="font-weight:600;color:var(--sk-accent,#38bdf8);">' + usernameText + '</div></div>' : '') + '<div><div class="sm-sub">О себе / Описание</div><div style="font-size:14px;margin-top:2px;">' + bioText + '</div></div></div><div class="sm-sep"></div><div style="padding:14px 20px;"><div style="font-weight:700;font-size:13.5px;margin-bottom:8px;">Общие фото (' + imgs.length + ')</div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">' + (imgs.slice(-9).map(src => '<img src="' + src + '" class="chat-sent-img" style="width:100%;height:74px;object-fit:cover;border-radius:8px;cursor:zoom-in;">').join('') || '<div class="sm-sub" style="grid-column:span 3;">Нет фото в этом чате</div>') + '</div><div style="font-weight:700;font-size:13.5px;margin:14px 0 6px;">Ссылки (' + links.length + ')</div><div style="display:flex;flex-direction:column;gap:5px;">' + (links.slice(-5).map(u => '<a href="' + u + '" target="_blank" style="font-size:12.5px;color:var(--sk-accent,#38bdf8);word-break:break-all;">' + u + '</a>').join('') || '<div class="sm-sub">Нет ссылок</div>') + '</div></div>';
    drawer.querySelector('#rd-close').onclick = () => drawer.remove();
    drawer.querySelector('#rd-open-full')?.addEventListener('click', () => window.openDetailedUserCard(peerUid));
    layout?.appendChild(drawer);
  };
  document.getElementById('hdr-right-drawer')?.addEventListener('click', window.toggleTgRightDrawer);

  // Плавающая панель форматирования и кнопка Вниз
  const msgInput = document.getElementById('msg-input');
  const messagesDiv = document.getElementById('messages');

  const fmtBar = document.createElement('div');
  fmtBar.className = 'tg-fmt-bar';
  [
    { label: 'B', wrap: '**' }, { label: 'I', wrap: '*' }, { label: 'U', wrap: '__' },
    { label: 'S', wrap: '~~' }, { label: '</>', wrap: '`' }, { label: 'Спойлер', wrap: '||' }, { label: 'Цитата', prefix: '> ' }
  ].forEach(f => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'tg-fmt-btn'; b.textContent = f.label;
    b.onmousedown = (e) => {
      e.preventDefault();
      if (!msgInput) return;
      const s = msgInput.selectionStart, end = msgInput.selectionEnd;
      const sel = msgInput.value.slice(s, end);
      if (!sel) return;
      msgInput.value = msgInput.value.slice(0, s) + (f.prefix ? f.prefix + sel : f.wrap + sel + f.wrap) + msgInput.value.slice(end);
      msgInput.dispatchEvent(new Event('input'));
      fmtBar.style.display = 'none';
    };
    fmtBar.appendChild(b);
  });
  document.body.appendChild(fmtBar);

  msgInput?.addEventListener('mouseup', () => {
    if (msgInput.selectionEnd - msgInput.selectionStart <= 0) { fmtBar.style.display = 'none'; return; }
    const rect = msgInput.getBoundingClientRect();
    fmtBar.style.left = Math.max(12, rect.left + 20) + 'px';
    fmtBar.style.top = Math.max(12, rect.top - 42) + 'px';
    fmtBar.style.display = 'flex';
  });
  document.addEventListener('mousedown', (e) => { if (!fmtBar.contains(e.target)) fmtBar.style.display = 'none'; });

  const scrollBtn = document.createElement('button');
  scrollBtn.id = 'tg-scroll-down'; scrollBtn.textContent = '⌄';
  scrollBtn.onclick = () => { if (messagesDiv) messagesDiv.scrollTop = messagesDiv.scrollHeight; };
  document.body.appendChild(scrollBtn);
  messagesDiv?.addEventListener('scroll', () => {
    scrollBtn.style.display = (messagesDiv.scrollHeight - messagesDiv.scrollTop - messagesDiv.clientHeight > 240) ? 'flex' : 'none';
  });
  // Пересылка сообщений и контекстное меню ПКМ
  function openForwardPicker(msgText, originalSender) {
    const ov = document.createElement('div');
    ov.className = 'modal'; ov.style.display = 'flex';
    const items = Array.from(document.querySelectorAll('#chat-list .chat-item[data-chat]'));
    const listHtml = items.map(el => '<div class="sm-row" data-target="' + el.dataset.chat + '"><div class="sm-row-l"><span>' + (el.querySelector('.chat-name')?.textContent || 'Чат') + '</span></div></div>').join('');
    ov.innerHTML = '<div class="modal-card" style="max-width:360px;"><div class="modal-header"><h3>Переслать сообщение</h3><button type="button" id="fwd-cls" class="icon-btn">✕</button></div><div style="max-height:320px;overflow-y:auto;">' + listHtml + '</div></div>';
    document.body.appendChild(ov);
    ov.querySelector('#fwd-cls').onclick = () => ov.remove();
    ov.querySelectorAll('[data-target]').forEach(row => {
      row.onclick = async () => {
        const tId = row.dataset.target;
        let tPath = 'messages';
        if (tId === 'saved') tPath = 'saved_messages/' + user.uid;
        else if (tId.startsWith('grp_')) tPath = 'group_messages/' + tId.replace('grp_', '');
        else if (tId !== 'global') tPath = 'private_chats/' + tId;

        const now = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
        const fwdHtml = '<div class="reply-quote">Переслано от <b>' + originalSender + '</b></div>' + msgText;
        await dbMod.push(dbMod.ref(db, tPath), { sender: myProfileData.name || 'Участник', uid: user.uid, text: fwdHtml, time: now, readBy: { [user.uid]: true } });
        TG_SOUND.play('send');
        ov.remove();
        alert('Сообщение переслано');
      };
    });
  }

  messagesDiv?.addEventListener('contextmenu', (e) => {
    const msgEl = e.target.closest('.msg');
    if (!msgEl) return;
    e.preventDefault();
    document.getElementById('tg-active-ctx')?.remove();
    const menu = document.createElement('div');
    menu.id = 'tg-active-ctx'; menu.className = 'tg-ctx-menu';
    const isMine = msgEl.classList.contains('mine');
    const bodyClone = msgEl.querySelector('.msg-body-wrap')?.cloneNode(true);
    bodyClone?.querySelector('.msg-meta-bottom')?.remove();
    const plainText = bodyClone?.innerText?.trim() || '';
    const rawHtml = bodyClone?.innerHTML?.trim() || plainText;
    const sender = msgEl.querySelector('.sender-link')?.textContent || (isMine ? 'Вы' : 'Собеседник');

    menu.innerHTML = '<button class="tg-ctx-item" data-c="reply">' + TG_SVG.reply + '<span>Ответить</span></button><button class="tg-ctx-item" data-c="copy">' + TG_SVG.copy + '<span>Копировать</span></button><button class="tg-ctx-item" data-c="fwd">' + TG_SVG.forward + '<span>Переслать</span></button><button class="tg-ctx-item" data-c="pin">' + TG_SVG.pin + '<span>Закрепить</span></button>' + (isMine ? '<button class="tg-ctx-item" data-c="edit">' + TG_SVG.edit + '<span>Изменить</span></button>' : '') + (msgEl.querySelector('.act-del') ? '<button class="tg-ctx-item danger" data-c="del">' + TG_SVG.trash + '<span>Удалить</span></button>' : '');
    menu.style.left = Math.min(window.innerWidth - 210, Math.max(10, e.clientX)) + 'px';
    menu.style.top = Math.min(window.innerHeight - 240, Math.max(10, e.clientY)) + 'px';
    document.body.appendChild(menu);

    menu.onclick = (ev) => {
      const act = ev.target.closest('[data-c]')?.dataset.c;
      menu.remove();
      if (act === 'reply') msgEl.querySelector('.act-reply')?.click();
      if (act === 'copy') { navigator.clipboard.writeText(plainText); alert('Скопировано'); }
      if (act === 'fwd') openForwardPicker(rawHtml, sender);
      if (act === 'pin') msgEl.querySelector('.act-pin')?.click();
      if (act === 'edit') msgEl.querySelector('.act-edit')?.click();
      if (act === 'del') msgEl.querySelector('.act-del')?.click();
    };
  });
  document.addEventListener('click', () => document.getElementById('tg-active-ctx')?.remove());

  // Черновики при переключении чатов
  let prevChatId = 'global';
  const drafts = JSON.parse(localStorage.getItem('sk_drafts_' + user.uid) || '{}');
  document.getElementById('chat-list')?.addEventListener('click', (e) => {
    const clickedItem = e.target.closest('.chat-item[data-chat]');
    if (!clickedItem || !msgInput) return;
    const nextChatId = clickedItem.dataset.chat;
    if (prevChatId && prevChatId !== nextChatId) {
      const curText = msgInput.value.trim();
      if (curText) drafts[prevChatId] = curText;
      else delete drafts[prevChatId];
      localStorage.setItem('sk_drafts_' + user.uid, JSON.stringify(drafts));
    }
    prevChatId = nextChatId;
    setTimeout(() => { msgInput.value = drafts[nextChatId] || ''; msgInput.dispatchEvent(new Event('input')); }, 40);
  });
  // Опросы в нижней панели и голосование
  const inputBar = document.getElementById('input-bar');
  if (inputBar && !document.getElementById('btn-create-poll')) {
    const pollBtn = document.createElement('button');
    pollBtn.id = 'btn-create-poll'; pollBtn.type = 'button'; pollBtn.className = 'mc-icon-btn';
    pollBtn.title = 'Создать опрос'; pollBtn.innerHTML = TG_SVG.poll;
    pollBtn.onclick = () => {
      const ov = document.createElement('div');
      ov.className = 'modal'; ov.style.display = 'flex';
      ov.innerHTML = '<div class="modal-card" style="max-width:360px;"><div class="modal-header"><h3>Новый опрос</h3><button type="button" id="pl-cls" class="icon-btn">✕</button></div><input id="pl-q" placeholder="Вопрос опроса..."><input id="pl-o1" placeholder="Вариант 1"><input id="pl-o2" placeholder="Вариант 2"><input id="pl-o3" placeholder="Вариант 3 (необязательно)"><button type="button" id="pl-send" class="btn-primary">Отправить опрос</button></div>';
      document.body.appendChild(ov);
      ov.querySelector('#pl-cls').onclick = () => ov.remove();
      ov.querySelector('#pl-send').onclick = async () => {
        const q = ov.querySelector('#pl-q').value.trim();
        const opts = [ov.querySelector('#pl-o1').value.trim(), ov.querySelector('#pl-o2').value.trim(), ov.querySelector('#pl-o3').value.trim()].filter(Boolean);
        if (!q || opts.length < 2) return alert('Укажите вопрос и минимум 2 варианта');
        const pollId = 'poll_' + Date.now();
        const now = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
        const act = document.querySelector('.chat-item.active');
        const cid = act ? act.dataset.chat : 'global';
        let path = 'messages';
        if (cid === 'saved') path = 'saved_messages/' + user.uid;
        else if (cid.startsWith('grp_')) path = 'group_messages/' + cid.replace('grp_', '');
        else if (cid !== 'global') path = 'private_chats/' + cid;

        const html = '<div class="tg-poll-box" data-poll-id="' + pollId + '"><b>' + q + '</b>' + opts.map((o, i) => '<div class="tg-poll-opt" data-opt="' + i + '"><div class="tg-poll-fill" style="width:0%"></div><span style="position:relative;z-index:1;">' + o + '</span><b style="position:relative;z-index:1;">0%</b></div>').join('') + '</div>';
        await dbMod.push(dbMod.ref(db, path), { sender: myProfileData.name || 'Участник', uid: user.uid, text: html, time: now, readBy: { [user.uid]: true } });
        TG_SOUND.play('send');
        ov.remove();
      };
    };
    inputBar.insertBefore(pollBtn, msgInput);
  }

  messagesDiv?.addEventListener('click', async (e) => {
    const optEl = e.target.closest('.tg-poll-opt');
    const boxEl = e.target.closest('.tg-poll-box');
    if (!optEl || !boxEl) return;
    const pollId = boxEl.dataset.pollId;
    const idx = Number(optEl.dataset.opt);
    await dbMod.set(dbMod.ref(db, 'polls/' + pollId + '/' + user.uid), idx);
    const snap = await dbMod.get(dbMod.ref(db, 'polls/' + pollId));
    const votes = Object.values(snap.val() || {});
    const total = votes.length || 1;
    boxEl.querySelectorAll('.tg-poll-opt').forEach((el, i) => {
      const cnt = votes.filter(v => v === i).length;
      const pct = Math.round((cnt / total) * 100);
      el.querySelector('.tg-poll-fill').style.width = pct + '%';
      el.querySelector('b').textContent = pct + '%';
    });
  });

  // Индикатор "печатает...", счётчики непрочитанных и звуки входящих
  let typingTimer = null;
  msgInput?.addEventListener('input', () => {
    const act = document.querySelector('.chat-item.active');
    const chatId = act ? act.dataset.chat : '';
    if (!chatId || !chatId.includes('_') || chatId.startsWith('grp_') || chatId === 'sakura_bot' || chatId === 'sakura_ai') return;
    const tRef = dbMod.ref(db, 'typing/' + chatId + '/' + user.uid);
    dbMod.set(tRef, true);
    clearTimeout(typingTimer);
    typingTimer = setTimeout(() => dbMod.remove(tRef), 2200);
  });

  let unsubTyping = null;
  const watchTypingForActiveChat = () => {
    if (unsubTyping) unsubTyping();
    const act = document.querySelector('.chat-item.active');
    const chatId = act ? act.dataset.chat : '';
    const subEl = document.getElementById('current-chat-sub');
    if (!subEl || !chatId || !chatId.includes('_') || chatId.startsWith('grp_') || chatId === 'sakura_bot' || chatId === 'sakura_ai') return;
    const baseSub = subEl.textContent;
    unsubTyping = dbMod.onValue(dbMod.ref(db, 'typing/' + chatId), (snap) => {
      const val = snap.val() || {};
      const peerTyping = Object.keys(val).some(uid => uid !== user.uid && val[uid]);
      subEl.textContent = peerTyping ? 'печатает...' : baseSub;
      subEl.style.color = peerTyping ? 'var(--sk-accent, #38bdf8)' : '';
    });
  };
  document.getElementById('chat-list')?.addEventListener('click', () => setTimeout(watchTypingForActiveChat, 80));

  let prevUnreadTotal = -1;
  dbMod.onValue(dbMod.ref(db, 'private_chats'), (snap) => {
    const allRooms = snap.val() || {};
    let currentUnreadTotal = 0;

    Object.entries(allRooms).forEach(([roomId, msgsObj]) => {
      if (!roomId.includes(user.uid) || !msgsObj) return;
      const itemEl = document.querySelector('.chat-item[data-chat="' + roomId + '"]');
      if (!itemEl) return;
      const list = Object.values(msgsObj);
      const last = list[list.length - 1];
      const subEl = itemEl.querySelector('.chat-sub');
      if (subEl && last) {
        if (drafts[roomId] && !itemEl.classList.contains('active')) {
          subEl.innerHTML = '<span style="color:#ef4444;font-weight:600;">Черновик:</span> ' + drafts[roomId].slice(0, 28);
        } else {
          subEl.textContent = summarizeMsgText(last.text);
        }
      }

      const unreadCount = list.filter(m => m.uid && m.uid !== user.uid && (!m.readBy || !m.readBy[user.uid])).length;
      currentUnreadTotal += unreadCount;
      let badge = itemEl.querySelector('.sk-unread-badge');
      if (unreadCount > 0 && !itemEl.classList.contains('active')) {
        if (!badge) {
          badge = document.createElement('span');
          badge.className = 'sk-unread-badge';
          badge.style.cssText = 'background:var(--sk-accent,#38bdf8);color:#fff;font-size:11px;font-weight:700;padding:2px 7px;border-radius:12px;margin-left:auto;flex-shrink:0;';
          itemEl.appendChild(badge);
        }
        badge.textContent = String(unreadCount);
      } else if (badge) badge.remove();
    });

    if (prevUnreadTotal !== -1 && currentUnreadTotal > prevUnreadTotal) {
      TG_SOUND.play('receive');
    }
    prevUnreadTotal = currentUnreadTotal;
  });
});
window.addEventListener('DOMContentLoaded', () => {
  const openSet = document.getElementById('open-settings');
  if (openSet) openSet.innerHTML = TG_SVG.menu;
  const openGrp = document.getElementById('open-create-group');
  if (openGrp) openGrp.innerHTML = TG_SVG.plus;

  const sbHeader = document.querySelector('.sidebar-header');
  if (sbHeader) {
    sbHeader.querySelectorAll('#lock-now-btn, .lock-btn, [title*="Заблокировать"]').forEach(el => el.remove());
    if (!document.getElementById('visible-day-night-btn')) {
      const dnBtn = document.createElement('button');
      dnBtn.id = 'visible-day-night-btn';
      dnBtn.type = 'button';
      dnBtn.className = 'icon-btn tg-svg-btn';
      dnBtn.title = 'Переключить День / Ночь';
      const syncDnIcon = () => { dnBtn.innerHTML = document.body.classList.contains('sk-dark') ? TG_SVG.sun : TG_SVG.moon; };
      syncDnIcon();
      dnBtn.onclick = () => {
        const isDark = document.body.classList.toggle('sk-dark');
        localStorage.setItem('sk-theme-mode', isDark ? 'night' : 'day');
        localStorage.removeItem('sk-custom-wp');
        applyWallpaper(isDark ? 'classic-night' : 'classic-day');
        syncDnIcon();
      };
      sbHeader.insertBefore(dnBtn, document.getElementById('open-create-group'));
    }
  }

  const sidebar = document.querySelector('.sidebar');
  const chatMain = document.querySelector('.chat-main');
  if (sidebar && chatMain && !document.querySelector('.tg-resizer')) {
    const savedW = localStorage.getItem('tg_sidebar_w');
    if (savedW) document.documentElement.style.setProperty('--tg-sidebar-w', savedW + 'px');
    const resizer = document.createElement('div');
    resizer.className = 'tg-resizer';
    sidebar.after(resizer);
    let isDragging = false;
    resizer.addEventListener('mousedown', (e) => { isDragging = true; resizer.classList.add('dragging'); document.body.style.userSelect = 'none'; e.preventDefault(); });
    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      const newW = Math.min(480, Math.max(260, e.clientX));
      document.documentElement.style.setProperty('--tg-sidebar-w', newW + 'px');
      localStorage.setItem('tg_sidebar_w', String(newW));
    });
    window.addEventListener('mouseup', () => { if (!isDragging) return; isDragging = false; resizer.classList.remove('dragging'); document.body.style.userSelect = ''; });
  }

  const header = document.querySelector('.chat-header');
  if (header) {
    header.querySelectorAll('#mob-back-btn, #mobile-back-chats, .mobile-back-btn').forEach(el => el.remove());
    const backBtn = document.createElement('button');
    backBtn.id = 'mob-back-btn'; backBtn.type = 'button'; backBtn.className = 'icon-btn tg-svg-btn';
    backBtn.innerHTML = TG_SVG.back; backBtn.title = 'Назад к списку чатов';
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

    const btnAtom = mkBtn('hdr-atom-hub', TG_SVG.atom, 'Sakura Atom: темы и цвета');
    btnAtom.onclick = (e) => { e.stopPropagation(); openAtomHubPopup(); };

    const btnMore = mkBtn('hdr-chat-more', TG_SVG.dots, 'Меню чата');
    btnMore.onclick = (e) => {
      e.stopPropagation();
      const old = document.getElementById('sk-chat-dd');
      if (old) { old.remove(); return; }
      const dd = document.createElement('div');
      dd.id = 'sk-chat-dd'; dd.className = 'sk-dropdown-menu';
      dd.innerHTML = '<button class="sk-dd-item" data-act="profile">' + TG_SVG.user + '<span>Подробный профиль</span></button><button class="sk-dd-item" data-act="drawer">' + TG_SVG.drawer + '<span>Боковая панель чата</span></button><button class="sk-dd-item" data-act="search">' + TG_SVG.search + '<span>Поиск сообщений</span></button><button class="sk-dd-item" data-act="call">' + TG_SVG.phone + '<span>Аудио / Видеозвонок</span></button><button class="sk-dd-item" data-act="mute">' + TG_SVG.mute + '<span>Без звука</span></button>';
      dd.onclick = (ev) => {
        const act = ev.target.closest('[data-act]')?.dataset.act;
        dd.remove();
        if (act === 'profile') window.openDetailedPeerProfile?.();
        if (act === 'drawer') window.toggleTgRightDrawer?.();
        if (act === 'search') document.getElementById('hdr-msg-search')?.click();
        if (act === 'call') document.getElementById('hdr-voice-call')?.click();
        if (act === 'mute') alert('Уведомления для этого чата отключены');
      };
      document.body.appendChild(dd);
    };

    tools.append(btnAtom, mkBtn('hdr-msg-search', TG_SVG.search, 'Поиск по сообщениям'), mkBtn('hdr-voice-call', TG_SVG.phone, 'Звонок'), mkBtn('hdr-right-drawer', TG_SVG.drawer, 'Боковая панель информации'), btnMore);
    header.appendChild(tools);
  }
  // Мгновенное открытие любого контакта или группы на телефоне (<= 900px)
  document.addEventListener('click', (e) => {
    const chatItem = e.target.closest('#chat-list .chat-item');
    if (chatItem && window.innerWidth <= 900) {
      document.body.classList.add('mob-in-chat');
    }
  }, true);

  // Бинд 2×ЛКМ (двойной клик по сообщению = быстрый ответ)
  document.getElementById('messages')?.addEventListener('dblclick', (e) => {
    const msgEl = e.target.closest('.msg');
    if (msgEl) {
      msgEl.querySelector('.act-reply')?.click();
      document.getElementById('msg-input')?.focus();
    }
  });

  // Бинд ПКМ по чатам слева
  document.getElementById('chat-list')?.addEventListener('contextmenu', (e) => {
    const item = e.target.closest('.chat-item[data-chat]');
    if (!item) return;
    e.preventDefault();
    document.getElementById('tg-active-ctx')?.remove();

    const isPinned = item.classList.contains('tg-pinned-chat');
    const menu = document.createElement('div');
    menu.id = 'tg-active-ctx'; menu.className = 'tg-ctx-menu';
    menu.innerHTML = '<button class="tg-ctx-item" data-ca="pin">' + TG_SVG.pin + '<span>' + (isPinned ? 'Открепить чат' : 'Закрепить сверху') + '</span></button><button class="tg-ctx-item" data-ca="read">' + TG_SVG.checks + '<span>Отметить прочитанным</span></button><button class="tg-ctx-item" data-ca="mute">' + TG_SVG.mute + '<span>Без звука</span></button>';
    menu.style.left = Math.min(window.innerWidth - 210, Math.max(10, e.clientX)) + 'px';
    menu.style.top = Math.min(window.innerHeight - 160, Math.max(10, e.clientY)) + 'px';
    document.body.appendChild(menu);

    menu.onclick = (ev) => {
      const ca = ev.target.closest('[data-ca]')?.dataset.ca;
      menu.remove();
      if (ca === 'pin') {
        item.classList.toggle('tg-pinned-chat');
        if (item.classList.contains('tg-pinned-chat')) item.parentElement.prepend(item);
      }
      if (ca === 'read') item.querySelector('.sk-unread-badge')?.remove();
      if (ca === 'mute') alert('Уведомления отключены');
    };
  });

  // Единый бинд Esc
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const ctx = document.getElementById('tg-active-ctx');
    if (ctx) { ctx.remove(); return; }
    const atomPop = document.getElementById('tg-atom-pop');
    if (atomPop) { atomPop.remove(); return; }
    const fpModal = document.getElementById('sk-full-profile-modal');
    if (fpModal) { fpModal.remove(); return; }
    const drawer = document.getElementById('tg-right-drawer');
    if (drawer) { drawer.remove(); return; }
    const replyBar = document.getElementById('reply-bar');
    if (replyBar && replyBar.style.display === 'flex') {
      document.getElementById('cancel-reply')?.click();
      return;
    }
    const openModal = Array.from(document.querySelectorAll('.modal')).find(m => m.style.display === 'flex');
    if (openModal) { openModal.style.display = 'none'; return; }
    document.body.classList.remove('mob-in-chat', 'mobile-chat-open');
  }, true);

  document.addEventListener('click', (e) => {
    document.getElementById('sk-chat-dd')?.remove();
    const atomPop = document.getElementById('tg-atom-pop');
    if (atomPop && !atomPop.contains(e.target) && !e.target.closest('#hdr-atom-hub')) atomPop.remove();
  });
});

function summarizeMsgText(raw) {
  if (!raw) return '';
  if (raw.includes('chat-sent-img')) return 'Фотография';
  if (raw.includes('sk-voice-audio')) return 'Голосовое сообщение';
  if (raw.includes('<video')) return 'Видеосообщение';
  if (raw.includes('tg-poll-box')) return 'Опрос';
  return raw.replace(/<[^>]+>/g, '').replace(/\*\*|\*|~~|\|\||`/g, '').slice(0, 38);
}
authMod.onAuthStateChanged(auth, (user) => {
  if (!user || !window.location.pathname.includes('p1.html')) return;

  let allUsersMap = {};
  let myProfileData = {};
  dbMod.onValue(dbMod.ref(db, 'users'), (snap) => {
    allUsersMap = snap.val() || {};
    myProfileData = allUsersMap[user.uid] || {};
  });

  // Подробная карточка профиля любого пользователя
  window.openDetailedUserCard = (targetUid) => {
    if (!targetUid || targetUid === 'sakura_system' || targetUid === 'sakura_ai') return;
    const u = allUsersMap[targetUid];
    if (!u) return;

    document.getElementById('sk-full-profile-modal')?.remove();
    const ov = document.createElement('div');
    ov.id = 'sk-full-profile-modal';
    ov.className = 'modal';
    ov.style.display = 'flex';

    const isBlocked = Boolean(myProfileData.blockedUsers && u.username && myProfileData.blockedUsers[u.username.toLowerCase()]);
    const statusText = formatLastSeen(u.online, u.hideOnline);
    const avHtml = u.avatar
      ? '<img src="' + u.avatar + '" style="width:76px;height:76px;border-radius:50%;object-fit:cover;">'
      : '<div class="avatar large-avatar" style="width:76px;height:76px;font-size:30px;">' + (u.name || 'U')[0].toUpperCase() + '</div>';

    ov.innerHTML = '<div class="modal-card" style="max-width:390px;"><div class="modal-header"><h3>Профиль пользователя</h3><button type="button" id="fp-close" class="icon-btn">✕</button></div><div class="profile-banner" style="padding:14px;border-radius:14px;display:flex;align-items:center;gap:14px;">' + avHtml + '<div><div style="font-weight:700;font-size:18px;">' + (u.name || 'Участник') + '</div><div style="font-size:13px;color:var(--sk-accent,#38bdf8);margin-top:2px;">' + statusText + '</div>' + (u.username ? '<div id="fp-copy-user" style="font-size:13px;opacity:0.85;cursor:pointer;margin-top:2px;">@' + u.username + '</div>' : '') + '</div></div><div class="bio-box" style="margin-top:8px;"><div class="sm-sub">О себе</div><div style="margin-top:3px;">' + (u.bio || 'Пользователь не добавил информацию о себе.') + '</div></div>' + (u.fullName ? '<div class="bio-box"><div class="sm-sub">Полное имя</div><div>' + u.fullName + '</div></div>' : '') + ((u.privPhone === 'all' && u.phone) ? '<div class="bio-box"><div class="sm-sub">Телефон</div><div>' + u.phone + '</div></div>' : '') + (targetUid !== user.uid ? '<div style="display:flex;gap:8px;margin-top:6px;"><button type="button" id="fp-msg-btn" class="btn-primary" style="flex:1;">Написать</button><button type="button" id="fp-call-btn" class="btn-secondary" style="flex:1;">Позвонить</button></div>' + (u.username ? '<button type="button" id="fp-block-btn" class="btn-danger" style="margin-top:4px;">' + (isBlocked ? 'Разблокировать @' + u.username : 'Заблокировать @' + u.username) + '</button>' : '') : '') + '</div>';

    document.body.appendChild(ov);
    ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
    ov.querySelector('#fp-close').onclick = () => ov.remove();
    ov.querySelector('#fp-copy-user')?.addEventListener('click', () => {
      navigator.clipboard.writeText('@' + u.username);
      alert('Скопировано: @' + u.username);
    });
    ov.querySelector('#fp-msg-btn')?.addEventListener('click', () => {
      ov.remove();
      const roomId = [user.uid, targetUid].sort().join('_');
      document.querySelector('.chat-item[data-chat="' + roomId + '"]')?.click();
      if (window.innerWidth <= 900) document.body.classList.add('mob-in-chat');
    });
    ov.querySelector('#fp-call-btn')?.addEventListener('click', () => {
      ov.remove();
      const roomId = [user.uid, targetUid].sort().join('_');
      document.querySelector('.chat-item[data-chat="' + roomId + '"]')?.click();
      setTimeout(() => document.getElementById('hdr-voice-call')?.click(), 120);
    });
    ov.querySelector('#fp-block-btn')?.addEventListener('click', async () => {
      const uname = u.username.toLowerCase();
      if (isBlocked) {
        await dbMod.remove(dbMod.ref(db, 'users/' + user.uid + '/blockedUsers/' + uname));
        alert('Пользователь разблокирован');
      } else {
        await dbMod.set(dbMod.ref(db, 'users/' + user.uid + '/blockedUsers/' + uname), true);
        alert('Пользователь добавлен в чёрный список');
      }
      ov.remove();
    });
  };

  window.openDetailedPeerProfile = () => {
    const act = document.querySelector('.chat-item.active');
    const chatId = act ? act.dataset.chat : '';
    if (chatId && chatId.includes('_') && !chatId.startsWith('grp_') && chatId !== 'sakura_bot' && chatId !== 'sakura_ai') {
      const parts = chatId.split('_');
      window.openDetailedUserCard(parts[0] === user.uid ? parts[1] : parts[0]);
    } else {
      document.getElementById('chat-header-info')?.click();
    }
  };

  document.getElementById('chat-header-info')?.addEventListener('click', (e) => {
    const act = document.querySelector('.chat-item.active');
    const chatId = act ? act.dataset.chat : '';
    if (chatId && chatId.includes('_') && !chatId.startsWith('grp_') && chatId !== 'sakura_bot' && chatId !== 'sakura_ai') {
      e.stopImmediatePropagation();
      const parts = chatId.split('_');
      window.openDetailedUserCard(parts[0] === user.uid ? parts[1] : parts[0]);
    }
  }, true);

  document.getElementById('messages')?.addEventListener('click', (e) => {
    const mentionEl = e.target.closest('.tg-mention');
    if (mentionEl) {
      const uname = mentionEl.textContent.replace('@', '').toLowerCase();
      const found = Object.values(allUsersMap).find(u => (u.username || '').toLowerCase() === uname);
      if (found) window.openDetailedUserCard(found.uid);
    }
  });
  // Правая панель информации о чате
  window.toggleTgRightDrawer = () => {
    const existing = document.getElementById('tg-right-drawer');
    if (existing) { existing.remove(); return; }

    const layout = document.querySelector('.tg-layout');
    const act = document.querySelector('.chat-item.active');
    const chatId = act ? act.dataset.chat : 'global';
    const title = document.getElementById('current-chat-title')?.textContent || 'Чат';
    let subStatus = document.getElementById('current-chat-sub')?.textContent || '';
    let bioText = 'Общее пространство Sakura Chat';
    let usernameText = '';
    let peerUid = null;

    if (chatId.includes('_') && !chatId.startsWith('grp_') && chatId !== 'sakura_bot' && chatId !== 'sakura_ai') {
      const parts = chatId.split('_');
      peerUid = parts[0] === user.uid ? parts[1] : parts[0];
      const p = allUsersMap[peerUid];
      if (p) {
        subStatus = formatLastSeen(p.online, p.hideOnline);
        bioText = p.bio || 'Нет информации о себе';
        usernameText = p.username ? '@' + p.username : '';
      }
    }

    const imgs = Array.from(document.querySelectorAll('#messages .chat-sent-img')).map(i => i.src);
    const links = Array.from(document.querySelectorAll('#messages a')).map(a => a.href);

    const drawer = document.createElement('aside');
    drawer.id = 'tg-right-drawer';
    drawer.className = 'tg-right-drawer';
    drawer.innerHTML = '<div class="sm-header"><span style="flex:1;">Информация</span><button type="button" id="rd-close" class="sm-hbtn">✕</button></div><div style="padding:18px 20px;text-align:center;"><div class="avatar large-avatar" style="margin:0 auto 10px;width:72px;height:72px;font-size:28px;">' + (title.replace(/[^\p{L}\p{N}]/gu, '')[0] || 'S') + '</div><div style="font-weight:700;font-size:17px;">' + title + '</div><div class="sm-sub" style="color:var(--sk-accent,#38bdf8);margin-top:3px;">' + subStatus + '</div>' + (peerUid ? '<button type="button" id="rd-open-full" class="sm-link" style="margin-top:8px;">Открыть карточку профиля</button>' : '') + '</div><div class="sm-sep"></div><div style="padding:14px 20px;display:flex;flex-direction:column;gap:10px;">' + (usernameText ? '<div><div class="sm-sub">Имя пользователя</div><div style="font-weight:600;color:var(--sk-accent,#38bdf8);">' + usernameText + '</div></div>' : '') + '<div><div class="sm-sub">О себе / Описание</div><div style="font-size:14px;margin-top:2px;">' + bioText + '</div></div></div><div class="sm-sep"></div><div style="padding:14px 20px;"><div style="font-weight:700;font-size:13.5px;margin-bottom:8px;">Общие фото (' + imgs.length + ')</div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">' + (imgs.slice(-9).map(src => '<img src="' + src + '" class="chat-sent-img" style="width:100%;height:74px;object-fit:cover;border-radius:8px;cursor:zoom-in;">').join('') || '<div class="sm-sub" style="grid-column:span 3;">Нет фото в этом чате</div>') + '</div><div style="font-weight:700;font-size:13.5px;margin:14px 0 6px;">Ссылки (' + links.length + ')</div><div style="display:flex;flex-direction:column;gap:5px;">' + (links.slice(-5).map(u => '<a href="' + u + '" target="_blank" style="font-size:12.5px;color:var(--sk-accent,#38bdf8);word-break:break-all;">' + u + '</a>').join('') || '<div class="sm-sub">Нет ссылок</div>') + '</div></div>';
    drawer.querySelector('#rd-close').onclick = () => drawer.remove();
    drawer.querySelector('#rd-open-full')?.addEventListener('click', () => window.openDetailedUserCard(peerUid));
    layout?.appendChild(drawer);
  };
  document.getElementById('hdr-right-drawer')?.addEventListener('click', window.toggleTgRightDrawer);

  // Плавающая панель форматирования и кнопка Вниз
  const msgInput = document.getElementById('msg-input');
  const messagesDiv = document.getElementById('messages');

  const fmtBar = document.createElement('div');
  fmtBar.className = 'tg-fmt-bar';
  [
    { label: 'B', wrap: '**' }, { label: 'I', wrap: '*' }, { label: 'U', wrap: '__' },
    { label: 'S', wrap: '~~' }, { label: '</>', wrap: '`' }, { label: 'Спойлер', wrap: '||' }, { label: 'Цитата', prefix: '> ' }
  ].forEach(f => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'tg-fmt-btn'; b.textContent = f.label;
    b.onmousedown = (e) => {
      e.preventDefault();
      if (!msgInput) return;
      const s = msgInput.selectionStart, end = msgInput.selectionEnd;
      const sel = msgInput.value.slice(s, end);
      if (!sel) return;
      msgInput.value = msgInput.value.slice(0, s) + (f.prefix ? f.prefix + sel : f.wrap + sel + f.wrap) + msgInput.value.slice(end);
      msgInput.dispatchEvent(new Event('input'));
      fmtBar.style.display = 'none';
    };
    fmtBar.appendChild(b);
  });
  document.body.appendChild(fmtBar);

  msgInput?.addEventListener('mouseup', () => {
    if (msgInput.selectionEnd - msgInput.selectionStart <= 0) { fmtBar.style.display = 'none'; return; }
    const rect = msgInput.getBoundingClientRect();
    fmtBar.style.left = Math.max(12, rect.left + 20) + 'px';
    fmtBar.style.top = Math.max(12, rect.top - 42) + 'px';
    fmtBar.style.display = 'flex';
  });
  document.addEventListener('mousedown', (e) => { if (!fmtBar.contains(e.target)) fmtBar.style.display = 'none'; });

  const scrollBtn = document.createElement('button');
  scrollBtn.id = 'tg-scroll-down'; scrollBtn.textContent = '⌄';
  scrollBtn.onclick = () => { if (messagesDiv) messagesDiv.scrollTop = messagesDiv.scrollHeight; };
  document.body.appendChild(scrollBtn);
  messagesDiv?.addEventListener('scroll', () => {
    scrollBtn.style.display = (messagesDiv.scrollHeight - messagesDiv.scrollTop - messagesDiv.clientHeight > 240) ? 'flex' : 'none';
  });
  // Пересылка сообщений, контекстное меню ПКМ и черновики
  function openForwardPicker(msgText, originalSender) {
    const ov = document.createElement('div');
    ov.className = 'modal'; ov.style.display = 'flex';
    const items = Array.from(document.querySelectorAll('#chat-list .chat-item[data-chat]'));
    const listHtml = items.map(el => '<div class="sm-row" data-target="' + el.dataset.chat + '"><div class="sm-row-l"><span>' + (el.querySelector('.chat-name')?.textContent || 'Чат') + '</span></div></div>').join('');
    ov.innerHTML = '<div class="modal-card" style="max-width:360px;"><div class="modal-header"><h3>Переслать сообщение</h3><button type="button" id="fwd-cls" class="icon-btn">✕</button></div><div style="max-height:320px;overflow-y:auto;">' + listHtml + '</div></div>';
    document.body.appendChild(ov);
    ov.querySelector('#fwd-cls').onclick = () => ov.remove();
    ov.querySelectorAll('[data-target]').forEach(row => {
      row.onclick = async () => {
        const tId = row.dataset.target;
        let tPath = 'messages';
        if (tId === 'saved') tPath = 'saved_messages/' + user.uid;
        else if (tId.startsWith('grp_')) tPath = 'group_messages/' + tId.replace('grp_', '');
        else if (tId !== 'global') tPath = 'private_chats/' + tId;

        const now = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
        const fwdHtml = '<div class="reply-quote">Переслано от <b>' + originalSender + '</b></div>' + msgText;
        await dbMod.push(dbMod.ref(db, tPath), { sender: myProfileData.name || 'Участник', uid: user.uid, text: fwdHtml, time: now, readBy: { [user.uid]: true } });
        TG_SOUND.play('send');
        ov.remove();
        alert('Сообщение переслано');
      };
    });
  }

  messagesDiv?.addEventListener('contextmenu', (e) => {
    const msgEl = e.target.closest('.msg');
    if (!msgEl) return;
    e.preventDefault();
    document.getElementById('tg-active-ctx')?.remove();
    const menu = document.createElement('div');
    menu.id = 'tg-active-ctx'; menu.className = 'tg-ctx-menu';
    const isMine = msgEl.classList.contains('mine');
    const bodyClone = msgEl.querySelector('.msg-body-wrap')?.cloneNode(true);
    bodyClone?.querySelector('.msg-meta-bottom')?.remove();
    const plainText = bodyClone?.innerText?.trim() || '';
    const rawHtml = bodyClone?.innerHTML?.trim() || plainText;
    const sender = msgEl.querySelector('.sender-link')?.textContent || (isMine ? 'Вы' : 'Собеседник');

    menu.innerHTML = '<button class="tg-ctx-item" data-c="reply">' + TG_SVG.reply + '<span>Ответить</span></button><button class="tg-ctx-item" data-c="copy">' + TG_SVG.copy + '<span>Копировать</span></button><button class="tg-ctx-item" data-c="fwd">' + TG_SVG.forward + '<span>Переслать</span></button><button class="tg-ctx-item" data-c="pin">' + TG_SVG.pin + '<span>Закрепить</span></button>' + (isMine ? '<button class="tg-ctx-item" data-c="edit">' + TG_SVG.edit + '<span>Изменить</span></button>' : '') + (msgEl.querySelector('.act-del') ? '<button class="tg-ctx-item danger" data-c="del">' + TG_SVG.trash + '<span>Удалить</span></button>' : '');
    menu.style.left = Math.min(window.innerWidth - 210, Math.max(10, e.clientX)) + 'px';
    menu.style.top = Math.min(window.innerHeight - 240, Math.max(10, e.clientY)) + 'px';
    document.body.appendChild(menu);

    menu.onclick = (ev) => {
      const act = ev.target.closest('[data-c]')?.dataset.c;
      menu.remove();
      if (act === 'reply') msgEl.querySelector('.act-reply')?.click();
      if (act === 'copy') { navigator.clipboard.writeText(plainText); alert('Скопировано'); }
      if (act === 'fwd') openForwardPicker(rawHtml, sender);
      if (act === 'pin') msgEl.querySelector('.act-pin')?.click();
      if (act === 'edit') msgEl.querySelector('.act-edit')?.click();
      if (act === 'del') msgEl.querySelector('.act-del')?.click();
    };
  });
  document.addEventListener('click', () => document.getElementById('tg-active-ctx')?.remove());

  let prevChatId = 'global';
  const drafts = JSON.parse(localStorage.getItem('sk_drafts_' + user.uid) || '{}');
  document.getElementById('chat-list')?.addEventListener('click', (e) => {
    const clickedItem = e.target.closest('.chat-item[data-chat]');
    if (!clickedItem || !msgInput) return;
    const nextChatId = clickedItem.dataset.chat;
    if (prevChatId && prevChatId !== nextChatId) {
      const curText = msgInput.value.trim();
      if (curText) drafts[prevChatId] = curText;
      else delete drafts[prevChatId];
      localStorage.setItem('sk_drafts_' + user.uid, JSON.stringify(drafts));
    }
    prevChatId = nextChatId;
    setTimeout(() => { msgInput.value = drafts[nextChatId] || ''; msgInput.dispatchEvent(new Event('input')); }, 40);
  });

  // Опросы в нижней панели, индикатор "печатает...", счётчики непрочитанных и звуки
  const inputBar = document.getElementById('input-bar');
  if (inputBar && !document.getElementById('btn-create-poll')) {
    const pollBtn = document.createElement('button');
    pollBtn.id = 'btn-create-poll'; pollBtn.type = 'button'; pollBtn.className = 'mc-icon-btn';
    pollBtn.title = 'Создать опрос'; pollBtn.innerHTML = TG_SVG.poll;
    pollBtn.onclick = () => {
      const ov = document.createElement('div');
      ov.className = 'modal'; ov.style.display = 'flex';
      ov.innerHTML = '<div class="modal-card" style="max-width:360px;"><div class="modal-header"><h3>Новый опрос</h3><button type="button" id="pl-cls" class="icon-btn">✕</button></div><input id="pl-q" placeholder="Вопрос опроса..."><input id="pl-o1" placeholder="Вариант 1"><input id="pl-o2" placeholder="Вариант 2"><input id="pl-o3" placeholder="Вариант 3 (необязательно)"><button type="button" id="pl-send" class="btn-primary">Отправить опрос</button></div>';
      document.body.appendChild(ov);
      ov.querySelector('#pl-cls').onclick = () => ov.remove();
      ov.querySelector('#pl-send').onclick = async () => {
        const q = ov.querySelector('#pl-q').value.trim();
        const opts = [ov.querySelector('#pl-o1').value.trim(), ov.querySelector('#pl-o2').value.trim(), ov.querySelector('#pl-o3').value.trim()].filter(Boolean);
        if (!q || opts.length < 2) return alert('Укажите вопрос и минимум 2 варианта');
        const pollId = 'poll_' + Date.now();
        const now = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
        const act = document.querySelector('.chat-item.active');
        const cid = act ? act.dataset.chat : 'global';
        let path = 'messages';
        if (cid === 'saved') path = 'saved_messages/' + user.uid;
        else if (cid.startsWith('grp_')) path = 'group_messages/' + cid.replace('grp_', '');
        else if (cid !== 'global') path = 'private_chats/' + cid;

        const html = '<div class="tg-poll-box" data-poll-id="' + pollId + '"><b>' + q + '</b>' + opts.map((o, i) => '<div class="tg-poll-opt" data-opt="' + i + '"><div class="tg-poll-fill" style="width:0%"></div><span style="position:relative;z-index:1;">' + o + '</span><b style="position:relative;z-index:1;">0%</b></div>').join('') + '</div>';
        await dbMod.push(dbMod.ref(db, path), { sender: myProfileData.name || 'Участник', uid: user.uid, text: html, time: now, readBy: { [user.uid]: true } });
        TG_SOUND.play('send');
        ov.remove();
      };
    };
    inputBar.insertBefore(pollBtn, msgInput);
  }

  messagesDiv?.addEventListener('click', async (e) => {
    const optEl = e.target.closest('.tg-poll-opt');
    const boxEl = e.target.closest('.tg-poll-box');
    if (!optEl || !boxEl) return;
    const pollId = boxEl.dataset.pollId;
    const idx = Number(optEl.dataset.opt);
    await dbMod.set(dbMod.ref(db, 'polls/' + pollId + '/' + user.uid), idx);
    const snap = await dbMod.get(dbMod.ref(db, 'polls/' + pollId));
    const votes = Object.values(snap.val() || {});
    const total = votes.length || 1;
    boxEl.querySelectorAll('.tg-poll-opt').forEach((el, i) => {
      const cnt = votes.filter(v => v === i).length;
      const pct = Math.round((cnt / total) * 100);
      el.querySelector('.tg-poll-fill').style.width = pct + '%';
      el.querySelector('b').textContent = pct + '%';
    });
  });

  let typingTimer = null;
  msgInput?.addEventListener('input', () => {
    const act = document.querySelector('.chat-item.active');
    const chatId = act ? act.dataset.chat : '';
    if (!chatId || !chatId.includes('_') || chatId.startsWith('grp_') || chatId === 'sakura_bot' || chatId === 'sakura_ai') return;
    const tRef = dbMod.ref(db, 'typing/' + chatId + '/' + user.uid);
    dbMod.set(tRef, true);
    clearTimeout(typingTimer);
    typingTimer = setTimeout(() => dbMod.remove(tRef), 2200);
  });

  let unsubTyping = null;
  const watchTypingForActiveChat = () => {
    if (unsubTyping) unsubTyping();
    const act = document.querySelector('.chat-item.active');
    const chatId = act ? act.dataset.chat : '';
    const subEl = document.getElementById('current-chat-sub');
    if (!subEl || !chatId || !chatId.includes('_') || chatId.startsWith('grp_') || chatId === 'sakura_bot' || chatId === 'sakura_ai') return;
    const baseSub = subEl.textContent;
    unsubTyping = dbMod.onValue(dbMod.ref(db, 'typing/' + chatId), (snap) => {
      const val = snap.val() || {};
      const peerTyping = Object.keys(val).some(uid => uid !== user.uid && val[uid]);
      subEl.textContent = peerTyping ? 'печатает...' : baseSub;
      subEl.style.color = peerTyping ? 'var(--sk-accent, #38bdf8)' : '';
    });
  };
  document.getElementById('chat-list')?.addEventListener('click', () => setTimeout(watchTypingForActiveChat, 80));

  let prevUnreadTotal = -1;
  dbMod.onValue(dbMod.ref(db, 'private_chats'), (snap) => {
    const allRooms = snap.val() || {};
    let currentUnreadTotal = 0;

    Object.entries(allRooms).forEach(([roomId, msgsObj]) => {
      if (!roomId.includes(user.uid) || !msgsObj) return;
      const itemEl = document.querySelector('.chat-item[data-chat="' + roomId + '"]');
      if (!itemEl) return;
      const list = Object.values(msgsObj);
      const last = list[list.length - 1];
      const subEl = itemEl.querySelector('.chat-sub');
      if (subEl && last) {
        if (drafts[roomId] && !itemEl.classList.contains('active')) {
          subEl.innerHTML = 'Черновик: ' + drafts[roomId].slice(0, 28);
        } else {
          subEl.textContent = summarizeMsgText(last.text);
        }
      }

      const unreadCount = list.filter(m => m.uid && m.uid !== user.uid && (!m.readBy || !m.readBy[user.uid])).length;
      currentUnreadTotal += unreadCount;
      let badge = itemEl.querySelector('.sk-unread-badge');
      if (unreadCount > 0 && !itemEl.classList.contains('active')) {
        if (!badge) {
          badge = document.createElement('span');
          badge.className = 'sk-unread-badge';
          badge.style.cssText = 'background:var(--sk-accent,#38bdf8);color:#fff;font-size:11px;font-weight:700;padding:2px 7px;border-radius:12px;margin-left:auto;flex-shrink:0;';
          itemEl.appendChild(badge);
        }
        badge.textContent = String(unreadCount);
      } else if (badge) badge.remove();
    });

    if (prevUnreadTotal !== -1 && currentUnreadTotal > prevUnreadTotal) {
      TG_SOUND.play('receive');
    }
    prevUnreadTotal = currentUnreadTotal;
  });
});

// =========================================================
// ГАРАНТИРОВАННОЕ ПЕРЕКЛЮЧЕНИЕ ЧАТОВ НА ТЕЛЕФОНЕ (TOUCH + CLICK)
// =========================================================
(function fixMobileChatNavigation() {
  const isMobileView = () => window.innerWidth <= 900;

  const openChatScreen = () => {
    if (!isMobileView()) return;
    document.body.classList.add('mob-in-chat');
    const sb = document.querySelector('.sidebar');
    const cm = document.querySelector('.chat-main');
    if (sb) sb.style.setProperty('display', 'none', 'important');
    if (cm) cm.style.setProperty('display', 'flex', 'important');
  };

  const closeChatScreen = () => {
    document.body.classList.remove('mob-in-chat', 'mobile-chat-open');
    const sb = document.querySelector('.sidebar');
    const cm = document.querySelector('.chat-main');
    if (isMobileView()) {
      if (sb) sb.style.setProperty('display', 'flex', 'important');
      if (cm) cm.style.setProperty('display', 'none', 'important');
    } else {
      if (sb) sb.style.removeProperty('display');
      if (cm) cm.style.removeProperty('display');
    }
  };

  // Срабатывает мгновенно при касании/клике на любой контакт, группу, канал или бота
  ['pointerup', 'click'].forEach(evtName => {
    document.addEventListener(evtName, (e) => {
      const item = e.target.closest('#chat-list .chat-item');
      if (item && isMobileView()) {
        setTimeout(openChatScreen, 20);
      }
      if (e.target.closest('#mob-back-btn')) {
        e.preventDefault();
        e.stopPropagation();
        closeChatScreen();
      }
    }, true);
  });

  window.addEventListener('resize', () => {
    if (!isMobileView()) {
      document.querySelector('.sidebar')?.style.removeProperty('display');
      document.querySelector('.chat-main')?.style.removeProperty('display');
    } else if (!document.body.classList.contains('mob-in-chat')) {
      closeChatScreen();
    }
  });
})();
