# Gram Trainer — тренажёр операторов такси

Запуск: `bun dist/index.tsx` (один файл, без зависимостей). Порт — переменная PORT.
Переменные: DATABASE_URL (Postgres, для хранения данных и записей), ADMIN_LOGIN / ADMIN_PASSWORD (по умолчанию admin / admin — смените!).
Без DATABASE_URL данные хранятся в файле trainer-data.json, записи — в trainer-rec/.

Railway: создать Function, вставить содержимое dist/index.tsx, добавить переменную DATABASE_URL=${{Postgres.DATABASE_URL}}, сгенерировать домен.
Исходники: src/server.ts, src/streets.ts, web/*. Сборка: `bun build.ts`.
