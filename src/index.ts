import { Telegraf, Context, Markup } from 'telegraf';
import * as dotenv from 'dotenv';
import { DeepInfraClient } from './utils/deepinfra';
import { ArchitectAgent } from './agents/architect';
import { TechLeadAgent } from './agents/techLead';
import { CoderAgent } from './agents/coder';
import { ReviewerAgent } from './agents/reviewer';
import { Database } from './db/database';

// Загружаем переменные окружения
dotenv.config();

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const DEEPINFRA_API_KEY = process.env.DEEPINFRA_API_KEY || '';

if (!BOT_TOKEN) {
  console.error('❌ TELEGRAM_BOT_TOKEN не установлен в .env');
  process.exit(1);
}

// Создаём бота
const bot = new Telegraf<Context>(BOT_TOKEN);

// Создаём клиент DeepInfra
const deepInfraClient = new DeepInfraClient(DEEPINFRA_API_KEY);

// Создаём базу данных
const db = new Database();

// Кэш пользовательских сессий
interface UserSession {
  step: 'idle' | 'waiting_description' | 'waiting_api_key' | 'reviewing_spec' | 'generating_code' | 'editing_spec';
  projectDescription?: string;
  projectName?: string;
  spec?: any;
  plan?: any;
  files?: any[];
}

const userSessions: Map<number, UserSession> = new Map();

// === КЛАВИАТУРЫ ===

const mainKeyboard = Markup.keyboard([
  ['🤖 Новый проект', '📊 Статистика'],
  ['📦 Мои проекты', '⚙️ Настройки'],
  ['❓ Помощь', '🔑 API ключ']
]).resize();

const cancelKeyboard = Markup.keyboard([['❌ Отмена']]).resize();

const approveKeyboard = Markup.inlineKeyboard([
  Markup.button.callback('✅ Утвердить', 'approve_spec'),
  Markup.button.callback('✏️ Редактировать', 'edit_spec'),
  Markup.button.callback('❌ Отклонить', 'reject_spec')
]);

// === ОБРАБОТЧИКИ ===

bot.start(async (ctx) => {
  const userId = ctx.from.id;
  
  // Инициализируем пользователя в БД
  await db.initUser(userId, ctx.from.username || 'unknown');
  
  await ctx.reply(
    `🤖 <b>Добро пожаловать в AI Multi-Agent Bot!</b>\n\n` +
    `Я создаю полноценные проекты с помощью 4 ИИ-агентов:\n\n` +
    `🏗️ <b>Architect</b> — анализирует требования\n` +
    `📋 <b>Tech Lead</b> — создаёт план разработки\n` +
    `💻 <b>Coder</b> — генерирует код\n` +
    `🔍 <b>Reviewer</b> — проводит код-ревью\n\n` +
    `Нажмите 🤖 <b>Новый проект</b> чтобы начать!`,
    {
      parse_mode: 'HTML',
      ...mainKeyboard
    }
  );
});

bot.help(async (ctx) => {
  await ctx.reply(
    `📖 <b>Справка</b>\n\n` +
    `🤖 <b>Новый проект</b> — создать проект с нуля\n` +
    `📊 <b>Статистика</b> — показать статистику использования\n` +
    `📦 <b>Мои проекты</b> — история проектов\n` +
    `🔑 <b>API ключ</b> — настроить DeepInfra API ключ\n\n` +
    `💡 <b>Совет:</b> Чем подробнее опишете проект, тем лучше результат!`,
    {
      parse_mode: 'HTML',
      ...mainKeyboard
    }
  );
});

// Обработка текстовых сообщений
bot.hears('🤖 Новый проект', async (ctx) => {
  const userId = ctx.from.id;
  
  // Проверяем API ключ
  const apiKey = await db.getUserApiKey(userId);
  if (!apiKey) {
    await ctx.reply(
      '⚠️ Сначала настройте API ключ DeepInfra\n\n' +
      'Получите ключ на: https://deepinfra.com/dashboard/api\n' +
      'Затем нажмите 🔑 API ключ',
      { ...cancelKeyboard }
    );
    return;
  }
  
  // Инициализируем сессию
  userSessions.set(userId, { step: 'waiting_description' });
  
  await ctx.reply(
    '📝 <b>Опишите ваш проект</b>\n\n' +
    'Например:\n' +
    '• REST API для блога на Node.js с MongoDB\n' +
    '• Telegram бот для погоды на Python\n' +
    '• React приложение для списка задач\n\n' +
    'Чем подробнее, тем лучше!',
    {
      parse_mode: 'HTML',
      ...cancelKeyboard
    }
  );
});

