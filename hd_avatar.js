// Повышаем качество аватарок до 512x512 HD, чиним центрирование базовой буквы и включаем 100% Fullscreen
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

// Инжектируем финальные стили поверх всех остальных файлов
const finalStyle = document.createElement('style');
finalStyle.textContent = `
  /* 1. Ровная базовая аватарка (буква строго по центру) и круглое фото */
  .avatar, .large-avatar, .sm-prof .large-avatar {
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    text-align: center !important;
    line-height: 1 !important;
    overflow: hidden !important;
    border-radius: 50% !important;
    padding: 0 !important;
  }
  .sm-prof .large-avatar {
    width: 60px !important;
    height: 60px !important;
    min-width: 60px !important;
    font-size: 24px !important;
  }
  .avatar img, .large-avatar img {
    width: 100% !important;
    height: 100% !important;
    object-fit: cover !important;
    display: block !important;
  }

  /* 2. Полноэкранный интерфейс на 100% ширины и высоты окна (без пустых краёв по бокам) */
  html, body {
    width: 100vw !important;
    height: 100vh !important;
    margin: 0 !important;
    padding: 0 !important;
    overflow: hidden !important;
  }
  .tg-layout, .app-container, #app {
    width: 100vw !important;
    max-width: 100vw !important;
    min-width: 100vw !important;
    height: 100vh !important;
    max-height: 100vh !important;
    margin: 0 !important;
    border-radius: 0 !important;
    border: none !important;
    box-shadow: none !important;
    background: transparent !important;
  }
  @media (min-width: 821px) {
    .sidebar {
      width: 340px !important;
      min-width: 300px !important;
      max-width: 360px !important;
      height: 100vh !important;
      border-radius: 0 !important;
      background: rgba(255, 255, 255, 0.88) !important;
      backdrop-filter: blur(18px) !important;
    }
    body.sk-dark .sidebar {
      background: rgba(23, 33, 43, 0.92) !important;
    }
    .chat-area {
      flex: 1 !important;
      width: auto !important;
      max-width: none !important;
      height: 100vh !important;
      border-radius: 0 !important;
      background: rgba(255, 255, 255, 0.18) !important;
    }
    body.sk-dark .chat-area {
      background: rgba(14, 22, 33, 0.42) !important;
    }
    #mob-chat-back, #mobile-back-chats {
      display: none !important;
    }
  }
`;
document.head.appendChild(finalStyle);

authMod.onAuthStateChanged(auth, (user) => {
  if (!user || !window.location.pathname.includes('p1.html')) return;

  // Загрузка аватарки в HD качестве (512x512)
  document.addEventListener('change', (e) => {
    const inp = e.target;
    if (inp.type !== 'file' || !inp.accept.includes('image')) return;
    if (!inp.id.includes('ava') && !inp.id.includes('file')) return;
    if (inp.id === 't-finp' || inp.id === 'c-wp-inp') return;

    const file = inp.files[0];
    if (!file) return;
    e.stopImmediatePropagation();

    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = async () => {
        const size = 512;
        const c = document.createElement('canvas');
        c.width = size; c.height = size;
        const ctx = c.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        const min = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - min) / 2, (img.height - min) / 2, min, min, 0, 0, size, size);

        const hdUrl = c.toDataURL('image/jpeg', 0.92);
        await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { avatar: hdUrl });
        document.querySelectorAll('.large-avatar').forEach(el => {
          el.innerHTML = `<img src="${hdUrl}">`;
        });
        alert('✅ Фото профиля в высоком качестве (HD) установлено!');
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }, true);
});
