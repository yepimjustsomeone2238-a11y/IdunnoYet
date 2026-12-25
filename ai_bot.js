export function askSakuraAI(question) {
  const q = question.toLowerCase();
  if (q.includes('юзер') || q.includes('username') || q.includes('@') || q.includes('ник')) {
    return 'Ваш уникальный @username всегда пишется через @ (например, @sakura). Регистр букв не важен — @Sakura и @sakura считаются одним именем. Изменить его можно в меню ☰ -> «Мой профиль».';
  }
  if (q.includes('почт') || q.includes('email') || q.includes('вход') || q.includes('парол')) {
    return 'В Sakura Chat пароль не требуется! Вы можете войти по ссылке/коду из почты или по SMS на телефон. Если почта не привязана, её можно добавить в ☰ -> «Безопасность и почта», а системные коды всегда приходят в официальный чат 🌸 Sakura.';
  }
  if (q.includes('групп') || q.includes('канал') || q.includes('создать')) {
    return 'Чтобы создать группу или канал, нажмите кнопку «＋» в правом верхнем углу левой панели. В группе пишут все участники, а в канале — только владелец и администраторы. Нажмите на название группы сверху, чтобы открыть список участников и добавить людей по @username.';
  }
  if (q.includes('обои') || q.includes('фон') || q.includes('сакур') || q.includes('тем')) {
    return 'В приложении доступно 20 фонов: живые анимированные (падающая сакура, живой лес, луг с травой), переливные градиенты и классические. Переключить их можно в шапке справа или в меню ☰ -> «Обои (20)».';
  }
  if (q.includes('премиум') || q.includes('premium') || q.includes('0$') || q.includes('звезд')) {
    return 'Подписка ⭐ Sakura Premium сейчас стоит $0.00 (бесплатно навсегда). Активируйте её в меню ☰ -> «⭐ Sakura Premium», чтобы получить звёздочку возле ника, режим призрака, секунды во времени и компактный список чатов.';
  }
  if (q.includes('избранн') || q.includes('saved') || q.includes('заметк')) {
    return 'Чат «🔖 Избранное» — ваше личное облачное хранилище. Туда можно записывать заметки, ссылки и важные мысли, их видите только вы.';
  }
  if (q.includes('поддержк') || q.includes('помощ') || q.includes('ошибк') || q.includes('баг')) {
    return 'Если у вас возникла проблема или вопрос к команде, напишите напрямую в официальный чат «🌸 Sakura» — ваше обращение сразу попадёт в службу поддержки!';
  }
  return 'Я ИИ-помощник Sakura AI ✨ Спросите меня о том, как: 1) настроить @username, 2) войти без пароля по почте или SMS, 3) создать группу/канал, 4) выбрать из 20 живых фонов, 5) подключить Sakura Premium за 0$ или 6) написать в поддержку.';
}

export async function pushSystemBotMessage(db, dbMod, uid, text) {
  const now = new Date();
  await dbMod.push(dbMod.ref(db, 'system_bot/' + uid), {
    sender: '🌸 Sakura',
    uid: 'sakura_system',
    text,
    time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    timeFull: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  });
}
