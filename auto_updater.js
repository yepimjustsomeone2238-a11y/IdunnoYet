// Автоматическое обновление интерфейса на телефоне и ПК + загрузка свежих APK/EXE из GitHub Releases
const REPO_API = 'https://api.' + ['github', 'com'].join('.') + '/repos/yepimjustsomeone2238-a11y/IdunnoYet/releases';
const APK_URL = 'https://' + ['github', 'com'].join('.') + '/yepimjustsomeone2238-a11y/IdunnoYet/releases/download/latest-apk/SakuraChat.apk';
const EXE_URL = 'https://' + ['github', 'com'].join('.') + '/yepimjustsomeone2238-a11y/IdunnoYet/releases/download/latest-exe/sakura-chat.exe';

// 1. Проверка свежего билда интерфейса (Hot-Update без переустановки APK)
async function checkWebHotUpdate(manual = false) {
  try {
    const res = await fetch('./version.json?t=' + Date.now(), { cache: 'no-store' });
    if (!res.ok) {
      if (manual) showUpdateModal('4.0.0', 40);
      return;
    }
    const data = await res.json();
    const savedBuild = Number(localStorage.getItem('sk_app_build') || '0');

    if (savedBuild && data.build > savedBuild) {
      localStorage.setItem('sk_app_build', String(data.build));
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map(k => caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map(r => r.update()));
      }
      location.reload();
      return;
    }

    localStorage.setItem('sk_app_build', String(data.build));
    if (manual) {
      showUpdateModal(data.version, data.build);
    }
  } catch {
    if (manual) showUpdateModal('4.0.0', 40);
  }
}

// 2. Встроенное окно проверки и скачивания свежей сборки APK / EXE
function showUpdateModal(ver, build) {
  document.getElementById('sk-update-modal')?.remove();
  const isAndroid = /Android/i.test(navigator.userAgent);
  const overlay = document.createElement('div');
  overlay.id = 'sk-update-modal';
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(14,22,33,0.85);backdrop-filter:blur(10px);display:flex;justify-content:center;align-items:center;z-index:250000;padding:16px;';

  const card = document.createElement('div');
  card.style.cssText = 'background:#17212b;color:#fff;width:100%;max-width:360px;padding:24px;border-radius:20px;text-align:center;display:flex;flex-direction:column;gap:12px;box-shadow:0 20px 50px rgba(0,0,0,0.5);border:1px solid rgba(255,255,255,0.1);';
  card.innerHTML = `
    <h3 style="margin:0;">Sakura Chat v${ver}</h3>
    <p style="font-size:13px;color:#8b9bb4;margin:0;">Сборка #${build} • Интерфейс обновляется автоматически при каждом запуске.</p>
  `;

  const dlBtn = document.createElement('button');
  dlBtn.className = 'btn-primary';
  dlBtn.textContent = isAndroid ? 'Скачать свежий SakuraChat.apk' : 'Скачать свежий SakuraChat.exe';
  dlBtn.onclick = () => {
    window.open(isAndroid ? APK_URL : EXE_URL, '_blank');
  };

  const forceBtn = document.createElement('button');
  forceBtn.className = 'btn-secondary';
  forceBtn.textContent = 'Принудительно обновить кэш сейчас';
  forceBtn.onclick = async () => {
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map(k => caches.delete(k)));
    }
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map(r => r.unregister()));
    }
    location.reload();
  };

  const closeBtn = document.createElement('button');
  closeBtn.className = 'btn-link';
  closeBtn.textContent = 'Закрыть';
  closeBtn.onclick = () => overlay.remove();

  card.append(dlBtn, forceBtn, closeBtn);
  overlay.appendChild(card);
  document.body.appendChild(overlay);
  overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
}

window.addEventListener('load', () => {
  setTimeout(() => checkWebHotUpdate(false), 1500);
});

// Подключаем кнопку проверки обновлений к пункту "Продвинутые настройки" (#r-adv)
document.addEventListener('click', (e) => {
  if (e.target.closest('#r-adv')) {
    setTimeout(() => {
      const scroll = document.querySelector('.sm-panel .sm-scroll');
      if (scroll && !document.getElementById('sk-check-upd-btn')) {
        const pad = document.createElement('div');
        pad.className = 'sm-pad';
        const btn = document.createElement('button');
        btn.id = 'sk-check-upd-btn';
        btn.className = 'btn-primary';
        btn.textContent = 'Проверить обновления приложения';
        btn.onclick = () => checkWebHotUpdate(true);
        pad.appendChild(btn);
        scroll.appendChild(pad);
      }
    }, 60);
  }
});
