export function setupGroups(ctx) {
  const { db, dbMod, user, getAllUsers, switchChat, notify, openUserCard } = ctx;
  let allGroups = {};
  let activeGroupId = null;

  // Открытие и создание группы / канала
  const createModal = document.getElementById('create-group-modal');
  document.getElementById('open-create-group').onclick = () => {
    document.getElementById('new-group-title').value = '';
    document.getElementById('new-group-desc').value = '';
    createModal.style.display = 'flex';
  };
  document.getElementById('close-create-group').onclick = () => createModal.style.display = 'none';

  document.getElementById('submit-create-group').onclick = async () => {
    const title = document.getElementById('new-group-title').value.trim();
    const desc = document.getElementById('new-group-desc').value.trim();
    const type = document.getElementById('new-group-type').value;
    const isPublic = document.getElementById('new-group-public').value === 'true';
    if (!title) return notify('Укажите название', 'Введите название группы или канала.', 'error');

    const newRef = dbMod.push(dbMod.ref(db, 'groups'));
    const groupData = {
      id: newRef.key, title, desc, type, isPublic, owner: user.uid,
      members: { [user.uid]: 'owner' }
    };
    await dbMod.set(newRef, groupData);
    createModal.style.display = 'none';
    notify('Создано!', `${type === 'channel' ? 'Канал' : 'Группа'} «${title}» успешно создан.`, 'success');
    switchChat('grp_' + newRef.key, (type === 'channel' ? '📢 ' : '👥 ') + title, '1 участник', null, null);
  };

  // Слушаем все группы и отрисовываем свои в боковой панели
  const chatList = document.getElementById('chat-list');
  dbMod.onValue(dbMod.ref(db, 'groups'), (snap) => {
    allGroups = snap.val() || {};
    chatList.querySelectorAll('.group-item').forEach(el => el.remove());

    Object.values(allGroups).forEach(g => {
      const isMember = g.members && g.members[user.uid];
      if (!isMember) return;
      const count = Object.keys(g.members || {}).length;
      const icon = g.type === 'channel' ? '📢' : '👥';
      const div = document.createElement('div');
      div.className = 'chat-item group-item' + (ctx.getCurrentChatId() === 'grp_' + g.id ? ' active' : '');
      div.dataset.chat = 'grp_' + g.id;
      div.dataset.type = g.type;
      div.innerHTML = `
        <div class="avatar">${icon}</div>
        <div class="chat-info">
          <div class="chat-name">${g.title}</div>
          <div class="chat-sub">${g.type === 'channel' ? 'Канал' : 'Группа'} • ${count} уч.</div>
        </div>`;
      div.onclick = () => switchChat('grp_' + g.id, `${icon} ${g.title}`, `${count} участников`, div, null);
      chatList.appendChild(div);
    });
  });
  // Открытие окна информации о группе и списка участников
  const infoModal = document.getElementById('group-info-modal');
  document.getElementById('close-group-info').onclick = () => infoModal.style.display = 'none';

  function openGroupInfo(groupId) {
    activeGroupId = groupId;
    const g = allGroups[groupId];
    if (!g) return;
    const users = getAllUsers();
    const myRole = g.members && g.members[user.uid];
    const isAdmin = myRole === 'owner' || myRole === 'admin';
    const membersEntries = Object.entries(g.members || {});

    document.getElementById('ginfo-title').textContent = (g.type === 'channel' ? '📢 ' : '👥 ') + g.title;
    document.getElementById('ginfo-meta').textContent = `${g.type === 'channel' ? 'Канал' : 'Группа'} • ${g.isPublic ? 'Публичное' : 'Приватное'} • ${membersEntries.length} уч.`;
    document.getElementById('ginfo-desc').textContent = g.desc || 'Описание отсутствует.';
    document.getElementById('ginfo-members-count').textContent = `Участники (${membersEntries.length})`;

    document.getElementById('ginfo-invite-box').style.display = isAdmin ? 'flex' : 'none';
    document.getElementById('ginfo-join-btn').style.display = (!myRole && g.isPublic) ? 'block' : 'none';
    document.getElementById('ginfo-leave-btn').style.display = (myRole && myRole !== 'owner') ? 'block' : 'none';

    const listEl = document.getElementById('ginfo-members-list');
    listEl.innerHTML = '';
    membersEntries.forEach(([uid, role]) => {
      const u = users[uid] || { name: 'Участник', username: '' };
      const roleBadge = role === 'owner' ? '👑 Владелец' : (role === 'admin' ? '🛡️ Админ' : '👤');
      const row = document.createElement('div');
      row.className = 'member-row';
      row.innerHTML = `<span class="sender-link"><b>${u.name}</b> ${u.username ? '(@' + u.username + ')' : ''} • ${roleBadge}</span><div class="member-actions"></div>`;
      row.querySelector('.sender-link').onclick = () => { infoModal.style.display = 'none'; openUserCard(uid); };

      const acts = row.querySelector('.member-actions');
      if (myRole === 'owner' && uid !== user.uid) {
        const promBtn = document.createElement('button');
        promBtn.className = 'mini-btn';
        promBtn.textContent = role === 'admin' ? 'Снять админа' : 'Сделать админом';
        promBtn.onclick = async () => {
          await dbMod.set(dbMod.ref(db, `groups/${groupId}/members/${uid}`), role === 'admin' ? 'member' : 'admin');
          openGroupInfo(groupId);
        };
        acts.appendChild(promBtn);
      }
      if (isAdmin && uid !== user.uid && role !== 'owner') {
        const kickBtn = document.createElement('button');
        kickBtn.className = 'mini-btn red';
        kickBtn.textContent = 'Исключить';
        kickBtn.onclick = async () => {
          await dbMod.remove(dbMod.ref(db, `groups/${groupId}/members/${uid}`));
          openGroupInfo(groupId);
        };
        acts.appendChild(kickBtn);
      }
      listEl.appendChild(row);
    });
    infoModal.style.display = 'flex';
  }

  // Пригласить участника по @username
  document.getElementById('ginfo-invite-btn').onclick = async () => {
    const clean = document.getElementById('ginfo-invite-input').value.trim().replace(/^@+/, '').toLowerCase();
    if (!clean || !activeGroupId) return;
    const users = getAllUsers();
    const target = Object.values(users).find(u => (u.username || '').toLowerCase() === clean);
    if (!target) return notify('Не найден', `Пользователь @${clean} не найден.`, 'error');
    await dbMod.set(dbMod.ref(db, `groups/${activeGroupId}/members/${target.uid}`), 'member');
    document.getElementById('ginfo-invite-input').value = '';
    notify('Добавлен', `${target.name} добавлен в сообщество.`, 'success');
    openGroupInfo(activeGroupId);
  };

  // Вступить / Покинуть
  document.getElementById('ginfo-join-btn').onclick = async () => {
    if (!activeGroupId) return;
    await dbMod.set(dbMod.ref(db, `groups/${activeGroupId}/members/${user.uid}`), 'member');
    openGroupInfo(activeGroupId);
  };
  document.getElementById('ginfo-leave-btn').onclick = async () => {
    if (!activeGroupId) return;
    await dbMod.remove(dbMod.ref(db, `groups/${activeGroupId}/members/${user.uid}`));
    infoModal.style.display = 'none';
    switchChat('global', '🌸 Общий чат Sakura', 'все участники', document.querySelector('[data-chat="global"]'), null);
  };

  return {
    getAllGroups: () => allGroups,
    openGroupInfo
  };
}
