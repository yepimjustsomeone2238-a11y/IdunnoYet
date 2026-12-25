function getDeviceName() {
  const ua = navigator.userAgent;
  let browser = 'Браузер';
  if (ua.includes('Edg')) browser = 'Edge';
  else if (ua.includes('Chrome')) browser = 'Chrome';
  else if (ua.includes('Firefox')) browser = 'Firefox';
  else if (ua.includes('Safari')) browser = 'Safari';

  let os = 'ПК';
  if (ua.includes('Android')) os = 'Android';
  else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS';
  else if (ua.includes('Windows')) os = 'Windows';
  else if (ua.includes('Mac')) os = 'macOS';
  return `${browser} • ${os}`;
}

function getDeviceId() {
  let id = localStorage.getItem('sakura_device_id');
  if (!id) {
    id = 'dev_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    localStorage.setItem('sakura_device_id', id);
  }
  return id;
}

export async function initDevices({ db, dbMod, auth, authMod, user }) {
  const deviceId = getDeviceId();
  const deviceName = getDeviceName();
  const devicesRef = dbMod.ref(db, `users/${user.uid}/devices`);
  const myDevRef = dbMod.ref(db, `users/${user.uid}/devices/${deviceId}`);

  const snap = await dbMod.get(devicesRef);
  const existing = snap.val() || {};
  const hasOtherDevices = Object.keys(existing).length > 0 && !existing[deviceId];

  async function registerThisDevice() {
    await dbMod.set(myDevRef, {
      id: deviceId,
      name: deviceName,
      lastActive: new Date().toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
    });
    // Если это устройство завершат с другого телефона/ПК — выходим из аккаунта
    dbMod.onValue(myDevRef, (s) => {
      if (!s.exists()) {
        alert('Сеанс на этом устройстве был завершён с другого устройства.');
        authMod.signOut(auth);
      }
    });
  }

  if (!hasOtherDevices) {
    await registerThisDevice();
  } else {
    // Есть другое активное устройство — запрашиваем код, отправленный в чат 🌸 Sakura
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const now = new Date();
    await dbMod.push(dbMod.ref(db, 'system_bot/' + user.uid), {
      sender: '🌸 Sakura',
      uid: 'sakura_system',
      text: `🔐 Попытка входа с нового устройства (${deviceName}). Ваш код подтверждения: ${code}. Никому не сообщайте этот код!`,
      time: now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
      timeFull: now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    });

    const overlay = document.createElement('div');
    overlay.className = 'lock-overlay';
    overlay.innerHTML = `
      <div class="lock-card">
        <div style="font-size:42px;">🔐</div>
        <h3>Подтверждение входа</h3>
        <p class="small-info">Мы отправили 6-значный код в официальный чат <b>🌸 Sakura</b> на вашем другом устройстве.</p>
        <input type="text" id="dev-code-inp" class="code-input" maxlength="6" placeholder="000000">
        <button id="dev-confirm-btn" class="btn-primary">Подтвердить устройство</button>
        <button id="dev-lost-btn" class="btn-link">Потеряли доступ к устройствам? Войти по облачному паролю / почте</button>
        <div id="dev-recovery-box" class="col-gap" style="display:none;">
          <input type="password" id="dev-cloud-pass" placeholder="Введите облачный пароль (если задан)">
          <button id="dev-cloud-btn" class="btn-secondary">Войти по облачному паролю</button>
          <button id="dev-email-rec-btn" class="btn-secondary">Отправить ссылку входа на почту</button>
        </div>
        <button id="dev-logout-btn" class="btn-link" style="color:#d32f2f;">Выйти</button>
      </div>`;
    document.body.appendChild(overlay);
    document.getElementById('dev-confirm-btn').onclick = async () => {
      const val = document.getElementById('dev-code-inp').value.trim();
      if (val === code) {
        await registerThisDevice();
        overlay.remove();
      } else {
        alert('Неверный код! Проверьте сообщение в чате 🌸 Sakura на другом устройстве.');
      }
    };

    document.getElementById('dev-lost-btn').onclick = () => {
      document.getElementById('dev-recovery-box').style.display = 'flex';
    };

    document.getElementById('dev-cloud-btn').onclick = async () => {
      const pass = document.getElementById('dev-cloud-pass').value;
      const pSnap = await dbMod.get(dbMod.ref(db, `users/${user.uid}/cloudPassword`));
      if (pSnap.exists() && pSnap.val() === pass) {
        await registerThisDevice();
        overlay.remove();
      } else {
        alert('Облачный пароль не задан или введён неверно.');
      }
    };

    document.getElementById('dev-email-rec-btn').onclick = async () => {
      if (!user.email) return alert('К этому аккаунту не привязана почта.');
      const url = window.location.origin + window.location.pathname.replace('p1.html', 'index.html');
      await authMod.sendSignInLinkToEmail(auth, user.email, { url, handleCodeInApp: true });
      alert('Ссылка для восстановления доступа отправлена на ' + user.email);
    };

    document.getElementById('dev-logout-btn').onclick = () => authMod.signOut(auth);
  }

  // Добавляем в Настройки -> Безопасность: Облачный пароль и список активных устройств
  const secSecurity = document.getElementById('sec-security');
  if (secSecurity && !document.getElementById('devices-manager-box')) {
    const box = document.createElement('div');
    box.id = 'devices-manager-box';
    box.className = 'col-gap';
    box.innerHTML = `
      <label>Облачный пароль (для входа при потере устройств)</label>
      <div class="row-gap">
        <input type="password" id="set-cloud-pass" placeholder="Задать или изменить пароль">
        <button id="save-cloud-pass-btn" class="btn-secondary">Задать</button>
      </div>
      <label>Активные сеансы (Устройства)</label>
      <div id="active-devices-list" class="col-gap"></div>
      <button id="terminate-others-btn" class="btn-danger" style="font-size:12px;">Завершить все другие сеансы</button>`;
    secSecurity.prepend(box);

    document.getElementById('save-cloud-pass-btn').onclick = async () => {
      const p = document.getElementById('set-cloud-pass').value.trim();
      if (p.length < 4) return alert('Введите облачный пароль от 4 символов.');
      await dbMod.set(dbMod.ref(db, `users/${user.uid}/cloudPassword`), p);
      document.getElementById('set-cloud-pass').value = '';
      alert('✅ Облачный пароль сохранён! Теперь вы сможете восстановить аккаунт даже без доступа к старым устройствам.');
    };

    dbMod.onValue(devicesRef, (s) => {
      const listEl = document.getElementById('active-devices-list');
      if (!listEl) return;
      listEl.innerHTML = '';
      const devs = s.val() || {};
      Object.values(devs).forEach(d => {
        const isCurrent = d.id === deviceId;
        const row = document.createElement('div');
        row.className = 'device-row';
        row.innerHTML = `
          <div>
            <b>${d.name}</b> ${isCurrent ? '<span class="device-current">(Это устройство)</span>' : ''}<br>
            <span class="small-info">${d.lastActive || ''}</span>
          </div>
          ${!isCurrent ? `<button class="mini-btn red" data-did="${d.id}">Завершить</button>` : ''}`;
        const btn = row.querySelector('button');
        if (btn) btn.onclick = () => dbMod.remove(dbMod.ref(db, `users/${user.uid}/devices/${d.id}`));
        listEl.appendChild(row);
      });
    });

    document.getElementById('terminate-others-btn').onclick = async () => {
      const s = await dbMod.get(devicesRef);
      const devs = s.val() || {};
      for (const id of Object.keys(devs)) {
        if (id !== deviceId) await dbMod.remove(dbMod.ref(db, `users/${user.uid}/devices/${id}`));
      }
      alert('Все остальные сеансы завершены.');
    };
  }
}