bot.hears('❌ Отмена', async (ctx) => {
  const userId = ctx.from.id;
  userSessions.delete(userId);
  
  await ctx.reply(
    '❌ Отменено',
    { ...mainKeyboard }
  );
});

bot.hears('📊 Статистика', async (ctx) => {
  const userId = ctx.from.id;
  const stats = await db.getUserStats(userId);
  
  await ctx.reply(
    `📊 <b>Ваша статистика</b>\n\n` +
    `📁 Проектов создано: ${stats.projectsCount}\n` +
    `💬 Запросов к API: ${stats.apiRequests}\n` +
    `🪙 Токенов использовано: ${stats.tokensUsed.toLocaleString()}\n` +
    `💰 Примерная стоимость: $${stats.estimatedCost.toFixed(4)}\n\n` +
    `📅 Зарегистрированы: ${stats.registeredAt}`,
    {
      parse_mode: 'HTML',
      ...mainKeyboard
    }
  );
});

bot.hears('🔑 API ключ', async (ctx) => {
  userSessions.set(ctx.from.id, { step: 'waiting_api_key' });
  
  await ctx.reply(
    '🔑 <b>Настройка API ключа DeepInfra</b>\n\n' +
    '1. Перейдите на https://deepinfra.com/dashboard/api\n' +
    '2. Скопируйте ваш API ключ\n' +
    '3. Отправьте его мне этим сообщением\n\n' +
    'Или нажмите ❌ Отмена',
    {
      parse_mode: 'HTML',
      ...cancelKeyboard
    }
  );
});

bot.hears('❓ Помощь', async (ctx) => {
  await ctx.reply(
    `❓ <b>Помощь</b>\n\n` +
    `<b>Как создать проект:</b>\n` +
    `1. Нажмите 🤖 Новый проект\n` +
    `2. Опишите проект подробно\n` +
    `3. Утвердите спецификацию\n` +
    `4. Дождитесь генерации кода\n\n` +
    `<b>Стоимость:</b>\n` +
    `~$0.02 за средний проект\n\n` +
    `<b>Поддержка:</b>\n` +
    `@akoffice933_maker`,
    {
      parse_mode: 'HTML',
      ...mainKeyboard
    }
  );
});

// Обработка ввода пользователя
bot.on('text', async (ctx) => {
  const userId = ctx.from.id;
  const session = userSessions.get(userId);
  const text = ctx.message.text;
  
  if (!session) return;
  
  // Ожидание API ключа
  if (session.step === 'waiting_api_key') {
    await db.setUserApiKey(userId, text.trim());
    userSessions.delete(userId);
    
    await ctx.reply(
      '✅ API ключ сохранён!\n\n' +
      'Теперь вы можете создавать проекты.',
      { ...mainKeyboard }
    );
    return;
  }
  
  // Ожидание описания проекта
  if (session.step === 'waiting_description') {
    if (text.length < 10) {
      await ctx.reply('⚠️ Описание слишком короткое. Опишите проект подробнее.');
      return;
    }
    
    session.projectDescription = text;
    session.step = 'reviewing_spec';
    userSessions.set(userId, session);
    
    // Запускаем генерацию спецификации
    await generateSpecification(ctx, session);
    return;
  }
});

// Обработка callback query
bot.on('callback_query', async (ctx) => {
  const userId = ctx.from?.id;
  if (!userId) return;
  
  const data = (ctx.callbackQuery as any).data;
  const session = userSessions.get(userId);
  
  if (!session) {
    await ctx.answerCbQuery('Сессия не найдена. Начните заново.');
    return;
  }
  
  if (data === 'approve_spec') {
    session.step = 'generating_code';
    userSessions.set(userId, session);
    
    await ctx.editMessageText('✅ Спецификация утверждена!\n\nЗапускаю агентов...');
    await generateCode(ctx, session);
  } else if (data === 'reject_spec') {
    userSessions.delete(userId);
    await ctx.editMessageText('❌ Спецификация отклонена.\n\nНачните заново: 🤖 Новый проект');
    setTimeout(() => ctx.reply('Выберите действие:', { ...mainKeyboard }), 1000);
  } else if (data === 'edit_spec') {
    await ctx.editMessageText('✏️ Введите изменения в спецификацию:');
    session.step = 'editing_spec';
  }
  
  await ctx.answerCbQuery();
});

// === ФУНКЦИИ ===

