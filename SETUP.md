# 🚀 Инструкция по запуску Telegram-бота

## ✅ Что создано

Проект Telegram-бота с многоагентной ИИ-архитектурой готов к запуску!

**Папка проекта:** `d:\Новая папка (2)\ai-multi-agent-telegram-bot`

## 📋 Шаг 1: Получите токен бота

1. Откройте Telegram и найдите **@BotFather**
2. Отправьте команду `/newbot`
3. Введите имя бота (например: `AI Multi-Agent Bot`)
4. Введите username бота (должен заканчиваться на `bot`, например: `ai_multi_agent_dev_bot`)
5. BotFather выдаст токен вида: `1234567890:ABCdefGHIjklMNOpqrsTUVwxyz`
6. **Скопируйте токен**

## 📋 Шаг 2: Получите DeepInfra API ключ

1. Перейдите на https://deepinfra.com/dashboard/api
2. Зарегистрируйтесь/войдите
3. Скопируйте API ключ (начинается с `sk_`)

## 📋 Шаг 3: Настройте .env файл

Откройте файл `.env` в папке проекта и вставьте ключи:

```env
TELEGRAM_BOT_TOKEN=1234567890:ABCdefGHIjklMNOpqrsTUVwxyz
DEEPINFRA_API_KEY=sk_xxxxxxxxxxxxx
```

## 📋 Шаг 4: Запустите бота

### Вариант 1: Режим разработки (с авто-перезагрузкой)

```powershell
cd "d:\Новая папка (2)\ai-multi-agent-telegram-bot"
npm run dev
```

### Вариант 2: Production режим

```powershell
cd "d:\Новая папка (2)\ai-multi-agent-telegram-bot"
npm run build
npm start
```

## 📋 Шаг 5: Проверьте работу

1. Откройте Telegram
2. Найдите вашего бота по username
3. Нажмите **Start** или отправьте `/start`
4. Нажмите **🤖 Новый проект**
5. Опишите проект (например: "REST API для блога на Node.js с MongoDB")
6. Дождитесь генерации спецификации
7. Нажмите **✅ Утвердить**
8. Бот создаст проект и отправит файлы

## 🎮 Тестовый запрос

Попробуйте описать проект:

```
Создай Telegram бота для погоды на Python с использованием aiogram.
Бот должен:
- Получать название города
- Запрашивать погоду у OpenWeatherMap API
- Отправлять температуру и описание
- Поддерживать команды /start и /help
```

## 📊 Статистика

После создания проекта нажмите **📊 Статистика** чтобы увидеть:
- Количество созданных проектов
- Число запросов к API
- Использовано токенов
- Примерную стоимость

## 🔧 Команды разработки

```bash
# Сборка
npm run build

# Запуск в режиме разработки
npm run dev

# Запуск production версии
npm start

# Линтинг
npm run lint
```

## 📁 Структура проекта

```
ai-multi-agent-telegram-bot/
├── src/
│   ├── index.ts           # Главный файл бота
│   ├── agents/
│   │   ├── architect.ts   # Агент-архитектор
│   │   ├── techLead.ts    # Агент-техлид
│   │   ├── coder.ts       # Агент-кодер
│   │   └── reviewer.ts    # Агент-ревьюер
│   ├── db/
│   │   └── database.ts    # SQLite база данных
│   └── utils/
│       └── deepinfra.ts   # DeepInfra API клиент
├── .env                   # Переменные окружения
├── .env.example           # Пример .env
├── package.json
├── tsconfig.json
└── README.md
```

## 🌐 Публикация на сервере

### Heroku

1. Установите [Heroku CLI](https://devcenter.heroku.com/articles/heroku-cli)
2. Выполните:
```bash
heroku create your-bot-name
heroku config:set TELEGRAM_BOT_TOKEN=ваш_токен
heroku config:set DEEPINFRA_API_KEY=ваш_ключ
git init
git add .
git commit -m "Initial commit"
git push heroku master
```

### VPS (Ubuntu/Debian)

1. Скопируйте файлы на сервер
2. Установите Node.js 18+
3. Выполните:
```bash
npm install
npm run build

# Создайте systemd сервис
sudo nano /etc/systemd/system/telegram-bot.service
```

Содержимое сервиса:
```ini
[Unit]
Description=AI Multi-Agent Telegram Bot
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/telegram-bot
ExecStart=/usr/bin/node dist/index.js
Restart=always

[Install]
WantedBy=multi-user.target
```

Запуск:
```bash
sudo systemctl daemon-reload
sudo systemctl start telegram-bot
sudo systemctl enable telegram-bot
```

## ⚠️ Возможные проблемы

### Бот не отвечает

1. Проверьте токен в `.env`
2. Убедитесь, что бот запущен (`npm run dev`)
3. Проверьте логи на ошибки

### Ошибка DeepInfra API

1. Проверьте API ключ
2. Убедитесь, что есть кредиты на счёте
3. Проверьте лимиты API

### Ошибка при генерации

1. Убедитесь, что описание проекта подробное
2. Проверьте подключение к интернету
3. Попробуйте более простую модель

## 💰 Стоимость

Примерная стоимость одного проекта:
- **Architect** (Qwen-72B): ~$0.004
- **Tech Lead** (Qwen-72B): ~$0.003
- **Coder** (Qwen-Coder-32B): ~$0.01
- **Reviewer** (Qwen-72B): ~$0.003

**Итого:** ~$0.02 за проект

## 📞 Поддержка

- GitHub: https://github.com/akoffice933-maker/ai-multi-agent-telegram-bot
- VS Code Extension: https://github.com/akoffice933-maker/ai-multi-agent-dev

---

**Готово!** 🎉 Бот запущен и готов к работе!
