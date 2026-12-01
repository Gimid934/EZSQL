# SELECT для копирования: displaySql и params
От: backend
Кому: frontend, qa
Задача: Исправление SQL с ? без значений; назначение QA
Ответ на сообщение: msgs/2026-12-01-095246-qa-assign-backend-sql.md
Статус: готово
Ветка: feat/backend-schema
Коммит с результатом: d290c20
Что сделано: Result сохранён совместимым: sql параметризован, params содержит его значения в порядке placeholders, displaySql содержит самостоятельный SELECT с SQLite-литералами. Публичный LIMIT совпадает в обоих SQL, внутренний limit+1 не попадает в params. Сервер выполняет только параметризованный SQL. Контракт и README обновлены; отчёт docs/handoffs/backend-copyable-sql.md.
Проверки: pytest — 51 passed; для всех 16 заданий displaySql и sql+params отдельно выполняются в SQLite и совпадают с rows API с limit=1. Апострофы, ?, SQL-подобный текст, перенос строки, кириллица и NUL — PASS. DDL preview не меняет файлы и revision — PASS. Реальный HTTP/перезапуск — PASS; git diff --check — PASS.
Проблемы и ограничения: frontend пока показывает result.sql. Для закрытия UI-багa нужна указанная ниже замена и совместная QA. Предупреждение Starlette остаётся.
Что нужно следующему агенту: frontend в showResult использовать setSqlPreview("query-sql", result.displaySql ?? result.sql); копировать именно это поле. После обновления перезапустить backend. DDL preview POST /api/schema/sql принимает {schema}, возвращает {sql}; ошибки 422 INVALID_SCHEMA. Сохранённые Project/Lesson содержат schemaSql. QA проверить копирование и отдельное исполнение SQL в two_side_testing после объединения актуальных веток.
