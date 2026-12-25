// Приводим пропорции пузырей сообщений, отступы, реакции и единую палитру к аккуратному виду
const fix = document.createElement('style');
fix.textContent = `
  /* 1. Аккуратные пузыри сообщений (не во всю ширину экрана!) */
  .messages {
    padding: 16px 24px !important;
    display: flex !important;
    flex-direction: column !important;
    gap: 8px !important;
    overflow-x: hidden !important;
  }

  .msg {
    width: fit-content !important;
    min-width: 140px !important;
    max-width: min(480px, 72%) !important;
    padding: 9px 14px !important;
    border-radius: 16px !important;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08) !important;
    word-wrap: break-word !important;
    position: relative !important;
  }

  .msg.mine {
    align-self: flex-end !important;
    border-bottom-right-radius: 4px !important;
  }

  .msg:not(.mine) {
    align-self: flex-start !important;
    border-bottom-left-radius: 4px !important;
  }

  /* 2. Прячем лишние пустые реакции до наведения на сообщение, чтобы не раздувать высоту */
  .reactions-row {
    margin-top: 4px !important;
    gap: 4px !important;
    opacity: 0;
    max-height: 0;
    overflow: hidden;
    transition: all 0.15s ease;
  }
  .msg:hover .reactions-row,
  .reactions-row:has(.react-pill.active) {
    opacity: 1 !important;
    max-height: 36px !important;
    margin-top: 6px !important;
  }
  .react-pill {
    padding: 2px 7px !important;
    font-size: 12px !important;
  }

  /* 3. Единая гармоничная палитра шапок, списка чатов и строки ввода */
  .sidebar-header {
    padding: 12px 14px !important;
    background: transparent !important;
  }
  .folder-tabs {
    padding: 0 12px 8px !important;
    background: transparent !important;
  }
  .chat-list {
    padding: 6px 8px !important;
  }
  .chat-item {
    border-radius: 12px !important;
    padding: 9px 10px !important;
    margin-bottom: 2px !important;
  }

  /* Тёмная тема: убираем светлые пятна в шапке и списке чатов */
  body.sk-dark .sidebar-header,
  body.sk-dark .folder-tabs,
  body.sk-dark .chat-list {
    background: transparent !important;
    color: #f5f5f5 !important;
  }
  body.sk-dark .chat-sub,
  body.sk-dark .chat-subtitle {
    color: #7f91a4 !important;
  }
  body.sk-dark .chat-item:hover {
    background: rgba(255, 255, 255, 0.06) !important;
  }
  body.sk-dark .chat-item.active {
    background: #2b5278 !important;
  }
  body.sk-dark .msg.mine {
    background: #2b5278 !important;
    color: #ffffff !important;
  }
`;
document.head.appendChild(fix);
