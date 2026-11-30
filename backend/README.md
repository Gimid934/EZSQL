# Backend: первый этап TASK-002

База: `ea77dcd`, утверждённые схемы и API. Python 3.10+.

Из корня репозитория (PowerShell):

```powershell
python -m venv backend/.venv
backend/.venv/Scripts/python -m pip install -r backend/requirements.txt
backend/.venv/Scripts/python -m uvicorn backend.app:app --reload
backend/.venv/Scripts/python -m pytest backend/tests -q
```

API: `GET /api/projects`, `POST /api/projects`, `GET /api/projects/{id}`, `PUT /api/projects/{id}/schema`.
Создание: `{"name":"Университет","template":"university"}`; без template создаётся пустой проект.
Сохранение: `{"revision":1,"schema":{"tables":[...]}}`. Ответ содержит новую revision.
Ошибки: общий объект error с code и message, статусы 404/409/422 по контракту.

По умолчанию отдельные базы проектов находятся в backend/data. Переменная EZSQL_DATA_DIR задаёт другой каталог. Храните каталог между перезапусками. Шаблон содержит вымышленные группы и студентов из первого сценария. Миграция переносит строки по стабильным ID таблиц и полей, допускает переименование и добавление полей; удаление заполненных таблиц/полей и смена типа или PK отклоняются. FK проверяются до сохранения, ошибки откатывают транзакцию. Требуется ровно один PK на таблицу для простой модели ключей первого этапа.

SELECT, задания и прогресс относятся к следующим этапам. Авторизации нет: сервер предназначен для локального запуска.
