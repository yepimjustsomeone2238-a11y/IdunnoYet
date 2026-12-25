export const LANGUAGES = [
  { code: 'ru', name: 'Русский', native: 'Русский' },
  { code: 'uk', name: 'Украинский', native: 'Українська' },
  { code: 'en', name: 'Английский', native: 'English' },
  { code: 'pl', name: 'Польский', native: 'Polski' },
  { code: 'de', name: 'Немецкий', native: 'Deutsch' },
  { code: 'fr', name: 'Французский', native: 'Français' },
  { code: 'es', name: 'Испанский', native: 'Español' },
  { code: 'it', name: 'Итальянский', native: 'Italiano' },
  { code: 'pt', name: 'Португальский', native: 'Português' },
  { code: 'tr', name: 'Турецкий', native: 'Türkçe' },
  { code: 'ar', name: 'Арабский', native: 'العربية' },
  { code: 'ja', name: 'Японский', native: '日本語' },
  { code: 'ko', name: 'Корейский', native: '한국어' },
  { code: 'zh', name: 'Китайский', native: '中文' },
  { code: 'kk', name: 'Казахский', native: 'Қазақша' }
];

const DICT = {
  ru: {
    search: 'Поиск людей (@user) и групп...', all: 'Все', private: 'Личные', groups: 'Группы', channels: 'Каналы',
    saved: 'Избранное', global: 'Общий чат Sakura', msgPlaceholder: 'Написать сообщение...',
    settings: 'Настройки', pref: 'Sakura Premium Preferences', acc: 'Мой аккаунт', notif: 'Уведомления и звуки',
    priv: 'Конфиденциальность и безопасность', chatSet: 'Настройки чатов', folders: 'Папки с чатами',
    adv: 'Продвинутые настройки', media: 'Динамики и камера', battery: 'Энергосбережение и анимации',
    lang: 'Язык', scale: 'Стандартный масштаб интерфейса', prem: 'Sakura Premium', stars: 'Мои Звёзды Сакуры',
    biz: 'Sakura Бизнес', gift: 'Отправить подарок', faq: 'Вопросы о Sakura Chat', feat: 'Возможности Sakura',
    ask: 'Задать вопрос поддержке', save: 'Сохранить', back: 'Назад', active: 'Активен', free: '0$'
  },
  uk: {
    search: 'Пошук людей (@user) та груп...', all: 'Усі', private: 'Особисті', groups: 'Групи', channels: 'Канали',
    saved: 'Збережене', global: 'Загальний чат Sakura', msgPlaceholder: 'Написати повідомлення...',
    settings: 'Налаштування', pref: 'Sakura Premium Preferences', acc: 'Мій акаунт', notif: 'Сповіщення та звуки',
    priv: 'Конфіденційність і безпека', chatSet: 'Налаштування чатів', folders: 'Папки з чатами',
    adv: 'Розширені налаштування', media: 'Динаміки та камера', battery: 'Енергозбереження та анімації',
    lang: 'Мова', scale: 'Стандартний масштаб інтерфейсу', prem: 'Sakura Premium', stars: 'Мої Зірки Сакури',
    biz: 'Sakura Бізнес', gift: 'Надіслати подарунок', faq: 'Запитання про Sakura Chat', feat: 'Можливості Sakura',
    ask: 'Поставити запитання підтримці', save: 'Зберегти', back: 'Назад', active: 'Активний', free: '0$'
  },
  en: {
    search: 'Search people (@user) & groups...', all: 'All', private: 'Private', groups: 'Groups', channels: 'Channels',
    saved: 'Saved Messages', global: 'Sakura Global Chat', msgPlaceholder: 'Write a message...',
    settings: 'Settings', pref: 'Sakura Premium Preferences', acc: 'My Account', notif: 'Notifications and Sounds',
    priv: 'Privacy and Security', chatSet: 'Chat Settings', folders: 'Chat Folders',
    adv: 'Advanced', media: 'Speakers and Camera', battery: 'Battery and Animations',
    lang: 'Language', scale: 'Default interface scale', prem: 'Sakura Premium', stars: 'My Sakura Stars',
    biz: 'Sakura Business', gift: 'Send a Gift', faq: 'Sakura Chat FAQ', feat: 'Sakura Features',
    ask: 'Ask a Question', save: 'Save', back: 'Back', active: 'Active', free: '0$'
  },
  pl: {
    search: 'Szukaj osób (@user) i grup...', all: 'Wszystkie', private: 'Prywatne', groups: 'Grupy', channels: 'Kanały',
    saved: 'Zapisane wiadomości', global: 'Ogólny czat Sakura', msgPlaceholder: 'Napisz wiadomość...',
    settings: 'Ustawienia', pref: 'Sakura Premium Preferences', acc: 'Moje konto', notif: 'Powiadomienia i dźwięki',
    priv: 'Prywatność i bezpieczeństwo', chatSet: 'Ustawienia czatów', folders: 'Foldery czatów',
    adv: 'Zaawansowane', media: 'Głośniki i kamera', battery: 'Bateria i animacje',
    lang: 'Język', scale: 'Domyślna skala interfejsu', prem: 'Sakura Premium', stars: 'Moje Gwiazdy Sakury',
    biz: 'Sakura Biznes', gift: 'Wyślij prezent', faq: 'FAQ Sakura Chat', feat: 'Funkcje Sakura',
    ask: 'Zadaj pytanie', save: 'Zapisz', back: 'Wstecz', active: 'Aktywny', free: '0$'
  },
  de: {
    search: 'Personen (@user) & Gruppen suchen...', all: 'Alle', private: 'Privat', groups: 'Gruppen', channels: 'Kanäle',
    saved: 'Gespeichertes', global: 'Sakura Hauptchat', msgPlaceholder: 'Nachricht schreiben...',
    settings: 'Einstellungen', pref: 'Sakura Premium Preferences', acc: 'Mein Konto', notif: 'Mitteilungen und Töne',
    priv: 'Privatsphäre und Sicherheit', chatSet: 'Chat-Einstellungen', folders: 'Chat-Ordner',
    adv: 'Erweitert', media: 'Lautsprecher und Kamera', battery: 'Energie und Animationen',
    lang: 'Sprache', scale: 'Standard-Oberflächenskalierung', prem: 'Sakura Premium', stars: 'Meine Sakura-Sterne',
    biz: 'Sakura Business', gift: 'Geschenk senden', faq: 'Sakura Chat FAQ', feat: 'Sakura Funktionen',
    ask: 'Frage stellen', save: 'Speichern', back: 'Zurück', active: 'Aktiv', free: '0$'
  }
};
const EXTRA_LANGS = {
  fr: { settings: 'Paramètres', acc: 'Mon compte', notif: 'Notifications et sons', priv: 'Confidentialité et sécurité', chatSet: 'Paramètres des discussions', folders: 'Dossiers de discussions', adv: 'Avancé', media: 'Haut-parleurs et caméra', battery: 'Batterie et animations', lang: 'Langue', scale: 'Échelle par défaut', prem: 'Sakura Premium', stars: 'Mes Étoiles Sakura', biz: 'Sakura Business', gift: 'Envoyer un cadeau', faq: 'FAQ Sakura Chat', feat: 'Fonctionnalités', ask: 'Poser une question', save: 'Enregistrer', search: 'Rechercher (@user)...', all: 'Tous', private: 'Privés', groups: 'Groupes', channels: 'Canaux', saved: 'Messages enregistrés', msgPlaceholder: 'Écrire un message...' },
  es: { settings: 'Ajustes', acc: 'Mi cuenta', notif: 'Notificaciones y sonidos', priv: 'Privacidad y seguridad', chatSet: 'Ajustes de chats', folders: 'Carpetas de chats', adv: 'Avanzado', media: 'Altavoces y cámara', battery: 'Batería y animaciones', lang: 'Idioma', scale: 'Escala predeterminada', prem: 'Sakura Premium', stars: 'Mis Estrellas Sakura', biz: 'Sakura Empresas', gift: 'Enviar un regalo', faq: 'Preguntas frecuentes', feat: 'Funciones de Sakura', ask: 'Hacer una pregunta', save: 'Guardar', search: 'Buscar (@user)...', all: 'Todos', private: 'Privados', groups: 'Grupos', channels: 'Canales', saved: 'Mensajes guardados', msgPlaceholder: 'Escribe un mensaje...' },
  it: { settings: 'Impostazioni', acc: 'Il mio account', notif: 'Notifiche e suoni', priv: 'Privacy e sicurezza', chatSet: 'Impostazioni chat', folders: 'Cartelle chat', adv: 'Avanzate', media: 'Altoparlanti e fotocamera', battery: 'Batteria e animazioni', lang: 'Lingua', scale: 'Scala predefinita', prem: 'Sakura Premium', stars: 'Le mie Stelle Sakura', biz: 'Sakura Business', gift: 'Invia un regalo', faq: 'Domande frequenti', feat: 'Funzioni Sakura', ask: 'Fai una domanda', save: 'Salva', search: 'Cerca (@user)...', all: 'Tutte', private: 'Private', groups: 'Gruppi', channels: 'Canali', saved: 'Messaggi salvati', msgPlaceholder: 'Scrivi un messaggio...' },
  pt: { settings: 'Configurações', acc: 'Minha conta', notif: 'Notificações e sons', priv: 'Privacidade e segurança', chatSet: 'Configurações de chat', folders: 'Pastas de chat', adv: 'Avançado', media: 'Alto-falantes e câmera', battery: 'Bateria e animações', lang: 'Idioma', scale: 'Escala padrão', prem: 'Sakura Premium', stars: 'Minhas Estrelas Sakura', biz: 'Sakura Business', gift: 'Enviar presente', faq: 'Perguntas frequentes', feat: 'Recursos Sakura', ask: 'Fazer uma pergunta', save: 'Salvar', search: 'Pesquisar (@user)...', all: 'Todos', private: 'Privados', groups: 'Grupos', channels: 'Canais', saved: 'Mensagens salvas', msgPlaceholder: 'Escreva uma mensagem...' },
  tr: { settings: 'Ayarlar', acc: 'Hesabım', notif: 'Bildirimler ve Sesler', priv: 'Gizlilik ve Güvenlik', chatSet: 'Sohbet Ayarları', folders: 'Sohbet Klasörleri', adv: 'Gelişmiş', media: 'Hoparlör ve Kamera', battery: 'Pil ve Animasyonlar', lang: 'Dil', scale: 'Varsayılan arayüz ölçeği', prem: 'Sakura Premium', stars: 'Sakura Yıldızlarım', biz: 'Sakura İşletme', gift: 'Hediye Gönder', faq: 'Sakura SSS', feat: 'Sakura Özellikleri', ask: 'Soru Sor', save: 'Kaydet', search: 'Ara (@user)...', all: 'Tümü', private: 'Özel', groups: 'Gruplar', channels: 'Kanallar', saved: 'Kayıtlı Mesajlar', msgPlaceholder: 'Bir mesaj yazın...' },
  ar: { settings: 'الإعدادات', acc: 'حسابي', notif: 'الإشعارات والأصوات', priv: 'الخصوصية والأمان', chatSet: 'إعدادات المحادثات', folders: 'مجلدات المحادثات', adv: 'متقدم', media: 'مكبرات الصوت والكاميرا', battery: 'البطارية والرسوم المتحركة', lang: 'اللغة', scale: 'مقياس الواجهة الافتراضي', prem: 'Sakura Premium', stars: 'نجوم ساكورا', biz: 'ساكورا للأعمال', gift: 'إرسال هدية', faq: 'الأسئلة الشائعة', feat: 'ميزات ساكورا', ask: 'اطرح سؤالاً', save: 'حفظ', search: 'بحث (@user)...', all: 'الكل', private: 'خاصة', groups: 'مجموعات', channels: 'قنوات', saved: 'الرسائل المحفوظة', msgPlaceholder: 'اكتب رسالة...' },
  ja: { settings: '設定', acc: 'マイアカウント', notif: '通知とサウンド', priv: 'プライバシーとセキュリティ', chatSet: 'チャット設定', folders: 'チャットフォルダ', adv: '詳細設定', media: 'スピーカーとカメラ', battery: '省電力とアニメーション', lang: '言語', scale: 'デフォルトの表示倍率', prem: 'Sakura Premium', stars: 'マイスター', biz: 'Sakura ビジネス', gift: 'ギフトを贈る', faq: 'よくある質問', feat: 'Sakuraの機能', ask: 'サポートに質問', save: '保存', search: '検索 (@user)...', all: 'すべて', private: '個人', groups: 'グループ', channels: 'チャンネル', saved: '保存済みメッセージ', msgPlaceholder: 'メッセージを入力...' },
  ko: { settings: '설정', acc: '내 계정', notif: '알림 및 소리', priv: '개인정보 및 보안', chatSet: '채팅 설정', folders: '채팅 폴더', adv: '고급', media: '스피커 및 카메라', battery: '배터리 및 애니메이션', lang: '언어', scale: '기본 인터페이스 배율', prem: 'Sakura Premium', stars: '내 사쿠라 스타', biz: 'Sakura 비즈니스', gift: '선물 보내기', faq: '자주 묻는 질문', feat: 'Sakura 기능', ask: '질문하기', save: '저장', search: '검색 (@user)...', all: '전체', private: '개인', groups: '그룹', channels: '채널', saved: '저장한 메시지', msgPlaceholder: '메시지 입력...' },
  zh: { settings: '设置', acc: '我的账号', notif: '通知与声音', priv: '隐私与安全', chatSet: '聊天设置', folders: '聊天文件夹', adv: '高级设置', media: '扬声器与相机', battery: '省电与动画', lang: '语言', scale: '默认界面缩放', prem: 'Sakura Premium', stars: '我的樱花之星', biz: 'Sakura 商业版', gift: '发送礼物', faq: '常见问题', feat: 'Sakura 功能', ask: '向客服提问', save: '保存', search: '搜索 (@user)...', all: '全部', private: '私聊', groups: '群组', channels: '频道', saved: '已保存消息', msgPlaceholder: '输入消息...' },
  kk: { settings: 'Баптаулар', acc: 'Менің аккаунтым', notif: 'Хабарландырулар мен дыбыстар', priv: 'Құпиялылық және қауіпсіздік', chatSet: 'Чат баптаулары', folders: 'Чат қалталары', adv: 'Кеңейтілген баптаулар', media: 'Динамиктер мен камера', battery: 'Қуат үнемдеу және анимация', lang: 'Тіл', scale: 'Әдепкі интерфейс масштабы', prem: 'Sakura Premium', stars: 'Менің Сакура жұлдыздарым', biz: 'Sakura Бизнес', gift: 'Сыйлық жіберу', faq: 'Сұрақтар мен жауаптар', feat: 'Sakura мүмкіндіктері', ask: 'Қолдау қызметіне сұрақ қою', save: 'Сақтау', search: 'Іздеу (@user)...', all: 'Барлығы', private: 'Жеке', groups: 'Топтар', channels: 'Арналар', saved: 'Сақталған хабарламалар', msgPlaceholder: 'Хабарлама жазу...' }
};

export function getLangCode() {
  return localStorage.getItem('sk-lang-code') || 'ru';
}

export function t(key) {
  const code = getLangCode();
  const base = DICT[code] || EXTRA_LANGS[code] || DICT.ru;
  return base[key] || DICT.en[key] || DICT.ru[key] || key;
}

export function applyTranslations() {
  const sInp = document.getElementById('search-users');
  if (sInp) sInp.placeholder = t('search');
  const mInp = document.getElementById('msg-input');
  if (mInp) mInp.placeholder = t('msgPlaceholder');

  const fMap = { all: 'all', private: 'private', group: 'groups', channel: 'channels' };
  document.querySelectorAll('.folder-btn').forEach(b => {
    const k = fMap[b.dataset.folder];
    if (k) b.textContent = t(k);
  });

  const savedName = document.querySelector('[data-chat="saved"] .chat-name');
  if (savedName) savedName.textContent = t('saved');
  const globName = document.querySelector('[data-chat="global"] .chat-name');
  if (globName) globName.textContent = t('global');
}