async function generateSpecification(ctx: Context, session: UserSession) {
  const userId = ctx.from?.id;
  if (!userId) return;
  
  // Отправляем сообщение о начале работы
  const progressMsg = await ctx.reply('🏗️ <b>Architect</b> анализирует требования...', {
    parse_mode: 'HTML'
  });
  
  try {
    // Создаём агента Architect
    const architect = new ArchitectAgent(deepInfraClient);
    
    // Генерируем спецификацию
    const spec = await architect.execute({
      projectDescription: session.projectDescription!,
      projectName: session.projectName
    });
    
    session.spec = spec;
    userSessions.set(userId, session);
    
    // Форматируем спецификацию для показа
    const specText = formatSpecification(spec);
    
    await ctx.editMessageText(
      `🏗️ <b>Спецификация проекта</b>\n\n${specText}\n\n` +
      `Проверьте и выберите действие:`,
      {
        parse_mode: 'HTML',
        ...approveKeyboard
      }
    );
    
    // Записываем в БД
    await db.logApiRequest(userId, 'architect', spec);
    
  } catch (error: any) {
    await ctx.editMessageText(`❌ Ошибка: ${error.message}\n\nПопробуйте заново.`);
    userSessions.delete(userId);
  }
}

async function generateCode(ctx: Context, session: UserSession) {
  const userId = ctx.from?.id;
  if (!userId) return;
  
  try {
    // Tech Lead: план разработки
    await ctx.reply('📋 <b>Tech Lead</b> создаёт план...', { parse_mode: 'HTML' });
    const techLead = new TechLeadAgent(deepInfraClient);
    const plan = await techLead.execute({ projectSpec: session.spec });
    session.plan = plan;
    await db.logApiRequest(userId, 'techLead', plan);
    
    // Coder: генерация кода
    await ctx.reply('💻 <b>Coder</b> пишет код...', { parse_mode: 'HTML' });
    const coder = new CoderAgent(deepInfraClient);
    const files = await coder.execute({ projectSpec: session.spec });
    session.files = files;
    await db.logApiRequest(userId, 'coder', { filesCount: files.length });
    
    // Reviewer: код-ревью
    await ctx.reply('🔍 <b>Reviewer</b> проверяет код...', { parse_mode: 'HTML' });
    const reviewer = new ReviewerAgent(deepInfraClient);
    const review = await reviewer.reviewProject(files, session.spec);
    await db.logApiRequest(userId, 'reviewer', review);
    
    // Отправляем результат
    await sendProjectResult(ctx, session, review);
    
    // Сохраняем проект в БД
    await db.saveProject(userId, session.spec, files);
    
    // Очищаем сессию
    userSessions.delete(userId);
    
  } catch (error: any) {
    await ctx.reply(`❌ Ошибка при генерации: ${error.message}`);
    userSessions.delete(userId);
  }
}

function formatSpecification(spec: any): string {
  return (
    `<b>Название:</b> ${spec.name}\n\n` +
    `<b>Описание:</b> ${spec.description}\n\n` +
    `<b>Технологии:</b> ${spec.technologies.join(', ')}\n\n` +
    `<b>Файлов:</b> ${spec.files.length}\n` +
    `<b>Зависимости:</b> ${Object.keys(spec.dependencies).length}\n\n` +
    `<b>Архитектура:</b>\n${spec.architecture}`
  );
}

async function sendProjectResult(ctx: Context, session: UserSession, review: any) {
  const files = session.files!;
  
  await ctx.reply(
    `✅ <b>Проект создан!</b>\n\n` +
    `📁 Файлов: ${files.length}\n` +
    `⭐ Оценка качества: ${review.score}/10\n\n` +
    `📦 Отправляю файлы...`,
    { parse_mode: 'HTML' }
  );
  
  // Отправляем каждый файл
  for (const file of files.slice(0, 10)) { // Ограничение на 10 файлов
    const content = Buffer.from(file.content);
    
    await ctx.replyWithDocument({
      source: content,
      filename: file.path
    }, {
      caption: `📄 ${file.path}`
    });
  }
  
  if (files.length > 10) {
    await ctx.reply(`⚠️ Показано 10 из ${files.length} файлов.\n\n` +
      `Полный проект можно скачать архивом.`);
  }
  
  // Отправляем README
  const readme = files.find(f => f.path.toLowerCase() === 'readme.md');
  if (readme) {
    await ctx.reply(`📖 <b>README</b>\n\n${readme.content.substring(0, 3000)}...`, {
      parse_mode: 'HTML'
    });
  }
}

// === ЗАПУСК ===

async function main() {
  console.log('🤖 Запуск AI Multi-Agent Telegram Bot...');
  
  // Инициализация БД
  await db.init();
  
  // Запуск бота
  await bot.launch();
  
  console.log('✅ Бот запущен!');
  console.log(`Username: @${(await bot.telegram.getMe()).username}`);
  
  // Graceful shutdown
  process.once('SIGINT', () => bot.stop('SIGINT'));
  process.once('SIGTERM', () => bot.stop('SIGTERM'));
}

main().catch(console.error);
