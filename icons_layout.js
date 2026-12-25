// Расставляем иконки в шапке чата и поле ввода на привычные места
window.addEventListener('DOMContentLoaded', () => {
  const header = document.querySelector('.chat-header');
  if (header && !document.getElementById('hdr-tools')) {
    const tools = document.createElement('div');
    tools.id = 'hdr-tools';
    tools.style.cssText = 'display:flex;align-items:center;gap:6px;';

    const mkBtn = (id, ico, title) => {
      const b = document.createElement('button');
      b.id = id;
      b.className = 'icon-btn';
      b.textContent = ico;
      b.title = title;
      b.style.fontSize = '17px';
      return b;
    };

    const btnSearch = mkBtn('hdr-msg-search', '🔍', 'Поиск по сообщениям в чате');
    const btnCall = mkBtn('hdr-voice-call', '📞', 'Голосовой звонок / Эфир');
    const btnMore = mkBtn('hdr-chat-more', '⋮', 'Действия с чатом');

    tools.append(btnSearch, btnCall, btnMore);
    header.appendChild(tools);
  }

  // Строка ввода: [📎 Фото] [Поле текста] [😊 Эмодзи] [🎤 / ➤]
  const inputBar = document.getElementById('input-bar');
  const msgInput = document.getElementById('msg-input');
  const sendBtn = document.getElementById('send-btn');

  if (inputBar && msgInput && sendBtn && !document.getElementById('btn-attach-media')) {
    const attachBtn = document.createElement('button');
    attachBtn.id = 'btn-attach-media';
    attachBtn.type = 'button';
    attachBtn.className = 'icon-btn';
    attachBtn.textContent = '📎';
    attachBtn.title = 'Прикрепить фото';
    attachBtn.style.fontSize = '19px';

    const emojiBtn = document.createElement('button');
    emojiBtn.id = 'btn-emoji-picker';
    emojiBtn.type = 'button';
    emojiBtn.className = 'icon-btn';
    emojiBtn.textContent = '😊';
    emojiBtn.title = 'Эмодзи';
    emojiBtn.style.fontSize = '19px';

    inputBar.insertBefore(attachBtn, msgInput);
    inputBar.insertBefore(emojiBtn, sendBtn);

    // Кнопка справа: 🎤 когда поле пустое, ➤ когда введён текст
    sendBtn.textContent = '🎤';
    const syncSendIcon = () => {
      sendBtn.textContent = msgInput.value.trim().length > 0 ? '➤' : '🎤';
    };
    msgInput.addEventListener('input', syncSendIcon);
    sendBtn.addEventListener('click', () => setTimeout(syncSendIcon, 50));
  }
});
