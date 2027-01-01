# VYRO — Ski Performance

Единая платформа для спортивных испытаний лыж: WEB/PWA, Telegram Mini App и Android APK.

## Текущая архитектура

- WEB: Next.js 15 + React 19.
- Локальное хранение WEB/PWA: IndexedDB.
- Облачная база: PostgreSQL в Supabase.
- Авторизация: Supabase Auth; сервер проверяет access token перед каждым защищённым API-запросом.
- Серверный API: Next.js Route Handlers под `/api/v1`.
- Android: отдельный Kotlin/Room клиент; подключается к тому же API на следующем этапе.
- Telegram Mini App: отдельный клиент; подключается к тому же API после безопасной проверки Telegram initData.

## Локальный запуск

```bash
npm install
cp .env.example .env.local
npm run dev
```

Создайте Supabase project, заполните `NEXT_PUBLIC_SUPABASE_URL` и `NEXT_PUBLIC_SUPABASE_ANON_KEY`, затем выполните SQL-файлы из `supabase/migrations` по порядку в SQL Editor Supabase.

## API

- `GET /api/v1/health` — состояние API и наличие конфигурации Supabase.
- `GET /api/v1/me` — профиль текущего пользователя (Bearer access token).
- `GET /api/v1/tests` — испытания текущего пользователя.
- `POST /api/v1/tests` — создать испытание.
- `GET /api/v1/powders?q=...` — поиск порошков текущего пользователя и общедоступного каталога.
- `POST /api/v1/powders` — добавить личный порошок.

Защищённые маршруты принимают `Authorization: Bearer <Supabase access token>`. Доступ к строкам дополнительно ограничивается PostgreSQL Row Level Security.

## Важные правила

1. `SkiWaxJournal` — существующий Android APK-проект; не удалять и не переписывать его при работе над WEB.
2. `main` остаётся стабильной веткой; новая серверная основа разрабатывается в `foundation/backend-v1`.
3. UUID записи одинаков на всех платформах.
4. Личные испытания доступны только владельцу; роль пользователя нельзя повысить через обычный клиентский запрос.
5. Синхронизация должна учитывать версии, повторные операции, удаления и конфликты; не применять стратегию безусловной перезаписи.
6. Telegram Bot Token и Supabase service role key никогда не помещать в браузерный код, APK или Git.

## Статус

В этой ветке подготовлены начальная схема PostgreSQL/RLS, проверка Supabase access token и первые API-маршруты. Подключение реального Supabase project и интеграция текущего IndexedDB-хранилища в облако — следующие шаги.