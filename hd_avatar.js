// Повышаем качество загружаемых аватарок до 512x512 HD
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

authMod.onAuthStateChanged(auth, (user) => {
  if (!user || !window.location.pathname.includes('p1.html')) return;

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
        c.width = size;
        c.height = size;
        const ctx = c.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        const min = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - min) / 2, (img.height - min) / 2, min, min, 0, 0, size, size);

        const hdUrl = c.toDataURL('image/jpeg', 0.92);
        await dbMod.update(dbMod.ref(db, 'users/' + user.uid), { avatar: hdUrl });
        document.querySelectorAll('.large-avatar').forEach(el => {
          el.innerHTML = `<img src="${hdUrl}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">`;
        });
        alert('✅ Фото профиля в высоком качестве (HD) установлено!');
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }, true);
});
