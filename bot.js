require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');

const TOKEN = process.env.BOT_TOKEN;
if (!TOKEN) {
  console.error('Ошибка: токен бота не найден в переменных окружения (BOT_TOKEN)');
  process.exit(1);
}

const bot = new TelegramBot(TOKEN, { polling: true });

const FIRST_REPLY = `Я слышу вас. И это важно.

Вы часто поддерживаете других, но даже у самых стойких бывают моменты, когда сил почти не осталось. Это нормально.
Вы не обязаны соответствовать чужим ожиданиям.
Вы вправе выбирать то, что важно для вас.
Вы заслуживаете отдыха без оправданий.
Забота о себе — не эгоизм. Это способ остаться в ресурсе, чтобы и дальше быть собой.
Я знаю, что вам тяжело. Я не знаю, как сделать легче, но я с вами. И я не оставлю вас.`;


const NEXT_REPLY = `Я слышу вас. Это важно. Я знаю, что вам тяжело, и я не знаю, как сделать, чтобы было легче, но я с вами. И я не оставлю вас.`;


const firstMessageSent = new Set();


// Обработчик /start (с флагом i для регистронезависимости)
bot.onText(/^\/start$/i, (msg) => {
  const chatId = msg.chat.id;
  console.log(`[${new Date().toISOString()}] /start от ${chatId}`);
  bot.sendMessage(chatId, 'Добро пожаловать в пространство тишины и уюта. Здесь вы можете быть собой, делиться мыслями или просто размышлять. Я — ваш спутник в этом путешествии. Давайте начнем. О чем хотите рассказать?')
    .catch(err => console.error(`Ошибка /start chatId=${chatId}:`, err));
  firstMessageSent.delete(chatId);
});

// Обработчик /stop (с флагом i)
bot.onText(/^\/stop$/i, (msg) => {
  const chatId = msg.chat.id;
  console.log(`[${new Date().toISOString()}] /stop от ${chatId}`);
  bot.sendMessage(chatId, 'Чат завершён. До новых встреч!')
    .catch(err => console.error(`Ошибка /stop chatId=${chatId}:`, err));
  firstMessageSent.delete(chatId);
});

// Обработчик текстовых сообщений
bot.on('message', (msg) => {
  const chatId = msg.chat.id;

  if (msg.text) {
    console.log(`[${new Date().toISOString()}] Сообщение от ${chatId}: "${msg.text}"`);

    // Очистка и разбиение на слова
    const words = msg.text
      .trim()
      .replace(/[^\p{L}\s]/gu, '')
      .split(/\s+/)
      .filter(word => word.length > 0);

    console.log('Слова:', words);

    if (words.length < 2) {
      return; // Меньше 2 слов — не отвечаем
    }

    if (firstMessageSent.has(chatId)) {
      bot.sendMessage(chatId, NEXT_REPLY)
        .catch(err => console.error(`Ошибка ответа chatId=${chatId}:`, err));
    } else {
      bot.sendMessage(chatId, FIRST_REPLY)
        .catch(err => console.error(`Ошибка первого ответа chatId=${chatId}:`, err));
      firstMessageSent.add(chatId);
    }
  }
});

bot.on('polling_error', (err) => {
  console.error(`Ошибка polling:`, err);
});

console.log('Бот запущен и ждёт сообщений!');
