# API предпросмотра SQL схемы
От: backend
Кому: frontend, qa
Задача: Текст CREATE TABLE пользовательской схемы
Статус: готово
Ветка: feat/backend-schema
Коммит с результатом: fdcfe18
Что сделано: POST /api/schema/sql принимает schema и возвращает sql. Общий генератор с созданием реальных таблиц, проверки имён/PK/FK/пределов, без сохранения проекта. Контракт дополнен endpoint. Frontend 51fce17 подключает существующее поле #schema-sql.
Проверки: backend 28 passed; SQLite smoke; Edge headless DDL/FK, обновление черновика и копирование — PASS.
Проблемы и ограничения: для совместной работы обновить обе ветки и перезапустить backend.
Что нужно следующему агенту: QA проверить общую сборку в two_side_testing. Отчёт frontend docs/handoffs/frontend-schema-sql.md.
