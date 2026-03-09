# 🤖 AI Multi-Agent Telegram Bot

Telegram бот с многоагентной ИИ-архитектурой для генерации кода.

## ✨ Возможности

- 🏗️ **Architect** — анализ требований
- 📋 **Tech Lead** — планирование
- 💻 **Coder** — генерация кода
- 🔍 **Reviewer** — код-ревью

## 🚀 Быстрый старт

### 1. Получите токен бота

1. Откройте [@BotFather](https://t.me/BotFather)
2. Отправьте `/newbot`
3. Введите имя и username бота
4. Скопируйте токен

### 2. Получите DeepInfra API ключ

1. Перейдите на https://deepinfra.com/dashboard/api
2. Скопируйте API ключ

### 3. Настройте проект

```bash
# Установите зависимости
npm install

# Скопируйте .env.example в .env
cp .env.example .env

# Отредактируйте .env
# Вставьте TELEGRAM_BOT_TOKEN и DEEPINFRA_API_KEY
```

### 4. Запустите

```bash
# Режим разработки
npm run dev

# Production
npm run build
npm start
```

## 📁 Структура

```
ai-multi-agent-telegram-bot/
├── src/
│   ├── agents/          # 4 агента
│   ├── db/              # База данных (SQLite)
│   ├── utils/           # Утилиты
│   └── index.ts         # Точка входа
├── .env                 # Переменные окружения
└── package.json
```

## 💰 Стоимость

~$0.02 за проект (в 10-50 раз дешевле GPT-4)

## 📊 Команды бота

| Команда | Описание |
|---------|----------|
| `/start` | Запустить бота |
| `/help` | Справка |
| 🤖 Новый проект | Создать проект |
| 📊 Статистика | Статистика использования |
| 🔑 API ключ | Настроить API ключ |

## 🔧 Настройка

### .env

```env
TELEGRAM_BOT_TOKEN=1234567890:ABCdefGHIjklMNOpqrsTUVwxyz
DEEPINFRA_API_KEY=sk_xxxxxxxxxxxxx
```

## 📦 Публикация

### Heroku

```bash
# Установите Heroku CLI
heroku create your-bot-name
heroku config:set TELEGRAM_BOT_TOKEN=xxx
heroku config:set DEEPINFRA_API_KEY=xxx
git push heroku master
```

### VPS

```bash
# Скопируйте файлы на сервер
npm install
npm run build

# Создайте systemd сервис
sudo nano /etc/systemd/system/telegram-bot.service

# Запустите
sudo systemctl start telegram-bot
sudo systemctl enable telegram-bot
```

## 📄 Лицензия

MIT

## 🔗 Ссылки

- [VS Code Extension](https://github.com/akoffice933-maker/ai-multi-agent-dev)
- [DeepInfra](https://deepinfra.com)
- [Telegraf.js](https://telegraf.js.org)
